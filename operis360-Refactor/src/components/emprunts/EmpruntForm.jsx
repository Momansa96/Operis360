import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";
import { toast } from "sonner";

export default function EmpruntForm({ emprunt, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    libelle: emprunt?.libelle || '',
    preteur: emprunt?.preteur || '',
    montant_initial: emprunt?.montant_initial || '',
    taux_interet: emprunt?.taux_interet || '',
    duree_mois: emprunt?.duree_mois || '',
    date_debut: emprunt?.date_debut ? new Date(emprunt.date_debut).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const montantInitial = parseFloat(data.montant_initial);
      const saveData = {
        libelle: data.libelle,
        preteur: data.preteur || null,
        montant_initial: montantInitial,
        montant_restant: montantInitial,
        taux_interet: data.taux_interet ? parseFloat(data.taux_interet) : null,
        duree_mois: data.duree_mois ? parseInt(data.duree_mois) : null,
        date_debut: data.date_debut,
      };

      if (emprunt?.id) {
        return base44.entities.Emprunt.update(emprunt.id, saveData);
      }
      return base44.entities.Emprunt.create(saveData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emprunts'] });
      toast.success(emprunt ? 'Emprunt modifié' : 'Emprunt créé');
      onClose();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <Card className="w-full max-w-2xl my-8">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>{emprunt ? 'Modifier' : 'Nouvel'} emprunt</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4">
              <div>
                <Label>Libellé / Description *</Label>
                <Input
                  value={formData.libelle}
                  onChange={(e) => setFormData({...formData, libelle: e.target.value})}
                  placeholder="Prêt bancaire - Équipement"
                  required
                />
              </div>

              <div>
                <Label>Prêteur (Banque/Organisme)</Label>
                <Input
                  value={formData.preteur}
                  onChange={(e) => setFormData({...formData, preteur: e.target.value})}
                  placeholder="Ex: BNI, BOA, Crédit Agricole..."
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">

              <div>
                <Label>Montant initial *</Label>
                <Input
                  type="number"
                  value={formData.montant_initial}
                  onChange={(e) => setFormData({...formData, montant_initial: e.target.value})}
                  placeholder="0"
                  required
                  step="0.01"
                />
              </div>

              <div>
                <Label>Taux d'intérêt annuel (%) *</Label>
                <Input
                  type="number"
                  value={formData.taux_interet}
                  onChange={(e) => setFormData({...formData, taux_interet: e.target.value})}
                  placeholder="5.5"
                  required
                  step="0.01"
                />
              </div>

              <div>
                <Label>Durée (mois)</Label>
                <Input
                  type="number"
                  value={formData.duree_mois}
                  onChange={(e) => setFormData({...formData, duree_mois: e.target.value})}
                  placeholder="12"
                />
              </div>

              <div>
                <Label>Date de début *</Label>
                <Input
                  type="date"
                  value={formData.date_debut}
                  onChange={(e) => setFormData({...formData, date_debut: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}