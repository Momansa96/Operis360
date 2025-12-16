'use client';

import React, { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Save, Loader2, AlertCircle, FileX } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';

/**
 * Dialog pour créer un avoir à partir d'une facture
 */
export default function CreerAvoirDialog({ facture, client, onClose, onSuccess }) {
  const queryClient = useQueryClient();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);

  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    motif: '',
    notes: '',
  });

  // Parser les items de la facture
  const factureItems = useMemo(() => {
    try {
      const items = typeof facture.items === 'string' ? JSON.parse(facture.items) : facture.items;
      return items.map(item => ({
        ...item,
        selected: true, // Par défaut, tous les items sont sélectionnés
        quantite_avoir: item.quantite || 1,
      }));
    } catch (error) {
      console.error('Erreur parsing items:', error);
      return [];
    }
  }, [facture.items]);

  const [selectedItems, setSelectedItems] = useState(factureItems);

  // Calculer le montant total de l'avoir
  const montantTotal = useMemo(() => {
    return selectedItems
      .filter(item => item.selected)
      .reduce((sum, item) => {
        const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
        const quantite = parseFloat(item.quantite_avoir || 0);
        return sum + (prix * quantite);
      }, 0);
  }, [selectedItems]);

  const createAvoirMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithCsrf('/api/avoirs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création de l\'avoir');
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast.success(`Avoir ${data.numero} créé avec succès !`);
      queryClient.invalidateQueries(['avoirs']);
      if (onSuccess) onSuccess(data);
      onClose();
    },
    onError: (error) => {
      console.error('Erreur création avoir:', error);
      setError(error.message);
      toast.error(error.message);
    }
  });

  const handleItemToggle = (index) => {
    setSelectedItems(prev => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], selected: !newItems[index].selected };
      return newItems;
    });
  };

  const handleQuantiteChange = (index, value) => {
    const quantite = parseFloat(value) || 0;
    const maxQuantite = selectedItems[index].quantite || 1;

    if (quantite > maxQuantite) {
      toast.error(`La quantité ne peut pas dépasser ${maxQuantite}`);
      return;
    }

    setSelectedItems(prev => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], quantite_avoir: quantite };
      return newItems;
    });
  };

  const handleSubmit = () => {
    if (montantTotal <= 0) {
      toast.error('Veuillez sélectionner au moins un article');
      return;
    }

    if (!formData.motif.trim()) {
      toast.error('Veuillez indiquer le motif de l\'avoir');
      return;
    }

    const itemsAvoir = selectedItems
      .filter(item => item.selected)
      .map(item => ({
        ...item,
        quantite: item.quantite_avoir,
      }));

    createAvoirMutation.mutate({
      facture_id: facture.id,
      montant_total: montantTotal,
      motif: formData.motif,
      items: itemsAvoir,
      notes: formData.notes,
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileX className="w-6 h-6 text-orange-600" />
            Créer un avoir
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Informations de la facture */}
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-sm">Facture d'origine</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-600 dark:text-slate-400">Numéro:</span>
                <span className="font-semibold ml-2">{facture.numero}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">Client:</span>
                <span className="font-semibold ml-2">{client?.nom || 'Client inconnu'}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">Date:</span>
                <span className="font-semibold ml-2">
                  {format(new Date(facture.date_emission), 'dd/MM/yyyy', { locale: fr })}
                </span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">Montant facture:</span>
                <span className="font-semibold ml-2">{formatMontant(facture.montant_total)}</span>
              </div>
            </div>
          </div>

          {/* Motif de l'avoir */}
          <div>
            <Label htmlFor="motif">Motif de l'avoir *</Label>
            <Input
              id="motif"
              value={formData.motif}
              onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
              placeholder="Ex: Retour de marchandise, erreur de facturation, remise commerciale..."
              required
            />
          </div>

          {/* Articles de la facture */}
          <div>
            <Label>Articles à créditer</Label>
            <div className="border rounded-lg mt-2">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="p-2 text-left w-12">Sélect.</th>
                    <th className="p-2 text-left">Désignation</th>
                    <th className="p-2 text-center">Qté Fact.</th>
                    <th className="p-2 text-center">Qté Avoir</th>
                    <th className="p-2 text-right">P.U.</th>
                    <th className="p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedItems.map((item, index) => {
                    const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
                    const quantiteFact = item.quantite || 1;
                    const quantiteAvoir = item.quantite_avoir || 0;
                    const total = prix * quantiteAvoir;

                    return (
                      <tr key={index} className="border-t">
                        <td className="p-2 text-center">
                          <Checkbox
                            checked={item.selected}
                            onCheckedChange={() => handleItemToggle(index)}
                          />
                        </td>
                        <td className="p-2">
                          <div className="font-medium">{item.designation || item.nom || 'Article'}</div>
                          {item.description && (
                            <div className="text-xs text-slate-500">{item.description}</div>
                          )}
                        </td>
                        <td className="p-2 text-center">{quantiteFact}</td>
                        <td className="p-2">
                          <Input
                            type="number"
                            min="0"
                            max={quantiteFact}
                            step="1"
                            value={quantiteAvoir}
                            onChange={(e) => handleQuantiteChange(index, e.target.value)}
                            disabled={!item.selected}
                            className="w-20 text-center"
                          />
                        </td>
                        <td className="p-2 text-right">{formatMontant(prix)}</td>
                        <td className="p-2 text-right font-semibold">
                          {item.selected ? formatMontant(total) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-slate-50 dark:bg-slate-800 font-semibold">
                  <tr>
                    <td colSpan="5" className="p-2 text-right">Total de l'avoir:</td>
                    <td className="p-2 text-right text-lg text-orange-600">
                      {formatMontant(montantTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Notes additionnelles..."
              rows={3}
            />
          </div>

          {/* Erreur */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <p className="font-semibold">Erreur</p>
                <p className="text-sm mt-1">{error}</p>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={createAvoirMutation.isPending}
          >
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createAvoirMutation.isPending || montantTotal <= 0}
            className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600"
          >
            {createAvoirMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Création en cours...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Créer l'avoir
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
