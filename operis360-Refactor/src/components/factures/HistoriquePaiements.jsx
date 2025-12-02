import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, DollarSign, Calendar, CreditCard, FileText, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';

export default function HistoriquePaiements({ facture, onClose }) {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);

  const { data, isLoading } = useQuery({
    queryKey: ['factures', facture.id, 'paiements'],
    queryFn: async () => {
      const response = await fetch(`/api/factures/${facture.id}/paiements`);
      if (!response.ok) throw new Error('Failed to fetch paiements');
      return response.json();
    },
  });

  const paiements = data?.paiements || [];
  const factureInfo = data?.facture || facture;

  const getModeIcon = (mode) => {
    const icons = {
      'Virement': '🏦',
      'Espèces': '💵',
      'Chèque': '📝',
      'Mobile Money': '📱',
      'Carte bancaire': '💳',
      'Prélèvement': '🔄',
      'Autre': '💰',
    };
    return icons[mode] || '💰';
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <FileText className="w-5 h-5" />
              Historique des paiements
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto">
          {/* Récapitulatif */}
          <div className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-slate-600">Facture</p>
                <p className="font-bold text-xl text-blue-900">{factureInfo.numero}</p>
              </div>
              <Badge
                variant={factureInfo.montant_restant === 0 ? 'success' : 'warning'}
                className="text-sm"
              >
                {factureInfo.montant_restant === 0 ? '✅ Payée' : '⏳ En cours'}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-slate-600 mb-1">Montant total</p>
                <p className="font-bold text-slate-900 text-lg">
                  {formatMontant(factureInfo.montant_total)}
                </p>
              </div>
              <div>
                <p className="text-slate-600 mb-1">Total payé</p>
                <p className="font-bold text-emerald-700 text-lg">
                  {formatMontant(factureInfo.montant_paye)}
                </p>
              </div>
              <div>
                <p className="text-slate-600 mb-1">Reste à payer</p>
                <p className="font-bold text-orange-600 text-lg">
                  {formatMontant(factureInfo.montant_restant)}
                </p>
              </div>
            </div>

            {/* Barre de progression */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Progression</span>
                <span>
                  {Math.round((factureInfo.montant_paye / factureInfo.montant_total) * 100)}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all"
                  style={{
                    width: `${(factureInfo.montant_paye / factureInfo.montant_total) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Liste des paiements */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
            </div>
          ) : paiements.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600">Aucun paiement enregistré</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {paiements.length} paiement{paiements.length > 1 ? 's' : ''} enregistré{paiements.length > 1 ? 's' : ''}
              </h3>

              {paiements.map((paiement, index) => (
                <div
                  key={paiement.id}
                  className="border border-slate-200 rounded-lg p-4 hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-lg flex-shrink-0">
                        {getModeIcon(paiement.mode_paiement)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-emerald-900 text-lg">
                            {formatMontant(paiement.montant)}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            #{paiements.length - index}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(paiement.date_paiement), 'dd MMMM yyyy', { locale: fr })}
                          </span>
                          <span className="flex items-center gap-1">
                            <CreditCard className="w-3 h-3" />
                            {paiement.mode_paiement}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {paiement.reference && (
                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                      <FileText className="w-3 h-3" />
                      <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">
                        {paiement.reference}
                      </span>
                    </div>
                  )}

                  {paiement.notes && (
                    <div className="mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                      {paiement.notes}
                    </div>
                  )}

                  <div className="mt-2 text-xs text-slate-400">
                    Enregistré le {format(new Date(paiement.created_date), 'dd/MM/yyyy à HH:mm', { locale: fr })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action */}
          <div className="flex justify-end mt-6 pt-4 border-t">
            <Button onClick={onClose} variant="outline">
              Fermer
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
