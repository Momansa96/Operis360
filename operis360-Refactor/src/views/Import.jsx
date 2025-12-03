'use client';

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Save, Calculator, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import DepensesList from "../components/depenses/DepensesList";

const INITIAL_DEPENSE = {
  date: new Date().toISOString().split('T')[0],
  designation: '',
  quantite: 1,
  prix_unitaire: 0,
  montant: 0,
  fournisseur: '',
  categorie: ''
};

export default function Import() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;
  const [formData, setFormData] = useState(INITIAL_DEPENSE);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [depenseToDelete, setDepenseToDelete] = useState(null);

  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);

  const { data: fournisseurs = [] } = useQuery({
    queryKey: ['fournisseurs', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Fournisseur.filter({ created_by: user.id }, '-created_date');
    },
    enabled: !!user?.id,
  });

  const { data: depenses = [], isLoading } = useQuery({
    queryKey: ['depenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Depense.filter({ created_by: user.id }, '-date');
    },
    enabled: !!user?.id,
  });

  const recalculateABCMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/depenses/recalculate-abc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to recalculate ABC');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['depenses'] });
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      console.log("📤 Création de la dépense avec les données :", data);
      return base44.entities.Depense.create(data);
    },
    onSuccess: async (result) => {
      console.log("✅ Dépense créée avec succès :", result);

      // Recalculer automatiquement les classifications ABC après ajout
      await recalculateABCMutation.mutateAsync();

      setFormData(INITIAL_DEPENSE);
      setSuccessMessage("Dépense enregistrée avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la création de la dépense :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de l'enregistrement de la dépense. Vérifiez que tous les champs obligatoires sont remplis.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Depense.delete(id),
    onSuccess: async () => {
      // Recalculer automatiquement les classifications ABC après suppression
      await recalculateABCMutation.mutateAsync();
    },
  });

  const handleChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    
    if (field === 'quantite' || field === 'prix_unitaire') {
      const quantite = field === 'quantite' ? parseFloat(value) || 0 : parseFloat(newData.quantite) || 0;
      const prixUnitaire = field === 'prix_unitaire' ? parseFloat(value) || 0 : parseFloat(newData.prix_unitaire) || 0;
      newData.montant = quantite * prixUnitaire;
    }
    
    setFormData(newData);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    console.log("📝 Soumission du formulaire de dépense :", formData);
    
    if (!formData.date || !formData.fournisseur || !formData.designation || 
        !formData.quantite || !formData.prix_unitaire || !formData.categorie) {
      setErrorMessage("Tous les champs sont obligatoires !");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    if (formData.quantite <= 0 || formData.prix_unitaire <= 0) {
      setErrorMessage("La quantité et le prix unitaire doivent être supérieurs à 0 !");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    // La classification ABC sera calculée automatiquement côté serveur après l'ajout
    createMutation.mutate(formData);
  };

  const handleDelete = (depense) => {
    setDepenseToDelete(depense);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (depenseToDelete) {
      deleteMutation.mutate(depenseToDelete.id);
      setDeleteDialogOpen(false);
      setDepenseToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setDepenseToDelete(null);
  };

  const stats = {
    total: depenses.reduce((sum, d) => sum + d.montant, 0),
    count: depenses.length
  };

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Enregistrer une dépense
            </h1>
            <p className="text-slate-600">
              Saisissez vos dépenses ({depenses.length} enregistrement{depenses.length > 1 ? 's' : ''})
            </p>
          </div>
          <Button
            onClick={() => router.push(createPageUrl("AchatsDepenses"))}
            variant="outline"
            className="border-blue-900 text-blue-900 hover:bg-blue-50"
          >
            Voir le dashboard
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total des dépenses</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {formatMontant(stats.total)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Nombre de dépenses</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.count}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {successMessage && (
          <Card className="border-emerald-200 bg-emerald-50">
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <p className="text-emerald-800 font-medium">{successMessage}</p>
            </CardContent>
          </Card>
        )}

        {errorMessage && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-800 font-medium">{errorMessage}</p>
            </CardContent>
          </Card>
        )}

        <Card className="border-none shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Nouvelle dépense
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="fournisseur">Fournisseur *</Label>
                  <Select
                    value={formData.fournisseur}
                    onValueChange={(value) => handleChange('fournisseur', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un fournisseur" />
                    </SelectTrigger>
                    <SelectContent>
                      {fournisseurs.map((f) => (
                        <SelectItem key={f.id} value={f.nom}>
                          {f.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fournisseurs.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1">
                      Aucun fournisseur enregistré. <a href={createPageUrl("Fournisseurs")} className="underline">Créer un fournisseur</a>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="designation">Désignation *</Label>
                <Input
                  id="designation"
                  value={formData.designation}
                  onChange={(e) => handleChange('designation', e.target.value)}
                  placeholder="Description de la dépense"
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="quantite">Quantité *</Label>
                  <Input
                    id="quantite"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.quantite}
                    onChange={(e) => handleChange('quantite', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="prix_unitaire">Prix unitaire ({config?.symbole_devise || 'FCFA'}) *</Label>
                  <Input
                    id="prix_unitaire"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.prix_unitaire}
                    onChange={(e) => handleChange('prix_unitaire', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="montant">Montant total ({config?.symbole_devise || 'FCFA'})</Label>
                  <div className="relative">
                    <Input
                      id="montant"
                      type="number"
                      value={formData.montant}
                      readOnly
                      className="bg-slate-50 font-bold text-blue-900"
                    />
                    <Calculator className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Calculé automatiquement
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="categorie">Catégorie *</Label>
                <Select
                  value={formData.categorie}
                  onValueChange={(value) => handleChange('categorie', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fournitures de bureau">Fournitures de bureau</SelectItem>
                    <SelectItem value="Voyage et déplacement">Voyage et déplacement</SelectItem>
                    <SelectItem value="Utilities">Utilities</SelectItem>
                    <SelectItem value="Abonnements logiciels">Abonnements logiciels</SelectItem>
                    <SelectItem value="Matériel informatique">Matériel informatique</SelectItem>
                    <SelectItem value="Services professionnels">Services professionnels</SelectItem>
                    <SelectItem value="Marketing et communication">Marketing et communication</SelectItem>
                    <SelectItem value="Loyer et immobilier">Loyer et immobilier</SelectItem>
                    <SelectItem value="Assurances">Assurances</SelectItem>
                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                    <SelectItem value="Télécommunications">Télécommunications</SelectItem>
                    <SelectItem value="Formation">Formation</SelectItem>
                    <SelectItem value="Livraison et transport">Livraison et transport</SelectItem>
                    <SelectItem value="Repas et réceptions">Repas et réceptions</SelectItem>
                    <SelectItem value="Autres">Autres</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600"
                >
                  {createMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer la dépense
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {depenses.length > 0 && (
          <DepensesList
            depenses={depenses}
            onDelete={handleDelete}
            isDeleting={deleteMutation.isPending}
            config={config}
          />
        )}

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <span>Confirmer la suppression</span>
              </AlertDialogTitle>
              <AlertDialogDescription className="pt-4">
                {depenseToDelete && (
                  <div className="space-y-2">
                    <p className="text-base text-slate-700">
                      Êtes-vous sûr de vouloir supprimer cette dépense ?
                    </p>
                    <div className="bg-slate-50 rounded-lg p-4 mt-4 space-y-1">
                      <p className="text-sm">
                        <span className="font-semibold text-slate-900">Désignation :</span>{' '}
                        <span className="text-slate-700">{depenseToDelete.designation}</span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-slate-900">Fournisseur :</span>{' '}
                        <span className="text-slate-700">{depenseToDelete.fournisseur}</span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-slate-900">Montant :</span>{' '}
                        <span className="text-slate-700 font-bold">
                          {formatMontant(depenseToDelete.montant)}
                        </span>
                      </p>
                    </div>
                    <p className="text-sm text-red-600 font-medium pt-2">
                      Cette action est irréversible.
                    </p>
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={cancelDelete} className="border-slate-300">
                Annuler
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Suppression...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}