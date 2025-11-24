import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X, Save } from 'lucide-react';
import { format } from 'date-fns';

const TYPES_MOUVEMENT = ["Entrée", "Sortie", "Ajustement", "Inventaire"];
const ORIGINES = ["Achat", "Vente", "Ajustement manuel", "Inventaire", "Retour client", "Perte"];

export default function MouvementStockForm({ produits, onSubmit, onCancel, isProcessing }) {
  const [formData, setFormData] = useState({
    produit_id: '',
    type_mouvement: 'Entrée',
    quantite: 0,
    date_mouvement: format(new Date(), 'yyyy-MM-dd'),
    origine: 'Ajustement manuel',
    prix_unitaire: 0,
    notes: ''
  });

  const selectedProduit = produits.find(p => p.id === formData.produit_id);

  const handleProduitChange = (produitId) => {
    const produit = produits.find(p => p.id === produitId);
    if (produit) {
      setFormData({
        ...formData,
        produit_id: produitId,
        produit_nom: produit.nom,
        prix_unitaire: produit.prix_achat || produit.prix_vente_ht
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const quantiteFinale = formData.type_mouvement === 'Sortie' 
      ? -Math.abs(formData.quantite)
      : Math.abs(formData.quantite);
    
    const stock_apres = selectedProduit.stock + quantiteFinale;
    const valeur_totale = quantiteFinale * formData.prix_unitaire;

    onSubmit({
      ...formData,
      quantite: quantiteFinale,
      stock_apres,
      valeur_totale
    });
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>Nouveau mouvement de stock</span>
          <Button
            type="button"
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
              <Label>Produit *</Label>
              <Select
                value={formData.produit_id}
                onValueChange={handleProduitChange}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un produit" />
                </SelectTrigger>
                <SelectContent>
                  {produits.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nom} (Stock: {p.stock} {p.unite})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Type de mouvement *</Label>
              <Select
                value={formData.type_mouvement}
                onValueChange={(value) => setFormData({ ...formData, type_mouvement: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES_MOUVEMENT.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedProduit && (
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-700">
                <strong>Stock actuel :</strong> {selectedProduit.stock} {selectedProduit.unite}
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>Quantité *</Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={Math.abs(formData.quantite)}
                onChange={(e) => setFormData({ ...formData, quantite: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
            <div>
              <Label>Prix unitaire</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={formData.prix_unitaire}
                onChange={(e) => setFormData({ ...formData, prix_unitaire: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label>Date *</Label>
              <Input
                type="date"
                value={formData.date_mouvement}
                onChange={(e) => setFormData({ ...formData, date_mouvement: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label>Origine *</Label>
            <Select
              value={formData.origine}
              onValueChange={(value) => setFormData({ ...formData, origine: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ORIGINES.map(origine => (
                  <SelectItem key={origine} value={origine}>{origine}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="Informations complémentaires..."
            />
          </div>

          {selectedProduit && formData.quantite > 0 && (
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-sm text-slate-700">
                <strong>Stock après mouvement :</strong> {
                  formData.type_mouvement === 'Sortie' 
                    ? selectedProduit.stock - Math.abs(formData.quantite)
                    : selectedProduit.stock + Math.abs(formData.quantite)
                } {selectedProduit.unite}
              </p>
              <p className="text-sm text-slate-700 mt-1">
                <strong>Valeur du mouvement :</strong> {
                  (Math.abs(formData.quantite) * formData.prix_unitaire).toFixed(2)
                } €
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-end gap-3 bg-slate-50">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={isProcessing || !formData.produit_id}
            className="bg-gradient-to-r from-purple-600 to-purple-500"
          >
            <Save className="w-4 h-4 mr-2" />
            {isProcessing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}