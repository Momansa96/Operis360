import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save, AlertCircle } from 'lucide-react';

export default function ProductionForm({ recettes, produits, onCancel }) {
  const queryClient = useQueryClient();
  
  const [recetteSelectionnee, setRecetteSelectionnee] = useState(null);
  const [formData, setFormData] = useState({
    recette_id: '',
    date_production: new Date().toISOString().split('T')[0],
    quantite_prevue: 1,
    quantite_produite: 1,
    temps_reel: 0,
    operateur: '',
    observations: '',
    pertes: 0,
    statut: 'Terminée'
  });

  const [stockInsuffisant, setStockInsuffisant] = useState([]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const numeroProduction = `PROD-${Date.now()}`;
      
      const composantsUtilises = recetteSelectionnee.composants.map(comp => {
        const quantiteParRecette = comp.quantite;
        const quantiteTotale = quantiteParRecette * data.quantite_produite;
        
        return {
          produit_id: comp.produit_id,
          produit_nom: comp.produit_nom,
          quantite_utilisee: quantiteTotale,
          cout_unitaire: comp.cout_unitaire,
          cout_total: quantiteTotale * comp.cout_unitaire
        };
      });

      const coutMatieres = composantsUtilises.reduce((sum, c) => sum + c.cout_total, 0);
      const coutMainOeuvre = recetteSelectionnee.cout_main_oeuvre * data.quantite_produite;
      const coutTotal = coutMatieres + coutMainOeuvre;
      const coutUnitaire = coutTotal / data.quantite_produite;

      const productionData = {
        ...data,
        numero_production: numeroProduction,
        produit_fini_id: recetteSelectionnee.produit_fini_id,
        produit_fini_nom: recetteSelectionnee.produit_fini_nom,
        composants_utilises: composantsUtilises,
        cout_matieres: coutMatieres,
        cout_main_oeuvre: coutMainOeuvre,
        cout_total: coutTotal,
        cout_unitaire: coutUnitaire
      };

      const production = await base44.entities.Production.create(productionData);

      // Mise à jour des stocks
      for (const comp of composantsUtilises) {
        const produit = produits.find(p => p.id === comp.produit_id);
        if (produit) {
          await base44.entities.Produit.update(produit.id, {
            stock: produit.stock - comp.quantite_utilisee
          });
          
          await base44.entities.MouvementStock.create({
            produit_id: comp.produit_id,
            produit_nom: comp.produit_nom,
            type_mouvement: 'Sortie',
            quantite: -comp.quantite_utilisee,
            date_mouvement: data.date_production,
            origine: 'Production',
            reference_document: numeroProduction,
            document_id: production.id,
            prix_unitaire: comp.cout_unitaire,
            valeur_totale: comp.cout_total,
            stock_apres: produit.stock - comp.quantite_utilisee,
            notes: `Production: ${recetteSelectionnee.produit_fini_nom}`
          });
        }
      }

      // Mise à jour stock produit fini
      const produitFini = produits.find(p => p.id === recetteSelectionnee.produit_fini_id);
      if (produitFini) {
        await base44.entities.Produit.update(produitFini.id, {
          stock: produitFini.stock + data.quantite_produite
        });
        
        await base44.entities.MouvementStock.create({
          produit_id: produitFini.id,
          produit_nom: produitFini.nom,
          type_mouvement: 'Entrée',
          quantite: data.quantite_produite,
          date_mouvement: data.date_production,
          origine: 'Production',
          reference_document: numeroProduction,
          document_id: production.id,
          prix_unitaire: coutUnitaire,
          valeur_totale: coutTotal,
          stock_apres: produitFini.stock + data.quantite_produite,
          notes: `Production terminée`
        });
      }

      return production;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      onCancel();
    },
  });

  const handleRecetteChange = (recetteId) => {
    const recette = recettes.find(r => r.id === recetteId);
    setRecetteSelectionnee(recette);
    setFormData({
      ...formData,
      recette_id: recetteId,
      quantite_prevue: recette?.quantite_produite || 1,
      quantite_produite: recette?.quantite_produite || 1
    });

    // Vérifier les stocks
    if (recette) {
      const insuffisant = [];
      recette.composants.forEach(comp => {
        const produit = produits.find(p => p.id === comp.produit_id);
        const quantiteNecessaire = comp.quantite * (recette.quantite_produite || 1);
        if (produit && produit.stock < quantiteNecessaire) {
          insuffisant.push({
            nom: comp.produit_nom,
            disponible: produit.stock,
            necessaire: quantiteNecessaire
          });
        }
      });
      setStockInsuffisant(insuffisant);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (stockInsuffisant.length > 0 && formData.statut === 'Terminée') {
      alert("Stock insuffisant pour certaines matières premières. Veuillez réapprovisionner ou ajuster la quantité.");
      return;
    }
    saveMutation.mutate(formData);
  };

  const coutEstime = recetteSelectionnee 
    ? (recetteSelectionnee.cout_production_unitaire * formData.quantite_produite)
    : 0;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-green-600 to-green-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>Nouvelle production</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </CardTitle>
      </CardHeader>
      
      <form onSubmit={handleSubmit}>
        <CardContent className="p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="recette">Recette *</Label>
              <Select
                value={formData.recette_id}
                onValueChange={handleRecetteChange}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez une recette" />
                </SelectTrigger>
                <SelectContent>
                  {recettes.filter(r => r.active).map(r => (
                    <SelectItem key={r.id} value={r.id}>{r.produit_fini_nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="date_production">Date de production *</Label>
              <Input
                id="date_production"
                type="date"
                value={formData.date_production}
                onChange={(e) => setFormData({ ...formData, date_production: e.target.value })}
                required
              />
            </div>
          </div>

          {stockInsuffisant.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-red-900 mb-2">Stock insuffisant</p>
                  <ul className="text-sm text-red-800 space-y-1">
                    {stockInsuffisant.map((item, idx) => (
                      <li key={idx}>
                        {item.nom}: {item.disponible} disponible, {item.necessaire} nécessaire
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="quantite_prevue">Quantité prévue</Label>
              <Input
                id="quantite_prevue"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.quantite_prevue}
                onChange={(e) => setFormData({ ...formData, quantite_prevue: parseFloat(e.target.value) || 1 })}
              />
            </div>

            <div>
              <Label htmlFor="quantite_produite">Quantité produite *</Label>
              <Input
                id="quantite_produite"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.quantite_produite}
                onChange={(e) => setFormData({ ...formData, quantite_produite: parseFloat(e.target.value) || 1 })}
                required
              />
            </div>

            <div>
              <Label htmlFor="pertes">Pertes / Défauts</Label>
              <Input
                id="pertes"
                type="number"
                min="0"
                step="0.01"
                value={formData.pertes}
                onChange={(e) => setFormData({ ...formData, pertes: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="temps_reel">Temps réel (minutes)</Label>
              <Input
                id="temps_reel"
                type="number"
                min="0"
                value={formData.temps_reel}
                onChange={(e) => setFormData({ ...formData, temps_reel: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div>
              <Label htmlFor="operateur">Opérateur</Label>
              <Input
                id="operateur"
                value={formData.operateur}
                onChange={(e) => setFormData({ ...formData, operateur: e.target.value })}
                placeholder="Nom de l'opérateur"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="observations">Observations</Label>
            <Textarea
              id="observations"
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              rows={3}
              placeholder="Notes sur la production..."
            />
          </div>

          {recetteSelectionnee && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-slate-900 mb-2">Estimation des coûts</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Coût de production total estimé :</span>
                  <span className="font-bold text-green-700 text-lg">
                    {coutEstime.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Coût unitaire estimé :</span>
                  <span className="font-semibold">
                    {recetteSelectionnee.cout_production_unitaire.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex justify-end gap-3 bg-slate-50">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={saveMutation.isPending}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={saveMutation.isPending || !recetteSelectionnee}
            className="bg-gradient-to-r from-green-600 to-green-500"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer la production'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}