import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Save, ArrowRight, Package, Warehouse } from 'lucide-react';

export default function TransfertStockForm({
  produits = [],
  entrepots = [],
  stocksEntrepots = [],
  onSubmit,
  onCancel,
  isProcessing = false,
}) {
  const [formData, setFormData] = useState({
    produit_id: '',
    entrepot_source_id: '',
    entrepot_dest_id: '',
    quantite: '',
    date_transfert: new Date().toISOString().split('T')[0],
    motif: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  // Obtenir le stock disponible pour un produit dans un entrepôt
  const getStockDisponible = (produitId, entrepotId) => {
    if (!produitId || !entrepotId) return 0;
    const stock = stocksEntrepots.find(
      s => s.produit_id === produitId && s.entrepot_id === entrepotId
    );
    return stock?.quantite || 0;
  };

  const stockDisponible = getStockDisponible(formData.produit_id, formData.entrepot_source_id);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newErrors = {};
    
    if (!formData.produit_id) newErrors.produit_id = 'Sélectionnez un produit';
    if (!formData.entrepot_source_id) newErrors.entrepot_source_id = 'Sélectionnez l\'entrepôt source';
    if (!formData.entrepot_dest_id) newErrors.entrepot_dest_id = 'Sélectionnez l\'entrepôt destination';
    if (formData.entrepot_source_id === formData.entrepot_dest_id) {
      newErrors.entrepot_dest_id = 'Les entrepôts doivent être différents';
    }
    if (!formData.quantite || parseFloat(formData.quantite) <= 0) {
      newErrors.quantite = 'La quantité doit être supérieure à 0';
    }
    if (parseFloat(formData.quantite) > stockDisponible) {
      newErrors.quantite = `Stock insuffisant (disponible: ${stockDisponible})`;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit({
      ...formData,
      quantite: parseFloat(formData.quantite),
    });
  };

  const entrepotsActifs = entrepots.filter(e => e.actif);
  const produitSelectionne = produits.find(p => p.id === formData.produit_id);
  const entrepotSource = entrepots.find(e => e.id === formData.entrepot_source_id);
  const entrepotDest = entrepots.find(e => e.id === formData.entrepot_dest_id);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ArrowRight className="w-5 h-5" />
            Transfert de stock
          </span>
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
        <CardContent className="p-6 space-y-6">
          {/* Sélection du produit */}
          <div>
            <Label htmlFor="produit_id">Produit à transférer *</Label>
            <Select
              value={formData.produit_id}
              onValueChange={(value) => {
                setFormData({ ...formData, produit_id: value, entrepot_source_id: '', quantite: '' });
                setErrors({ ...errors, produit_id: null });
              }}
            >
              <SelectTrigger className={errors.produit_id ? 'border-red-500' : ''}>
                <SelectValue placeholder="Sélectionner un produit" />
              </SelectTrigger>
              <SelectContent>
                {produits.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      {p.nom}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.produit_id && <p className="text-red-500 text-sm mt-1">{errors.produit_id}</p>}
          </div>

          {/* Entrepôts source et destination */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="entrepot_source_id">Entrepôt source *</Label>
              <Select
                value={formData.entrepot_source_id}
                onValueChange={(value) => {
                  setFormData({ ...formData, entrepot_source_id: value });
                  setErrors({ ...errors, entrepot_source_id: null });
                }}
              >
                <SelectTrigger className={errors.entrepot_source_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="D'où transférer" />
                </SelectTrigger>
                <SelectContent>
                  {entrepotsActifs.map(e => {
                    const stock = getStockDisponible(formData.produit_id, e.id);
                    return (
                      <SelectItem 
                        key={e.id} 
                        value={e.id}
                        disabled={!formData.produit_id || stock === 0}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="flex items-center gap-2">
                            <Warehouse className="w-4 h-4" />
                            {e.nom}
                          </span>
                          {formData.produit_id && (
                            <span className="text-xs text-slate-500">
                              ({stock} en stock)
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {errors.entrepot_source_id && <p className="text-red-500 text-sm mt-1">{errors.entrepot_source_id}</p>}
              {formData.entrepot_source_id && (
                <p className="text-sm text-slate-500 mt-1">
                  Stock disponible: <strong>{stockDisponible}</strong> {produitSelectionne?.unite || 'unités'}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="entrepot_dest_id">Entrepôt destination *</Label>
              <Select
                value={formData.entrepot_dest_id}
                onValueChange={(value) => {
                  setFormData({ ...formData, entrepot_dest_id: value });
                  setErrors({ ...errors, entrepot_dest_id: null });
                }}
              >
                <SelectTrigger className={errors.entrepot_dest_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Vers où transférer" />
                </SelectTrigger>
                <SelectContent>
                  {entrepotsActifs
                    .filter(e => e.id !== formData.entrepot_source_id)
                    .map(e => (
                      <SelectItem key={e.id} value={e.id}>
                        <div className="flex items-center gap-2">
                          <Warehouse className="w-4 h-4" />
                          {e.nom}
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {errors.entrepot_dest_id && <p className="text-red-500 text-sm mt-1">{errors.entrepot_dest_id}</p>}
            </div>
          </div>

          {/* Résumé visuel du transfert */}
          {entrepotSource && entrepotDest && (
            <div className="flex items-center justify-center gap-4 p-4 bg-slate-50 rounded-lg">
              <div className="text-center">
                <Warehouse className="w-8 h-8 mx-auto text-red-500" />
                <p className="font-medium mt-1">{entrepotSource.nom}</p>
                <p className="text-xs text-slate-500">Source</p>
              </div>
              <ArrowRight className="w-8 h-8 text-indigo-500" />
              <div className="text-center">
                <Warehouse className="w-8 h-8 mx-auto text-green-500" />
                <p className="font-medium mt-1">{entrepotDest.nom}</p>
                <p className="text-xs text-slate-500">Destination</p>
              </div>
            </div>
          )}

          {/* Quantité et date */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantite">Quantité à transférer *</Label>
              <Input
                id="quantite"
                type="number"
                min="1"
                max={stockDisponible}
                value={formData.quantite}
                onChange={(e) => {
                  setFormData({ ...formData, quantite: e.target.value });
                  setErrors({ ...errors, quantite: null });
                }}
                className={errors.quantite ? 'border-red-500' : ''}
                placeholder="0"
              />
              {errors.quantite && <p className="text-red-500 text-sm mt-1">{errors.quantite}</p>}
            </div>

            <div>
              <Label htmlFor="date_transfert">Date du transfert</Label>
              <Input
                id="date_transfert"
                type="date"
                value={formData.date_transfert}
                onChange={(e) => setFormData({ ...formData, date_transfert: e.target.value })}
              />
            </div>
          </div>

          {/* Motif et notes */}
          <div>
            <Label htmlFor="motif">Motif du transfert</Label>
            <Input
              id="motif"
              value={formData.motif}
              onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
              placeholder="Ex: Réapprovisionnement, Réorganisation..."
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Informations supplémentaires..."
              rows={2}
            />
          </div>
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
            disabled={isProcessing}
            className="bg-gradient-to-r from-indigo-600 to-indigo-500"
          >
            <Save className="w-4 h-4 mr-2" />
            {isProcessing ? 'Transfert en cours...' : 'Effectuer le transfert'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

