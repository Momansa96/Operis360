import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Plus, Calendar, CreditCard, CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { fetchWithCsrf } from "@/lib/fetch-with-csrf";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

const MODES_PAIEMENT = ["Virement", "Chèque", "Carte bancaire", "Espèces", "Mobile Money"];

export default function PaiementsDepense({ depense, open, onClose, formatMontant }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    montant: '',
    mode_paiement: 'Virement',
    compte_id: '',
    date_paiement: new Date().toISOString().split('T')[0],
    reference: '',
    notes: ''
  });

  // Récupérer les comptes bancaires
  const { data: comptesBancaires = [] } = useQuery({
    queryKey: ['comptes-bancaires', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/comptes-bancaires');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Filtrer les comptes actifs
  const comptesActifs = comptesBancaires.filter(c => c.actif);

  // Vérifier si le mode nécessite la sélection d'un compte bancaire
  const needsBankAccount = ['Virement', 'Chèque', 'Carte bancaire', 'Carte'].includes(formData.mode_paiement);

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

  // Calculs
  const montantPaye = depense?.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
  const resteAPayer = (depense?.montant || 0) - montantPaye;

  // Mutation pour créer un paiement
  const createPaiementMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithCsrf(`/api/depenses/${depense.id}/paiements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création du paiement');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['depenses'] });
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      toast.success('Paiement enregistré avec succès');
      setFormData({
        montant: '',
        mode_paiement: 'Virement',
        compte_id: '',
        date_paiement: new Date().toISOString().split('T')[0],
        reference: '',
        notes: ''
      });
      setShowForm(false);
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      toast.error('Le montant doit être supérieur à 0');
      return;
    }

    if (parseFloat(formData.montant) > resteAPayer) {
      toast.error(`Le montant ne peut pas dépasser le reste à payer (${formatMontant(resteAPayer)})`);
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

    const payload = {
      montant: parseFloat(formData.montant),
      mode_paiement: formData.mode_paiement,
      date_paiement: formData.date_paiement,
      reference: formData.reference || null,
      notes: formData.notes || null,
    };

    // Ajouter compte_id si nécessaire
    if (formData.compte_id) {
      payload.compte_id = formData.compte_id;
    }

    createPaiementMutation.mutate(payload);
  };

  const getStatutBadge = (statut) => {
    const variants = {
      "Payé": { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: CheckCircle2 },
      "Partiellement payé": { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-200", icon: AlertCircle },
      "Non payé": { bg: "bg-slate-100", text: "text-slate-800", border: "border-slate-200", icon: AlertCircle },
      "En retard": { bg: "bg-red-100", text: "text-red-800", border: "border-red-200", icon: AlertCircle },
    };

    const variant = variants[statut] || variants["Non payé"];
    const Icon = variant.icon;

    return (
      <Badge className={`${variant.bg} ${variant.text} ${variant.border}`}>
        <Icon className="w-3 h-3 mr-1" />
        {statut}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-900" />
            Gestion des paiements
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Résumé */}
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Dépense</span>
                  <span className="font-medium">{depense?.designation}</span>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-2 border-t">
                  <div>
                    <p className="text-xs text-slate-600">Montant total</p>
                    <p className="text-lg font-bold text-slate-900">{formatMontant(depense?.montant || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Déjà payé</p>
                    <p className="text-lg font-bold text-emerald-700">{formatMontant(montantPaye)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Reste à payer</p>
                    <p className={`text-lg font-bold ${resteAPayer > 0 ? 'text-orange-700' : 'text-slate-500'}`}>
                      {formatMontant(resteAPayer)}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Statut</span>
                    {getStatutBadge(depense?.statut_paiement || "Non payé")}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des paiements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>Historique des paiements ({depense?.paiements?.length || 0})</span>
                {resteAPayer > 0 && !showForm && (
                  <Button
                    size="sm"
                    onClick={() => setShowForm(true)}
                    className="bg-blue-900 hover:bg-blue-800"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter un paiement
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {depense?.paiements && depense.paiements.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Mode</TableHead>
                      <TableHead>Référence</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {depense.paiements.map((paiement) => (
                      <TableRow key={paiement.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            {format(new Date(paiement.date_paiement), 'dd MMM yyyy', { locale: fr })}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-emerald-700">
                          {formatMontant(paiement.montant)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-slate-400" />
                            {paiement.mode_paiement}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {paiement.reference || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Aucun paiement enregistré</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Formulaire d'ajout */}
          {showForm && resteAPayer > 0 && (
            <Card className="border-emerald-200">
              <CardHeader className="bg-emerald-50">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>Nouveau paiement</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowForm(false)}
                  >
                    Annuler
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Montant à payer *</Label>
                      <Input
                        type="number"
                        min="0.01"
                        max={resteAPayer}
                        step="0.01"
                        value={formData.montant}
                        onChange={(e) => setFormData({ ...formData, montant: e.target.value })}
                        placeholder={`Max: ${formatMontant(resteAPayer)}`}
                        required
                      />
                    </div>
                    <div>
                      <Label>Date de paiement *</Label>
                      <Input
                        type="date"
                        value={formData.date_paiement}
                        onChange={(e) => setFormData({ ...formData, date_paiement: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Mode de paiement *</Label>
                    <Select
                      value={formData.mode_paiement}
                      onValueChange={(value) => setFormData({ ...formData, mode_paiement: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MODES_PAIEMENT.map(mode => (
                          <SelectItem key={mode} value={mode}>{mode}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                          {comptesActifs.length === 0 ? (
                            <div className="p-2 text-sm text-muted-foreground text-center">
                              Aucun compte bancaire actif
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
                        const soldeApres = compteSelectionne ? compteSelectionne.solde_actuel - montantPaiement : 0;
                        const soldeInsuffisant = compteSelectionne && compteSelectionne.solde_actuel < montantPaiement;

                        return (
                          <div className="mt-2">
                            {soldeInsuffisant && montantPaiement > 0 && (
                              <Alert variant="destructive" className="mb-2">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                  Solde insuffisant ! Le solde actuel est de {compteSelectionne.solde_actuel.toLocaleString()} FCFA
                                </AlertDescription>
                              </Alert>
                            )}
                            {!soldeInsuffisant && montantPaiement > 0 && (
                              <p className="text-xs text-muted-foreground">
                                Solde après paiement : {soldeApres.toLocaleString()} FCFA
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
                        Le montant sera déduit automatiquement du compte approprié ({
                          formData.mode_paiement === 'Espèces' ? 'Caisse' : 'Mobile Money'
                        })
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Référence</Label>
                      <Input
                        value={formData.reference}
                        onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                        placeholder="N° chèque, virement..."
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Notes</Label>
                    <Input
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Notes optionnelles..."
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      disabled={createPaiementMutation.isPending}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      disabled={createPaiementMutation.isPending}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      {createPaiementMutation.isPending ? 'Enregistrement...' : 'Enregistrer le paiement'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {resteAPayer === 0 && (
            <div className="text-center py-4 bg-emerald-50 rounded-lg border border-emerald-200">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-emerald-600" />
              <p className="font-semibold text-emerald-900">Dépense entièrement payée !</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
