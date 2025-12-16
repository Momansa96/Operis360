'use client';

import React from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, Loader2, AlertCircle, FileX } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';

/**
 * ÉTAPE 2 : Dialog de confirmation de l'avoir normalisé MeCef
 * Affiche les détails calculés par MeCef
 * Confirme + crée l'avoir dans notre système avec les données MeCef
 */
export default function ConfirmerAvoirDialog({
  facture,
  client,
  uid,
  mecefData,
  avoirData,
  onClose,
  onSuccess
}) {
  const queryClient = useQueryClient();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);

  const [error, setError] = React.useState(null);

  const confirmMutation = useMutation({
    mutationFn: async ({ uid, facture_id, avoirData, mecefData }) => {
      const response = await fetchWithCsrf('/api/mecef/confirmer-avoir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, facture_id, avoirData, mecefData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la confirmation');
      }

      return response.json();
    },
    onSuccess: (data) => {
      console.log('✅ [AVOIR ÉTAPE 2] Confirmation réussie:', data);
      queryClient.invalidateQueries({ queryKey: ['mecef-historique'] });
      queryClient.invalidateQueries({ queryKey: ['avoirs'] });
      toast.success(`Avoir ${data.avoir.numero} normalisé avec succès !`);

      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      console.error('❌ [AVOIR ÉTAPE 2] Erreur:', error);
      setError(error.message);
      toast.error(`Erreur MeCef: ${error.message}`);
    }
  });

  const handleConfirmer = () => {
    setError(null);
    confirmMutation.mutate({
      uid: uid,
      facture_id: facture.id,
      avoirData: avoirData,
      mecefData: mecefData, // Passer les données de l'ÉTAPE 1
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-orange-600" />
            Confirmation de l'avoir normalisé
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Alert Étape 2 */}
          <Alert className="border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <div className="space-y-1">
                <p className="font-semibold">Étape 2/2 : Confirmation</p>
                <p className="text-sm">
                  MeCef a pré-validé votre avoir. Vérifiez les taxes calculées ci-dessous avant de confirmer.
                </p>
              </div>
            </AlertDescription>
          </Alert>

          {/* Facture d'origine */}
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200">
            <h3 className="font-semibold text-sm mb-2 text-green-800 dark:text-green-200">
              Facture normalisée d'origine
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-600">Numéro:</span>
                <span className="font-semibold ml-2">{facture.numero}</span>
              </div>
              <div>
                <span className="text-slate-600">NIM:</span>
                <span className="font-mono font-semibold ml-2 text-green-600">
                  {facture.mecef_nim}
                </span>
              </div>
            </div>
          </div>

          {/* Motif de l'avoir */}
          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200">
            <h3 className="font-semibold text-sm mb-1 text-orange-800 dark:text-orange-200">
              Motif de l'avoir
            </h3>
            <p className="text-sm">{avoirData.motif}</p>
            {avoirData.notes && (
              <p className="text-xs text-slate-600 mt-2 italic">{avoirData.notes}</p>
            )}
          </div>

          {/* Articles à créditer */}
          <div>
            <h3 className="font-semibold text-sm mb-2">Articles à créditer</h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="p-2 text-left">Désignation</th>
                    <th className="p-2 text-center">Quantité</th>
                    <th className="p-2 text-right">P.U.</th>
                    <th className="p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {avoirData.items.map((item, index) => {
                    const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
                    const quantite = parseFloat(item.quantite || 0);
                    const total = prix * quantite;

                    return (
                      <tr key={index} className="border-t">
                        <td className="p-2">{item.designation || item.nom || 'Article'}</td>
                        <td className="p-2 text-center">{quantite}</td>
                        <td className="p-2 text-right">{formatMontant(prix)}</td>
                        <td className="p-2 text-right font-semibold">{formatMontant(total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Taxes calculées par MeCef */}
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
            <h3 className="font-semibold text-sm mb-3">Taxes calculées par MeCef</h3>
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Groupe A (0%):</span>
                  <span className="font-semibold">{formatMontant(mecefData.taa || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">TVA A:</span>
                  <span className="font-semibold">{formatMontant(mecefData.ta || 0)}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Groupe B (18%):</span>
                  <span className="font-semibold">{formatMontant(mecefData.tab || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">TVA B:</span>
                  <span className="font-semibold">{formatMontant(mecefData.tb || 0)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">HT imposable B:</span>
                  <span className="font-semibold">{formatMontant(mecefData.hab || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">VAB:</span>
                  <span className="font-semibold">{formatMontant(mecefData.vab || 0)}</span>
                </div>
              </div>

              <div className="border-t pt-2 mt-3">
                <div className="flex justify-between text-base">
                  <span className="font-bold text-orange-600">TOTAL:</span>
                  <span className="font-bold text-orange-600 text-lg">
                    {formatMontant(mecefData.total || avoirData.montant_total)}
                  </span>
                </div>
              </div>
            </div>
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
            disabled={confirmMutation.isPending}
          >
            Annuler
          </Button>
          <Button
            onClick={handleConfirmer}
            disabled={confirmMutation.isPending}
            className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600"
          >
            {confirmMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Confirmation...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Confirmer et créer l'avoir
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
