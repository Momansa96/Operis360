import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { X, TrendingUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';
import { useSession } from "next-auth/react";

export default function CrediterTresorerieDialog({ onClose }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;

  const [formData, setFormData] = useState({
    montant: '',
    date: new Date().toISOString().split('T')[0],
    mode_paiement: 'Virement',
    compte_id: '',
    libelle: '',
    categorie: 'Vente',
    reference: '',
    notes: '',
  });

  const [errorDetails, setErrorDetails] = useState(null);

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

  // Modes de paiement disponibles
  const modesPaiement = [
    'Virement',
    'Chèque',
    'Carte bancaire',
    'Espèces',
    'Mobile Money',
  ];

  // Catégories disponibles
  const categories = [
    'Vente',
    'Prestation',
    'Subvention',
    'Prêt',
    'Apport capital',
    'Remboursement',
    'Autre',
  ];

  // Vérifier si le mode nécessite la sélection d'un compte bancaire
  const needsBankAccount = ['Virement', 'Chèque', 'Carte bancaire'].includes(formData.mode_paiement);

  // Présélectionner le compte principal au chargement ou au changement de mode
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

  const creditMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        montant: parseFloat(data.montant),
        date: data.date,
        mode_paiement: data.mode_paiement,
        libelle: data.libelle,
        categorie: data.categorie,
        reference: data.reference || null,
        notes: data.notes || null,
      };

      // Ajouter compte_id si nécessaire
      if (data.compte_id) {
        payload.compte_id = data.compte_id;
      }

      const response = await fetchWithCsrf('/api/tresorerie/crediter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(JSON.stringify(error));
      }

      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      queryClient.invalidateQueries({ queryKey: ['transactions-bancaires'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['paiements'] });
      toast.success(result.message || 'Crédit de trésorerie enregistré avec succès');
      onClose();
    },
    onError: (error) => {
      try {
        const errorData = JSON.parse(error.message);
        setErrorDetails(errorData);
        toast.error(errorData.error || 'Erreur lors du crédit de trésorerie');
      } catch {
        toast.error(error.message || 'Erreur lors du crédit de trésorerie');
      }
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorDetails(null);

    // Validation du montant
    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      toast.error("Veuillez saisir un montant valide");
      return;
    }

    // Validation du libellé
    if (!formData.libelle || formData.libelle.trim() === '') {
      toast.error("Veuillez saisir un libellé");
      return;
    }

    // Validation du compte bancaire si nécessaire
    if (needsBankAccount && !formData.compte_id) {
      toast.error("Veuillez sélectionner un compte bancaire");
      return;
    }

    creditMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Créditer la trésorerie
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Affichage des erreurs serveur */}
          {errorDetails && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Erreur</AlertTitle>
              <AlertDescription>
                <p className="font-medium">{errorDetails.error}</p>
                {errorDetails.details && (
                  <p className="text-sm mt-1 opacity-90">{errorDetails.details}</p>
                )}
                {errorDetails.details?.toLowerCase().includes('compte bancaire') && (
                  <p className="text-xs mt-2 bg-red-50 p-2 rounded border border-red-200">
                    💡 <strong>Astuce :</strong> Allez dans <strong>Finances → Comptes bancaires</strong> et créez un compte principal.
                  </p>
                )}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Montant *</Label>
                <Input
                  type="number"
                  value={formData.montant}
                  onChange={(e) => setFormData({...formData, montant: e.target.value})}
                  placeholder="0"
                  required
                  step="0.01"
                  min="0.01"
                />
              </div>

              <div>
                <Label>Date *</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div>
              <Label>Mode de paiement *</Label>
              <Select
                value={formData.mode_paiement}
                onValueChange={(value) => setFormData({...formData, mode_paiement: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un mode" />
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
                  const montantCredit = parseFloat(formData.montant) || 0;
                  const soldeApres = compteSelectionne ? compteSelectionne.solde_actuel + montantCredit : 0;

                  return (
                    <div className="mt-2">
                      {montantCredit > 0 && (
                        <p className="text-xs text-green-600">
                          Solde après crédit : {soldeApres.toLocaleString()} FCFA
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

            <div>
              <Label>Libellé *</Label>
              <Input
                value={formData.libelle}
                onChange={(e) => setFormData({...formData, libelle: e.target.value})}
                placeholder="Ex: Encaissement vente, Apport capital..."
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Catégorie *</Label>
                <Select
                  value={formData.categorie}
                  onValueChange={(value) => setFormData({...formData, categorie: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Référence</Label>
                <Input
                  value={formData.reference}
                  onChange={(e) => setFormData({...formData, reference: e.target.value})}
                  placeholder="Numéro de transaction..."
                />
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Informations complémentaires..."
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button 
                type="submit" 
                disabled={creditMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {creditMutation.isPending ? 'Enregistrement...' : 'Créditer la trésorerie'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
