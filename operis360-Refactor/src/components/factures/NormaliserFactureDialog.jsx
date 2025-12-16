'use client';

import React, { useState } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, Loader2, AlertCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';

/**
 * ÉTAPE 1: Dialog d'envoi de la facture à MeCef
 * Retourne le UID et passe à l'étape de confirmation
 */
export default function NormaliserFactureDialog({ facture, client, onClose, onConfirmationNeeded }) {
  const queryClient = useQueryClient();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  
  const [error, setError] = useState(null);
  const [clientIfu, setClientIfu] = useState(client?.ifu || '');

  const normaliseMutation = useMutation({
    mutationFn: async ({ factureId, ifu }) => {
      const response = await fetch('/api/mecef/normaliser-facture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          facture_id: factureId,
          client_ifu: ifu || undefined // Envoyer l'IFU s'il est renseigné
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'envoi à MeCef');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      console.log('✅ [ÉTAPE 1] Succès:', data);
      toast.success('Facture envoyée à MeCef avec succès !');
      
      // Passer à l'étape 2 (confirmation)
      if (onConfirmationNeeded) {
        onConfirmationNeeded({
          uid: data.uid,
          facture_id: data.facture_id,
          mecefData: data, // Toutes les données de taxes, etc.
        });
      }
      
      // Fermer ce dialog
      onClose();
    },
    onError: (error) => {
      console.error('❌ [ÉTAPE 1] Erreur:', error);
      setError(error.message);
      toast.error(`Erreur MeCef: ${error.message}`);
    }
  });

  const handleNormaliser = () => {
    setError(null);
    normaliseMutation.mutate({ 
      factureId: facture.id,
      ifu: clientIfu 
    });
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

          {/* Champ IFU du client (optionnel) */}
          <div className="space-y-2">
            <Label htmlFor="client-ifu" className="text-sm font-medium">
              IFU du client (optionnel)
            </Label>
            <Input
              id="client-ifu"
              value={clientIfu}
              onChange={(e) => setClientIfu(e.target.value)}
              placeholder="Identifiant Fiscal Unique (ex: 99999000000002)"
              className="font-mono"
              maxLength={20}
            />
            <p className="text-xs text-slate-500">
              Si le client possède un IFU, vous pouvez le renseigner ici pour la normalisation MeCef.
            </p>
          </div>

          {/* Alert d'information */}
          <Alert className="border-blue-200 bg-blue-50">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <div className="space-y-1">
                <p className="font-semibold">Étape 1/2 : Envoi à MeCef</p>
                <p className="text-sm">
                  Cette facture sera envoyée à l'API MeCef de la DGI Bénin pour pré-validation.
                  Vous pourrez ensuite confirmer la normalisation après vérification des taxes calculées.
                </p>
              </div>
            </AlertDescription>
          </Alert>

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
            disabled={normaliseMutation.isPending}
          >
            Annuler
          </Button>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
