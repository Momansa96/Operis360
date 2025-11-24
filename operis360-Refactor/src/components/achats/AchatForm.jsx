
import React, { useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { addDays, format } from 'date-fns';

const CATEGORIES = [
  "Matières premières",
  "Fournitures",
  "Services",
  "Équipement",
  "Logistique",
  "Marketing",
  "Autre"
];

export default function AchatForm({ achat, fournisseurs, produits, onCancel }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    fournisseur_id: '',
    fournisseur_nom: '',
    numero_facture: '',
    date_achat: format(new Date(), 'yyyy-MM-dd'),
    date_echeance: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    lignes: [],
    categorie: 'Autre',
    notes: '',
    statut_paiement: 'Non payé',
    ...(achat || {})
  });

  const [ligneTemp, setLigneTemp] = useState({
    produit_id: '',
    quantite: 1
  });

  useEffect(() => {
    if (achat) {
      setFormData(achat);
    }
  }, [achat]);

  const handleFournisseurChange = (fournisseurId) => {
    const fournisseur = fournisseurs.find(f => f.id === fournisseurId);
    if (fournisseur) {
      const echeance = addDays(new Date(formData.date_achat), fournisseur.delai_paiement || 30);
      setFormData({
        ...formData,
        fournisseur_id: fournisseurId,
        fournisseur_nom: fournisseur.nom,
        date_echeance: format(echeance, 'yyyy-MM-dd')
      });
    }
  };

  const ajouterLigne = () => {
    const produit = produits.find(p => p.id === ligneTemp.produit_id);
    if (!produit) return;

    const totalHT = (produit.prix_achat || produit.prix_vente_ht) * ligneTemp.quantite;

    const nouvelleLigne = {
      produit_id: produit.id,
      produit_nom: produit.nom,
      quantite: ligneTemp.quantite,
      prix_unitaire_ht: produit.prix_achat || produit.prix_vente_ht,
      tva: produit.tva,
      total_ht: totalHT
    };

    setFormData({
      ...formData,
      lignes: [...formData.lignes, nouvelleLigne]
    });

    setLigneTemp({ produit_id: '', quantite: 1 });
  };

  const supprimerLigne = (index) => {
    setFormData({
      ...formData,
      lignes: formData.lignes.filter((_, i) => i !== index)
    });
  };

  const calculerTotaux = () => {
    const montant_ht = formData.lignes.reduce((sum, l) => sum + l.total_ht, 0);
    const montant_tva = formData.lignes.reduce((sum, l) => sum + (l.total_ht * l.tva / 100), 0);
    const montant_ttc = montant_ht + montant_tva;
    return { montant_ht, montant_tva, montant_ttc };
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const totaux = calculerTotaux();
      const achatData = {
        ...data,
        ...totaux
      };

      return base44.entities.AchatFournisseur.create(achatData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['achats'] });
      onCancel();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const totaux = calculerTotaux();

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-none shadow-xl">
        <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-500 text-white">
          <CardTitle className="flex items-center justify-between">
            <span>Nouvelle facture fournisseur</span>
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
        <CardContent className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Fournisseur *</Label>
              <Select
                value={formData.fournisseur_id}
                onValueChange={handleFournisseurChange}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un fournisseur" />
                </SelectTrigger>
                <SelectContent>
                  {fournisseurs.map(f => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>N° Facture fournisseur *</Label>
              <Input
                value={formData.numero_facture}
                onChange={(e) => setFormData({ ...formData, numero_facture: e.target.value })}
                required
                placeholder="F2025-001"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>Date de la facture *</Label>
              <Input
                type="date"
                value={formData.date_achat}
                onChange={(e) => setFormData({ ...formData, date_achat: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Date d'échéance *</Label>
              <Input
                type="date"
                value={formData.date_echeance}
                onChange={(e) => setFormData({ ...formData, date_echeance: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Catégorie *</Label>
              <Select
                value={formData.categorie}
                onValueChange={(value) => setFormData({ ...formData, categorie: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
            <h3 className="font-semibold mb-3">Ajouter un produit</h3>
            <div className="grid md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <Select
                  value={ligneTemp.produit_id}
                  onValueChange={(value) => setLigneTemp({ ...ligneTemp, produit_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Produit" />
                  </SelectTrigger>
                  <SelectContent>
                    {produits.map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nom} - {(p.prix_achat || p.prix_vente_ht).toLocaleString('fr-FR')} FCFA HT
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={ligneTemp.quantite}
                  onChange={(e) => setLigneTemp({ ...ligneTemp, quantite: parseFloat(e.target.value) || 0 })}
                  placeholder="Quantité"
                />
                <Button
                  type="button"
                  onClick={ajouterLigne}
                  disabled={!ligneTemp.produit_id}
                  className="bg-orange-600"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {formData.lignes.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Produit</TableHead>
                    <TableHead>Qté</TableHead>
                    <TableHead>Prix HT</TableHead>
                    <TableHead>TVA</TableHead>
                    <TableHead>Total HT</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {formData.lignes.map((ligne, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{ligne.produit_nom}</TableCell>
                      <TableCell>{ligne.quantite}</TableCell>
                      <TableCell>{ligne.prix_unitaire_ht.toLocaleString('fr-FR')} FCFA</TableCell>
                      <TableCell>{ligne.tva}%</TableCell>
                      <TableCell className="font-semibold">{ligne.total_ht.toLocaleString('fr-FR')} FCFA</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => supprimerLigne(idx)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="p-4 bg-slate-50 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total HT :</span>
                  <span className="font-semibold">{totaux.montant_ht.toLocaleString('fr-FR')} FCFA</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA :</span>
                  <span className="font-semibold">{totaux.montant_tva.toLocaleString('fr-FR')} FCFA</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total TTC :</span>
                  <span className="text-orange-600">{totaux.montant_ttc.toLocaleString('fr-FR')} FCFA</span>
                </div>
              </div>
            </div>
          )}

          <div>
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3 bg-slate-50">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={createMutation.isPending}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || formData.lignes.length === 0}
            className="bg-orange-600"
          >
            <Save className="w-4 h-4 mr-2" />
            {createMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
