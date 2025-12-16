'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';

/**
 * Dialog de confirmation pour supprimer une facture normalisée ou un avoir
 */
export default function SupprimerMecefDialog({
  open,
  onClose,
  document,
  type, // 'facture' | 'avoir'
  onSuccess,
}) {
  const queryClient = useQueryClient();
  const [confirmForce, setConfirmForce] = useState(false);

  // Réinitialiser confirmForce quand le dialog s'ouvre/se ferme
  useEffect(() => {
    if (!open) {
      setConfirmForce(false);
    }
  }, [open]);

  // Mutation pour supprimer une facture
  const supprimerFactureMutation = useMutation({
    mutationFn: async ({ facture_id, force }) => {
      const response = await fetchWithCsrf('/api/mecef/supprimer-facture', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facture_id, force }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Si la facture a des avoirs et qu'on n'a pas forcé la suppression
        if (data.hasAvoirs) {
          throw new Error(data.message || 'Cette facture a des avoirs associés');
        }
        throw new Error(data.error || 'Erreur lors de la suppression');
      }

      return data;
    },
    onSuccess: (data) => {
      toast.success('Normalisation MeCef supprimée avec succès');
      toast.info('La facture reste dans le système comme facture simple');
      if (data.denormalizedAvoirsCount > 0) {
        toast.info(`${data.denormalizedAvoirsCount} avoir(s) également dénormalisé(s)`);
      }
      queryClient.invalidateQueries({ queryKey: ['mecef-historique'] });
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la suppression');
    },
  });

  // Mutation pour supprimer un avoir
  const supprimerAvoirMutation = useMutation({
    mutationFn: async (avoir_id) => {
      const response = await fetchWithCsrf('/api/mecef/supprimer-avoir', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avoir_id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la suppression');
      }

      return data;
    },
    onSuccess: () => {
      toast.success('Normalisation MeCef supprimée avec succès');
      toast.info('L\'avoir reste dans le système comme avoir simple');
      queryClient.invalidateQueries({ queryKey: ['mecef-historique'] });
      queryClient.invalidateQueries({ queryKey: ['avoirs'] });
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la suppression');
    },
  });

  const handleClose = () => {
    setConfirmForce(false);
    onClose();
  };

  const handleConfirm = () => {
    if (type === 'facture') {
      supprimerFactureMutation.mutate({
        facture_id: document.id,
        force: confirmForce,
      });
    } else {
      supprimerAvoirMutation.mutate(document.id);
    }
  };

  const isLoading = supprimerFactureMutation.isPending || supprimerAvoirMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <Trash2 className="h-5 w-5" />
            Supprimer la normalisation MeCef
          </DialogTitle>
          <DialogDescription>
            {type === 'facture'
              ? 'La facture restera dans le système comme facture simple. Seules les données MeCef seront supprimées.'
              : 'L\'avoir restera dans le système comme avoir simple. Seules les données MeCef seront supprimées.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Informations du document */}
          <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-md space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Numéro :</span>
              <span className="font-semibold">{document?.numero}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">NIM :</span>
              <span className="font-mono text-xs">{document?.mecef_nim}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Code MeCef :</span>
              <span className="font-mono text-xs">{document?.mecef_code}</span>
            </div>
          </div>

          {/* Avertissement pour les factures avec avoirs */}
          {type === 'facture' && document?.has_avoir && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Cette facture a un avoir normalisé associé. La suppression de la normalisation
                entraînera également la dénormalisation de l'avoir.
              </AlertDescription>
            </Alert>
          )}

          {/* Checkbox de confirmation pour la suppression forcée */}
          {type === 'facture' && document?.has_avoir && (
            <div className="flex items-start space-x-2">
              <Checkbox
                id="confirm-force"
                checked={confirmForce}
                onCheckedChange={setConfirmForce}
              />
              <Label
                htmlFor="confirm-force"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Je comprends que la normalisation de l'avoir sera également supprimée
              </Label>
            </div>
          )}

          {/* Avertissement général */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {type === 'facture'
                ? 'Cette action supprime uniquement la normalisation MeCef. La facture restera disponible dans vos documents et pourra être renormalisée si nécessaire.'
                : 'Cette action supprime uniquement la normalisation MeCef. L\'avoir restera disponible dans vos documents.'}
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={
              isLoading ||
              (type === 'facture' && document?.has_avoir && !confirmForce)
            }
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Suppression en cours...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer la normalisation
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
