import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { X, DollarSign, Calendar, CreditCard, FileText, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';
import { useSession } from "next-auth/react";

export default function EnregistrerPaiementDialog({ facture, onClose, onSuccess }) {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;

  const montantRestant = facture.montant_total - (facture.montant_paye || 0);

  const [formData, setFormData] = useState({
    montant: montantRestant,
    date_paiement: new Date().toISOString().split('T')[0],
    mode_paiement: 'Virement',
    compte_id: '',
    reference: '',
    notes: '',
  });

  // Récupérer les comptes bancaires
  const { data: comptesBancaires = [], isLoading: loadingComptes } = useQuery({
    queryKey: ['comptes-bancaires', user?.id],
    queryFn: async () => {
      if (!user?.id) {
        console.log('❌ Pas de user.id disponible');
        return [];
      }
      console.log('🔍 Récupération des comptes bancaires pour user:', user.id);
      const response = await fetch('/api/comptes-bancaires');
      if (!response.ok) {
        console.log('❌ Erreur lors de la récupération des comptes:', response.status);
        return [];
      }
      const comptes = await response.json();
      console.log('📦 Comptes récupérés:', comptes);
      return comptes;
    },
    enabled: !!user?.id,
  });

  // Filtrer les comptes actifs
  const comptesActifs = comptesBancaires.filter(c => c.actif);
  
  // Log pour débogage
  useEffect(() => {
    console.log('💳 Comptes bancaires:', comptesBancaires);
    console.log('✅ Comptes actifs:', comptesActifs);
    console.log('👤 User:', user);
  }, [comptesBancaires, comptesActifs, user]);

  const modesPaiement = [
    'Virement',
    'Chèque',
    'Carte bancaire',
    'Espèces',
    'Mobile Money',
    'Prélèvement',
    'Autre',
  ];

  // Vérifier si le mode nécessite la sélection d'un compte bancaire
  const needsBankAccount = ['Virement', 'Chèque', 'Carte bancaire'].includes(formData.mode_paiement);

  // Présélectionner le compte principal
  useEffect(() => {
    if (needsBankAccount && !formData.compte_id && comptesActifs.length > 0) {
      const comptePrincipal = comptesActifs.find(c => c.est_principal);
      if (comptePrincipal) {
        setFormData(prev => ({ ...prev, compte_id: comptePrincipal.id }));
      } else {
        setFormData(prev => ({ ...prev, compte_id: comptesActifs[0].id }));
      }
    }
    if (!needsBankAccount && formData.compte_id) {
      setFormData(prev => ({ ...prev, compte_id: '' }));
    }
  }, [formData.mode_paiement, needsBankAccount, comptesActifs.length]);

  const paiementMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithCsrf(`/api/factures/${facture.id}/paiements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de l\'enregistrement du paiement');
      }

      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      queryClient.invalidateQueries({ queryKey: ['factures', facture.id] });
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      queryClient.invalidateQueries({ queryKey: ['paiements'] });
      toast.success(result.message || 'Paiement enregistré avec succès');
      if (onSuccess) onSuccess(result);
      onClose();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'enregistrement du paiement');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.montant <= 0) {
      toast.error('Le montant doit être supérieur à 0');
      return;
    }

    if (formData.montant > montantRestant) {
      toast.error(`Le montant ne peut pas dépasser ${formatMontant(montantRestant)}`);
      return;
    }

    // Validation du compte bancaire si nécessaire
    if (needsBankAccount && !formData.compte_id) {
      toast.error("Veuillez sélectionner un compte bancaire");
      return;
    }

    // Vérification du solde si un compte bancaire est sélectionné
    if (formData.compte_id) {
      const compteSelectionne = comptesActifs.find(c => c.id === formData.compte_id);
      if (compteSelectionne) {
        const montantPaiement = parseFloat(formData.montant);
        if (compteSelectionne.solde_actuel < montantPaiement) {
          toast.error(`Solde insuffisant ! Le compte "${compteSelectionne.nom}" a un solde de ${compteSelectionne.solde_actuel.toLocaleString()} FCFA`);
          return;
        }
      }
    }

    paiementMutation.mutate(formData);
  };

  // Boutons montants rapides
  const quickAmounts = [
    { label: '25%', value: Math.round(montantRestant * 0.25) },
    { label: '50%', value: Math.round(montantRestant * 0.5) },
    { label: '75%', value: Math.round(montantRestant * 0.75) },
    { label: 'Tout', value: montantRestant },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-emerald-700">
              <DollarSign className="w-5 h-5" />
              Enregistrer un paiement
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto">
          {/* Récapitulatif facture */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Facture</p>
                <p className="font-semibold text-lg">{facture.numero}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm border-t pt-3">
              <div>
                <p className="text-slate-600">Montant total</p>
                <p className="font-bold text-slate-900">
                  {formatMontant(facture.montant_total)}
                </p>
              </div>
              <div>
                <p className="text-slate-600">Déjà payé</p>
                <p className="font-semibold text-blue-700">
                  {formatMontant(facture.montant_paye || 0)}
                </p>
              </div>
              <div>
                <p className="text-slate-600">Reste à payer</p>
                <p className="font-bold text-emerald-700 text-lg">
                  {formatMontant(montantRestant)}
                </p>
              </div>
            </div>

            {/* Barre de progression */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Progression du paiement</span>
                <span>{Math.round(((facture.montant_paye || 0) / facture.montant_total) * 100)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all"
                  style={{
                    width: `${((facture.montant_paye || 0) / facture.montant_total) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4" />
                Montant du paiement *
              </Label>
              <Input
                type="number"
                value={formData.montant}
                onChange={(e) => setFormData({ ...formData, montant: parseFloat(e.target.value) || 0 })}
                required
                min="0"
                max={montantRestant}
                step="0.01"
                className="text-lg font-semibold"
              />

              {/* Boutons montants rapides */}
              <div className="flex flex-wrap gap-2 mt-3">
                {quickAmounts.map((item) => (
                  <Button
                    key={item.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData({ ...formData, montant: item.value })}
                  >
                    {item.label} ({formatMontant(item.value)})
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4" />
                  Date du paiement *
                </Label>
                <Input
                  type="date"
                  value={formData.date_paiement}
                  onChange={(e) => setFormData({ ...formData, date_paiement: e.target.value })}
                  required
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-4 h-4" />
                  Mode de paiement *
                </Label>
                <Select
                  value={formData.mode_paiement}
                  onValueChange={(value) => setFormData({ ...formData, mode_paiement: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {modesPaiement.map((mode) => (
                      <SelectItem key={mode} value={mode}>
                        {mode}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Sélection du compte bancaire (si Virement/Chèque/Carte) */}
            {needsBankAccount && (
              <div>
                <Label>Compte bancaire *</Label>
                <Select
                  value={formData.compte_id}
                  onValueChange={(value) => setFormData({...formData, compte_id: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un compte" />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingComptes ? (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        Chargement des comptes...
                      </div>
                    ) : comptesActifs.length === 0 ? (
                      <div className="p-3">
                        <p className="text-sm text-red-600 font-medium mb-2">Aucun compte bancaire actif</p>
                        <p className="text-xs text-muted-foreground">
                          Total de comptes : {comptesBancaires.length}<br/>
                          Comptes actifs : {comptesActifs.length}<br/>
                          User ID : {user?.id || 'Non défini'}
                        </p>
                      </div>
                    ) : (
                      comptesActifs.map((compte) => (
                        <SelectItem key={compte.id} value={compte.id}>
                          <div className="flex justify-between items-center w-full">
                            <span className="font-medium">{compte.nom}</span>
                            <span className={`text-xs ml-4 ${
                              compte.solde_actuel >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {compte.solde_actuel.toLocaleString()} FCFA
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {formData.compte_id && (() => {
                  const compteSelectionne = comptesActifs.find(c => c.id === formData.compte_id);
                  const montantPaiement = parseFloat(formData.montant) || 0;
                  const soldeApres = compteSelectionne ? compteSelectionne.solde_actuel + montantPaiement : 0;
                  const soldeInsuffisant = compteSelectionne && compteSelectionne.solde_actuel < 0 && soldeApres < 0;

                  return (
                    <div className="mt-2">
                      {montantPaiement > 0 && (
                        <p className={`text-xs ${soldeInsuffisant ? 'text-red-600' : 'text-muted-foreground'}`}>
                          Solde après encaissement : {soldeApres.toLocaleString()} FCFA
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {!needsBankAccount && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Le montant sera crédité automatiquement au compte approprié ({
                    formData.mode_paiement === 'Espèces' ? 'Caisse' : 'Mobile Money'
                  })
                </AlertDescription>
              </Alert>
            )}

            {/* Aperçu simplifié */}
            {formData.montant > 0 && formData.montant >= montantRestant && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
                <p className="text-emerald-700 font-medium flex items-center justify-center gap-2">
                  ✅ La facture sera marquée comme "Payée"
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={paiementMutation.isPending}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={paiementMutation.isPending}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500"
              >
                {paiementMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <DollarSign className="w-4 h-4 mr-2" />
                    Enregistrer le paiement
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
