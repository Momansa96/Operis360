import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X, Save } from 'lucide-react';
import { format } from 'date-fns';

const MODES_PAIEMENT = [
  "Virement",
  "Carte bancaire",
  "Chèque",
  "Espèces",
  "MTN Mobile Money",
  "Moov Mobile Money"
];

// Fonction pour formater les montants
const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function PaiementForm({ factures, onSubmit, onCancel, isProcessing }) {
  const [formData, setFormData] = useState({
    facture_id: '',
    date_paiement: format(new Date(), 'yyyy-MM-dd'),
    montant: 0,
    mode_paiement: 'Virement',
    reference: '',
    notes: ''
  });

  const selectedFacture = factures.find(f => f.id === formData.facture_id);

  const handleFactureChange = (factureId) => {
    const facture = factures.find(f => f.id === factureId);
    if (facture) {
      const montantRestant = facture.montant_ttc - (facture.montant_paye || 0);
      setFormData({
        ...formData,
        facture_id: factureId,
        montant: montantRestant,
        numero_facture: facture.numero_facture,
        client_nom: facture.client_nom
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("📤 Soumission du paiement avec les données:", formData);
    onSubmit(formData);
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>Enregistrer un paiement</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label>Facture à payer *</Label>
            <Select
              value={formData.facture_id}
              onValueChange={handleFactureChange}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une facture" />
              </SelectTrigger>
              <SelectContent>
                {factures.map(f => {
                  const restant = f.montant_ttc - (f.montant_paye || 0);
                  return (
                    <SelectItem key={f.id} value={f.id}>
                      {f.numero_facture} - {f.client_nom} - Restant: {formatMontant(restant)}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {selectedFacture && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-blue-700">Montant total :</span>
                  <p className="font-semibold text-blue-900">{formatMontant(selectedFacture.montant_ttc)}</p>
                </div>
                <div>
                  <span className="text-blue-700">Déjà payé :</span>
                  <p className="font-semibold text-blue-900">{formatMontant(selectedFacture.montant_paye || 0)}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-blue-700">Montant restant :</span>
                  <p className="font-bold text-lg text-blue-900">
                    {formatMontant(selectedFacture.montant_ttc - (selectedFacture.montant_paye || 0))}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Date du paiement *</Label>
              <Input
                type="date"
                value={formData.date_paiement}
                onChange={(e) => setFormData({ ...formData, date_paiement: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Montant (XOF) *</Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                max={selectedFacture ? selectedFacture.montant_ttc - (selectedFacture.montant_paye || 0) : undefined}
                value={formData.montant}
                onChange={(e) => setFormData({ ...formData, montant: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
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
            <div>
              <Label>Référence (optionnel)</Label>
              <Input
                value={formData.reference}
                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                placeholder="N° chèque, transaction..."
              />
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="Informations complémentaires..."
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3 bg-slate-50">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={isProcessing || !formData.facture_id}
            className="bg-gradient-to-r from-emerald-600 to-emerald-500"
          >
            <Save className="w-4 h-4 mr-2" />
            {isProcessing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}