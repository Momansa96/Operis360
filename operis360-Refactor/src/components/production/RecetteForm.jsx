import React, { useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save, Plus, Trash2, Package } from 'lucide-react';

export default function RecetteForm({ recette, produits, onCancel }) {
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState(recette || {
    produit_fini_id: '',
    produit_fini_nom: '',
    quantite_produite: 1,
    composants: [],
    temps_fabrication: 0,
    cout_main_oeuvre: 0,
    instructions: '',
    active: true
  });

  const [composantEnCours, setComposantEnCours] = useState({
    produit_id: '',
    quantite: ''
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const coutTotalMatieres = data.composants.reduce((sum, c) => 
        sum + (c.quantite * c.cout_unitaire), 0
      );
      
      const coutProductionUnitaire = (coutTotalMatieres + data.cout_main_oeuvre) / data.quantite_produite;

      const finalData = {
        ...data,
        cout_total_matieres: coutTotalMatieres,
        cout_production_unitaire: coutProductionUnitaire
      };

      if (recette?.id) {
        return base44.entities.Recette.update(recette.id, finalData);
      } else {
        return base44.entities.Recette.create(finalData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recettes'] });
      onCancel();
    },
  });

  const handleProduitFiniChange = (produitId) => {
    const produit = produits.find(p => p.id === produitId);
    setFormData({
      ...formData,
      produit_fini_id: produitId,
      produit_fini_nom: produit?.nom || ''
    });
  };

  const ajouterComposant = () => {
    if (!composantEnCours.produit_id || !composantEnCours.quantite) return;

    const produit = produits.find(p => p.id === composantEnCours.produit_id);
    if (!produit) return;

    const nouveauComposant = {
      produit_id: produit.id,
      produit_nom: produit.nom,
      quantite: parseFloat(composantEnCours.quantite),
      unite: produit.unite || 'Unité',
      cout_unitaire: produit.prix_achat || produit.prix_vente_ht || 0
    };

    setFormData({
      ...formData,
      composants: [...formData.composants, nouveauComposant]
    });

    setComposantEnCours({ produit_id: '', quantite: '' });
  };

  const retirerComposant = (index) => {
    setFormData({
      ...formData,
      composants: formData.composants.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.composants.length === 0) {
      alert("Veuillez ajouter au moins une matière première");
      return;
    }
    
    saveMutation.mutate(formData);
  };

  const coutTotalMatieres = formData.composants.reduce((sum, c) => 
    sum + (c.quantite * c.cout_unitaire), 0
  );

  const coutProductionUnitaire = (coutTotalMatieres + formData.cout_main_oeuvre) / (formData.quantite_produite || 1);

  return (
    <Card className="border-none shadow-xl max-w-4xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-green-600 to-green-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>{recette ? 'Modifier la recette' : 'Nouvelle recette'}</span>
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
        <CardContent className="p-6 space-y-6">
          {/* Produit fini */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="produit_fini">Produit fini *</Label>
              <Select
                value={formData.produit_fini_id}
                onValueChange={handleProduitFiniChange}
                required
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Sélectionnez un produit" />
                </SelectTrigger>
                <SelectContent>
                  {produits.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                className="mt-1"
              />
            </div>
          </div>

          {/* Matières premières */}
          <div>
            <Label className="text-base font-semibold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Matières premières nécessaires *
            </Label>
            
            {/* Formulaire d'ajout de matière première */}
            <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-4 mb-4">
              <div className="grid md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <Label htmlFor="matiere_premiere" className="text-xs">Matière première</Label>
                  <Select
                    value={composantEnCours.produit_id}
                    onValueChange={(value) => setComposantEnCours({ ...composantEnCours, produit_id: value })}
                  >
                    <SelectTrigger id="matiere_premiere" className="mt-1">
                      <SelectValue placeholder="Sélectionnez une matière première" />
                    </SelectTrigger>
                    <SelectContent>
                      {produits
                        .filter(p => !formData.composants.find(c => c.produit_id === p.id))
                        .map(p => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.nom} - {(p.prix_achat || p.prix_vente_ht || 0).toLocaleString('fr-FR')} FCFA
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quantite_matiere" className="text-xs">Quantité</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="quantite_matiere"
                      placeholder="0"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={composantEnCours.quantite}
                      onChange={(e) => setComposantEnCours({ ...composantEnCours, quantite: e.target.value })}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          ajouterComposant();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      onClick={ajouterComposant}
                      disabled={!composantEnCours.produit_id || !composantEnCours.quantite}
                      className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Liste des matières premières ajoutées */}
            {formData.composants.length > 0 ? (
              <div className="space-y-2">
                {formData.composants.map((comp, index) => (
                  <div key={index} className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-lg hover:border-green-300 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Package className="w-4 h-4 text-green-600" />
                        <p className="font-semibold text-slate-900">{comp.produit_nom}</p>
                      </div>
                      <div className="text-sm text-slate-600 ml-6">
                        <span className="font-medium">{comp.quantite} {comp.unite}</span>
                        <span className="mx-2">×</span>
                        <span>{comp.cout_unitaire.toLocaleString('fr-FR')} FCFA</span>
                        <span className="mx-2">=</span>
                        <span className="font-semibold text-green-700">
                          {(comp.quantite * comp.cout_unitaire).toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => retirerComposant(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                <Package className="w-12 h-12 mx-auto mb-2 text-slate-400" />
                <p className="text-sm">Aucune matière première ajoutée</p>
                <p className="text-xs mt-1">Ajoutez les matières premières nécessaires ci-dessus</p>
              </div>
            )}
          </div>

          {/* Coûts supplémentaires */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="temps_fabrication">Temps de fabrication (minutes)</Label>
              <Input
                id="temps_fabrication"
                type="number"
                min="0"
                value={formData.temps_fabrication}
                onChange={(e) => setFormData({ ...formData, temps_fabrication: parseInt(e.target.value) || 0 })}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="cout_main_oeuvre">Coût main d'œuvre (FCFA)</Label>
              <Input
                id="cout_main_oeuvre"
                type="number"
                min="0"
                step="0.01"
                value={formData.cout_main_oeuvre}
                onChange={(e) => setFormData({ ...formData, cout_main_oeuvre: parseFloat(e.target.value) || 0 })}
                className="mt-1"
              />
            </div>
          </div>

          {/* Instructions */}
          <div>
            <Label htmlFor="instructions">Instructions de fabrication (optionnel)</Label>
            <Textarea
              id="instructions"
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              rows={3}
              placeholder="Décrivez les étapes de fabrication..."
              className="mt-1"
            />
          </div>

          {/* Résumé des coûts */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
            <h3 className="font-bold text-slate-900 mb-4 text-lg">Résumé des coûts</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2">
                <span className="text-slate-700">Coût matières premières :</span>
                <span className="font-semibold text-lg">{coutTotalMatieres.toLocaleString('fr-FR')} FCFA</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-green-200">
                <span className="text-slate-700">Coût main d'œuvre :</span>
                <span className="font-semibold text-lg">{formData.cout_main_oeuvre.toLocaleString('fr-FR')} FCFA</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="font-bold text-slate-900 text-lg">Coût de production unitaire :</span>
                <span className="font-bold text-green-700 text-2xl">
                  {coutProductionUnitaire.toLocaleString('fr-FR')} FCFA
                </span>
              </div>
              <p className="text-xs text-slate-600 pt-2">
                Pour {formData.quantite_produite} {formData.quantite_produite > 1 ? 'unités' : 'unité'} de produit fini
              </p>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="flex justify-end gap-3 bg-slate-50 border-t">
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
            disabled={saveMutation.isPending || formData.composants.length === 0}
            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}