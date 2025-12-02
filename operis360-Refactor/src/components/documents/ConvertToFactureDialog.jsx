import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, FileText, ArrowRight, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';

export default function ConvertToFactureDialog({ devis, client, onClose, onSuccess }) {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const queryClient = useQueryClient();

  // Date d'échéance par défaut : +30 jours
  const defaultDateEcheance = new Date();
  defaultDateEcheance.setDate(defaultDateEcheance.getDate() + 30);

  const [dateEcheance, setDateEcheance] = useState(
    defaultDateEcheance.toISOString().split('T')[0]
  );

  const convertMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithCsrf(`/api/devis/${devis.id}/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la conversion');
      }

      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['devis'] });
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      toast.success(result.message || 'Devis converti en facture avec succès');
      if (onSuccess) onSuccess(result);
      onClose();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la conversion');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!dateEcheance) {
      toast.error('La date d\'échéance est requise');
      return;
    }

    convertMutation.mutate({ date_echeance: dateEcheance });
  };

  // Suggérer des dates d'échéance communes
  const quickDates = [
    { label: '15 jours', days: 15 },
    { label: '30 jours', days: 30 },
    { label: '45 jours', days: 45 },
    { label: '60 jours', days: 60 },
  ];

  const setQuickDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    setDateEcheance(date.toISOString().split('T')[0]);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <FileText className="w-5 h-5" />
              Convertir le devis en facture
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {/* Informations du devis */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Devis</p>
                <p className="font-semibold text-lg">{devis.numero}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-400" />
              <div className="text-right">
                <p className="text-sm text-slate-600">Facture</p>
                <p className="font-semibold text-lg text-blue-900">FAC-2025-XXXX</p>
                <p className="text-xs text-slate-500">(généré automatiquement)</p>
              </div>
            </div>

            <div className="border-t pt-2 mt-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-600">Client</p>
                  <p className="font-medium">{client?.nom || 'Client inconnu'}</p>
                </div>
                <div>
                  <p className="text-slate-600">Montant total</p>
                  <p className="font-bold text-blue-900 text-lg">
                    {formatMontant(devis.montant_total)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" />
                Date d'échéance de la facture *
              </Label>
              <Input
                type="date"
                value={dateEcheance}
                onChange={(e) => setDateEcheance(e.target.value)}
                required
                min={new Date().toISOString().split('T')[0]}
                className="mb-3"
              />

              {/* Boutons dates rapides */}
              <div className="flex flex-wrap gap-2">
                {quickDates.map((item) => (
                  <Button
                    key={item.days}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickDate(item.days)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Note d'information */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                <strong>📌 Ce qui va se passer :</strong>
              </p>
              <ul className="text-sm text-blue-800 mt-2 ml-4 space-y-1 list-disc">
                <li>Une nouvelle facture sera créée avec les données du devis</li>
                <li>Le devis passera au statut "Converti" (non modifiable)</li>
                <li>La facture sera au statut "Non payée"</li>
                <li>Vous pourrez ensuite enregistrer les paiements sur la facture</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={convertMutation.isPending}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={convertMutation.isPending}
                className="bg-gradient-to-r from-blue-900 to-blue-700"
              >
                {convertMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Conversion en cours...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Confirmer la conversion
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
