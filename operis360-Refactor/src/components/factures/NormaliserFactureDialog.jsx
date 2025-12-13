'use client';

import React, { useState } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, Loader2, AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';

export default function NormaliserFactureDialog({ facture, client, onClose, onSuccess }) {
  const queryClient = useQueryClient();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const normaliseMutation = useMutation({
    mutationFn: async (factureId) => {
      const response = await fetch('/api/mecef/normaliser-facture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facture_id: factureId }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la normalisation');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      setResult({ success: true, data });
      toast.success('Facture normalisée avec succès !');
      if (onSuccess) {
        setTimeout(() => onSuccess(), 2000);
      }
    },
    onError: (error) => {
      setResult({ success: false, error: error.message });
      toast.error('Erreur lors de la normalisation');
    }
  });

  const handleNormaliser = () => {
    setSending(true);
    setResult(null);
    normaliseMutation.mutate(facture.id);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-green-600" />
            Normaliser la facture
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Informations de la facture */}
          <div className="bg-slate-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Numéro:</span>
              <span className="font-semibold">{facture.numero}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Client:</span>
              <span className="font-semibold">{client?.nom || 'Client inconnu'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Date:</span>
              <span className="font-semibold">
                {format(new Date(facture.date_emission), 'dd/MM/yyyy', { locale: fr })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Montant:</span>
              <span className="font-semibold text-lg text-blue-900">
                {formatMontant(facture.montant_total)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-600">Statut:</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                🟢 Payée
              </span>
            </div>
          </div>

          {/* Alert d'information */}
          <Alert className="border-blue-200 bg-blue-50">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Cette facture sera envoyée à l'API MeCef de la DGI Bénin pour normalisation.
              Un code QR et un numéro de facture normalisée (MECeF/A/...) seront générés.
            </AlertDescription>
          </Alert>

          {/* Résultat */}
          {result && (
            <Alert className={result.success 
              ? 'border-green-200 bg-green-50' 
              : 'border-red-200 bg-red-50'
            }>
              {result.success ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <div className="space-y-2">
                      <p className="font-semibold">Facture normalisée avec succès !</p>
                      {result.data?.nim && (
                        <p className="text-sm">NIM: <span className="font-mono">{result.data.nim}</span></p>
                      )}
                      {result.data?.counters && (
                        <p className="text-sm">Compteur: {result.data.counters}</p>
                      )}
                      {result.data?.dateTime && (
                        <p className="text-sm">Date/Heure: {result.data.dateTime}</p>
                      )}
                    </div>
                  </AlertDescription>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    <p className="font-semibold">Échec de la normalisation</p>
                    <p className="text-sm mt-1">{result.error}</p>
                  </AlertDescription>
                </>
              )}
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={normaliseMutation.isPending}
          >
            {result?.success ? 'Fermer' : 'Annuler'}
          </Button>
          {!result?.success && (
            <Button
              onClick={handleNormaliser}
              disabled={normaliseMutation.isPending}
              className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
            >
              {normaliseMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer à MeCef
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
