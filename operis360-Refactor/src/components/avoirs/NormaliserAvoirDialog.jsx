'use client';

import React, { useState, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Send, Loader2, AlertCircle, FileX } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';

/**
 * ÉTAPE 1 : Dialog pour créer un avoir normalisé MeCef
 * Sélection des articles + envoi à MeCef (type FA)
 */
export default function NormaliserAvoirDialog({ facture, client, onClose, onConfirmationNeeded }) {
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
        selected: true,
        quantite_avoir: item.quantite || 1,
      }));
    } catch (error) {
      console.error('Erreur parsing items:', error);
      return [];
    }
  }, [facture.items]);

  const [selectedItems, setSelectedItems] = useState(factureItems);

  // Calculer le montant total
  const montantTotal = useMemo(() => {
    return selectedItems
      .filter(item => item.selected)
      .reduce((sum, item) => {
        const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
        const quantite = parseFloat(item.quantite_avoir || 0);
        return sum + (prix * quantite);
      }, 0);
  }, [selectedItems]);

  const envoyerMecefMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/mecef/normaliser-avoir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'envoi à MeCef');
      }

      return response.json();
    },
    onSuccess: (data) => {
      console.log('✅ [AVOIR ÉTAPE 1] Succès:', data);
      toast.success('Avoir envoyé à MeCef avec succès !');

      // Passer à l'étape 2 (confirmation)
      if (onConfirmationNeeded) {
        onConfirmationNeeded({
          uid: data.uid,
          facture: facture,
          client: client,
          mecefData: data,
          avoirData: {
            items: selectedItems.filter(item => item.selected).map(item => ({
              ...item,
              quantite: item.quantite_avoir,
            })),
            montant_total: montantTotal,
            motif: formData.motif,
            notes: formData.notes,
          },
        });
      }

      onClose();
    },
    onError: (error) => {
      console.error('❌ [AVOIR ÉTAPE 1] Erreur:', error);
      setError(error.message);
      toast.error(`Erreur MeCef: ${error.message}`);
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

  const handleEnvoyer = () => {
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

    envoyerMecefMutation.mutate({
      facture_id: facture.id,
      items: itemsAvoir,
      motif: formData.motif,
      notes: formData.notes,
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileX className="w-6 h-6 text-orange-600" />
            Créer un avoir normalisé MeCef
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Info Étape 1 */}
          <Alert className="border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <div className="space-y-1">
                <p className="font-semibold">Étape 1/2 : Envoi à MeCef</p>
                <p className="text-sm">
                  Sélectionnez les articles à créditer. L'avoir sera normalisé avec MeCef (type FA - Facture d'Avoir).
                </p>
              </div>
            </AlertDescription>
          </Alert>

          {/* Informations de la facture normalisée */}
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg space-y-2 border border-green-200">
            <h3 className="font-semibold text-sm text-green-800 dark:text-green-200">
              Facture normalisée d'origine
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-600 dark:text-slate-400">Numéro:</span>
                <span className="font-semibold ml-2">{facture.numero}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">NIM:</span>
                <span className="font-mono font-semibold ml-2 text-green-600">
                  {facture.mecef_nim || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">Client:</span>
                <span className="font-semibold ml-2">{client?.nom || 'Client inconnu'}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">Code MECeF:</span>
                <span className="font-mono text-xs ml-2">{facture.mecef_code || 'N/A'}</span>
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

          {/* Articles à créditer */}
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
                    <th className="p-2 text-right">P.U. HT</th>
                    <th className="p-2 text-center">Taxe</th>
                    <th className="p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedItems.map((item, index) => {
                    const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
                    const quantiteFact = item.quantite || 1;
                    const quantiteAvoir = item.quantite_avoir || 0;
                    const total = prix * quantiteAvoir;
                    const taxGroup = item.groupe_taxe_code || item.taxGroup || 'B';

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
                        <td className="p-2 text-center">
                          <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs font-mono">
                            {taxGroup}
                          </span>
                        </td>
                        <td className="p-2 text-right font-semibold">
                          {item.selected ? formatMontant(total) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-orange-50 dark:bg-orange-900/20 font-semibold border-t-2">
                  <tr>
                    <td colSpan="6" className="p-2 text-right">Total de l'avoir:</td>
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
            disabled={envoyerMecefMutation.isPending}
          >
            Annuler
          </Button>
          <Button
            onClick={handleEnvoyer}
            disabled={envoyerMecefMutation.isPending || montantTotal <= 0}
            className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600"
          >
            {envoyerMecefMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Envoi à MeCef...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Envoyer à MeCef
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
