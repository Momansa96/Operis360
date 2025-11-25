import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X, CreditCard } from "lucide-react";
import { toast } from "sonner";

export default function PaiementEmpruntDialog({ emprunt, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    montant: '',
    montant_principal: '',
    montant_interet: '',
    reference: '',
    valide: true,
  });

  // Calculer suggestion de paiement mensuel
  const tauxMensuel = emprunt.taux_interet / 12 / 100;
  const montantMensuel = emprunt.montant_initial * tauxMensuel * Math.pow(1 + tauxMensuel, emprunt.duree_mois) / 
    (Math.pow(1 + tauxMensuel, emprunt.duree_mois) - 1);

  const paiementMutation = useMutation({
    mutationFn: async (data) => {
      const montant = parseFloat(data.montant);
      const montantPrincipal = parseFloat(data.montant_principal) || montant * 0.8;
      const montantInteret = parseFloat(data.montant_interet) || montant * 0.2;

      const nouveauPaiement = {
        date: data.date,
        montant: montant,
        montant_principal: montantPrincipal,
        montant_interet: montantInteret,
        reference: data.reference,
        valide: data.valide,
      };

      // Parser les paiements existants s'ils sont en string JSON
      let paiementsExistants = [];
      if (emprunt.paiements) {
        if (typeof emprunt.paiements === 'string') {
          try {
            paiementsExistants = JSON.parse(emprunt.paiements);
          } catch (e) {
            console.error('Erreur parsing paiements:', e);
            paiementsExistants = [];
          }
        } else if (Array.isArray(emprunt.paiements)) {
          paiementsExistants = emprunt.paiements;
        }
      }

      const nouveauxPaiements = [...paiementsExistants, nouveauPaiement];
      const nouveauMontantRembourse = (emprunt.montant_rembourse || 0) + montant;
      const nouveauMontantRestant = emprunt.montant_initial - nouveauMontantRembourse;

      const nouveauStatut = nouveauMontantRestant <= 0 ? 'Soldé' : emprunt.statut;

      console.log('🔍 Debug paiement:', {
        paiementsExistants,
        nouveauPaiement,
        nouveauxPaiements,
        montantTotal: nouveauMontantRembourse
      });

      return base44.entities.Emprunt.update(emprunt.id, {
        paiements: nouveauxPaiements,
        montant_rembourse: nouveauMontantRembourse,
        montant_restant: nouveauMontantRestant,
        statut: nouveauStatut,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emprunts'] });
      toast.success('Paiement enregistré');
      onClose();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      toast.error("Veuillez saisir un montant valide");
      return;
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

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Montant principal</Label>
                <Input
                  type="number"
                  value={formData.montant_principal}
                  onChange={(e) => setFormData({...formData, montant_principal: e.target.value})}
                  placeholder="Auto"
                  step="0.01"
                />
              </div>

              <div>
                <Label>Montant intérêts</Label>
                <Input
                  type="number"
                  value={formData.montant_interet}
                  onChange={(e) => setFormData({...formData, montant_interet: e.target.value})}
                  placeholder="Auto"
                  step="0.01"
                />
              </div>
            </div>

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