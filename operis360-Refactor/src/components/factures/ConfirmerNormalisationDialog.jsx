'use client';

import React from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, Loader2, AlertCircle, FileText, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';

/**
 * ÉTAPE 2: Dialog de confirmation de la normalisation MeCef
 * Affiche les détails et taxes calculés par MeCef
 * Permet de confirmer et finaliser la normalisation
 */
export default function ConfirmerNormalisationDialog({ 
  facture, 
  client, 
  uid, 
  mecefData, 
  onClose, 
  onSuccess 
}) {
  const queryClient = useQueryClient();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);

  const [error, setError] = React.useState(null);

  const confirmMutation = useMutation({
    mutationFn: async ({ uid, facture_id, mecefData }) => {
      const response = await fetch('/api/mecef/confirmer-normalisation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, facture_id, mecefData }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la confirmation');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      console.log('✅ [ÉTAPE 2] Confirmation réussie:', data);
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      toast.success('Facture normalisée avec succès !');
      
      // Passer à l'affichage de la facture normalisée
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      console.error('❌ [ÉTAPE 2] Erreur:', error);
      setError(error.message);
      toast.error(`Erreur MeCef: ${error.message}`);
    }
  });

  const handleConfirmer = () => {
    setError(null);
    confirmMutation.mutate({
      uid: uid,
      facture_id: facture.id,
      mecefData: mecefData, // Passer les données de l'ÉTAPE 1
    });
  };

  // Parser les items de la facture
  const items = React.useMemo(() => {
    try {
      return typeof facture.items === 'string' 
        ? JSON.parse(facture.items) 
        : facture.items || [];
    } catch {
      return [];
    }
  }, [facture.items]);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
            Confirmation de la normalisation
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Alert Étape 2 */}
          <Alert className="border-green-200 bg-green-50">
            <AlertCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <div className="space-y-1">
                <p className="font-semibold">Étape 2/2 : Confirmation</p>
                <p className="text-sm">
                  MeCef a pré-validé votre facture. Vérifiez les taxes calculées ci-dessous avant de confirmer.
                </p>
              </div>
            </AlertDescription>
          </Alert>

          {/* Informations facture */}
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg space-y-3">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200 dark:border-slate-700">
              <Receipt className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Détails de la facture
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Numéro:</span>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{facture.numero}</p>
              </div>
              <div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Client:</span>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {client?.nom || 'Client'}
                </p>
              </div>
              <div>
                <span className="text-sm text-slate-600 dark:text-slate-400">UID MeCef:</span>
                <p className="font-mono text-xs text-blue-600 dark:text-blue-400 break-all">
                  {uid}
                </p>
              </div>
            </div>
          </div>

          {/* Articles */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
            <div className="bg-slate-100 dark:bg-slate-700 px-4 py-2">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Articles ({items.length})
              </h3>
            </div>
            <div className="p-4">
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {items.map((item, index) => {
                  const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || 0);
                  const qte = parseFloat(item.quantite || item.quantity || 1);
                  const total = prix * qte;
                  
                  return (
                    <div 
                      key={index} 
                      className="flex justify-between items-center text-sm py-2 border-b border-slate-100 dark:border-slate-700 last:border-0"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {item.produit_nom || item.nom || 'Article'}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {formatMontant(prix)} × {qte} = {formatMontant(total)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Taxes calculées par MeCef */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900 dark:text-green-100">
                Taxes calculées par MeCef
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              {/* Bases imposables */}
              {mecefData.taa > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Base taxe A:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.taa)}
                  </span>
                </div>
              )}
              {mecefData.tab > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">
                    Base taxe B (TVA {mecefData.tb}%):
                  </span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.tab)}
                  </span>
                </div>
              )}
              {mecefData.tac > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Base taxe C:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.tac)}
                  </span>
                </div>
              )}
              {mecefData.tad > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Base taxe D:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.tad)}
                  </span>
                </div>
              )}
              
              {/* Montants TVA */}
              {mecefData.vab > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Montant TVA B:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.vab)}
                  </span>
                </div>
              )}
              {mecefData.vad > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Montant TVA D:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.vad)}
                  </span>
                </div>
              )}
              
              {/* Autres */}
              {mecefData.hab > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Montant hors AIB:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.hab)}
                  </span>
                </div>
              )}
              {mecefData.aib > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">AIB:</span>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    {formatMontant(mecefData.aib)}
                  </span>
                </div>
              )}
            </div>
            
            {/* Total */}
            <div className="mt-4 pt-3 border-t border-green-300 dark:border-green-700">
              <div className="flex justify-between items-center">
                <span className="text-base font-semibold text-green-900 dark:text-green-100">
                  TOTAL:
                </span>
                <span className="text-xl font-bold text-green-700 dark:text-green-300">
                  {formatMontant(mecefData.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <p className="font-semibold">Erreur de confirmation</p>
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
            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
          >
            {confirmMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Confirmation en cours...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Confirmer la normalisation
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
