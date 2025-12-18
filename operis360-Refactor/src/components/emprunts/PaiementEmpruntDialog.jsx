import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { X, CreditCard, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';
import { useSession } from "next-auth/react";

export default function PaiementEmpruntDialog({ emprunt, onClose }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    montant: '',
    mode_paiement: 'Virement',
    compte_id: '',
    reference: '',
    valide: true,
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

  // Calculer suggestion de paiement mensuel
  const tauxMensuel = emprunt.taux_interet / 12 / 100;
  const montantMensuel = emprunt.montant_initial * tauxMensuel * Math.pow(1 + tauxMensuel, emprunt.duree_mois) / 
    (Math.pow(1 + tauxMensuel, emprunt.duree_mois) - 1);

  // Modes de paiement disponibles
  const modesPaiement = [
    'Virement',
    'Chèque',
    'Carte bancaire',
    'Espèces',
    'Mobile Money',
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
        // Si pas de compte principal, prendre le premier
        setFormData(prev => ({ ...prev, compte_id: comptesActifs[0].id }));
      }
    }
    // Réinitialiser compte_id si mode ne nécessite pas de sélection
    if (!needsBankAccount && formData.compte_id) {
      setFormData(prev => ({ ...prev, compte_id: '' }));
    }
  }, [formData.mode_paiement, needsBankAccount, comptesActifs.length]);

  const paiementMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        montant: parseFloat(data.montant),
        date: data.date,
        mode_paiement: data.mode_paiement,
        reference: data.reference,
        valide: data.valide,
      };

      // Ajouter compte_id si nécessaire
      if (data.compte_id) {
        payload.compte_id = data.compte_id;
      }

      const response = await fetchWithCsrf(`/api/emprunts/${emprunt.id}/paiements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de l\'enregistrement du paiement');
      }

      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['emprunts'] });
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      toast.success(result.message || 'Paiement enregistré avec succès');
      onClose();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'enregistrement du paiement');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation du montant
    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      toast.error("Veuillez saisir un montant valide");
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

  const handleUseSuggestion = () => {
    setFormData({
      ...formData,
      montant: montantMensuel.toFixed(2),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Enregistrer un paiement
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-900 mb-1">
              <strong>Emprunt:</strong> {emprunt.libelle}
            </p>
            <p className="text-sm text-blue-900">
              <strong>Montant restant:</strong> {((emprunt.montant_restant || emprunt.montant_initial) || 0).toLocaleString()} FCFA
            </p>
            {emprunt.duree_mois && emprunt.taux_interet && (
              <p className="text-xs text-blue-700 mt-2">
                Suggestion paiement mensuel: {montantMensuel.toFixed(0)} FCFA
                <Button
                  type="button"
                  size="sm"
                  variant="link"
                  onClick={handleUseSuggestion}
                  className="ml-2 h-auto p-0 text-xs"
                >
                  Utiliser
                </Button>
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Date du paiement *</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Montant payé *</Label>
              <Input
                type="number"
                value={formData.montant}
                onChange={(e) => setFormData({...formData, montant: e.target.value})}
                placeholder="0"
                required
                step="0.01"
              />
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

            <div>
              <Label>Référence</Label>
              <Input
                value={formData.reference}
                onChange={(e) => setFormData({...formData, reference: e.target.value})}
                placeholder="Numéro de transaction..."
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="valide"
                checked={formData.valide}
                onCheckedChange={(checked) => setFormData({...formData, valide: checked})}
              />
              <Label htmlFor="valide" className="cursor-pointer">
                Paiement validé
              </Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button 
                type="submit" 
                disabled={paiementMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {paiementMutation.isPending ? 'Enregistrement...' : 'Enregistrer le paiement'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}