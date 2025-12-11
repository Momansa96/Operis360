'use client';

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle2, AlertCircle, Tag, Package, Edit2, Trash2, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchWithCsrf } from "@/lib/fetch-with-csrf";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

import CategorieForm from "../components/categories/CategorieForm";

export default function CategoriesProduits() {
  const [showForm, setShowForm] = useState(false);
  const [editingCategorie, setEditingCategorie] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [categorieToDelete, setCategorieToDelete] = useState(null);
  const queryClient = useQueryClient();

  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories-produits', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/categories-produits');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithCsrf('/api/categories-produits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create category');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories-produits'] });
      setShowForm(false);
      setEditingCategorie(null);
      setSuccessMessage("Catégorie créée avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message || "Erreur lors de la création de la catégorie");
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await fetchWithCsrf(`/api/categories-produits/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update category');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories-produits'] });
      setShowForm(false);
      setEditingCategorie(null);
      setSuccessMessage("Catégorie mise à jour avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message || "Erreur lors de la mise à jour de la catégorie");
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetchWithCsrf(`/api/categories-produits/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete category');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories-produits'] });
      setCategorieToDelete(null);
      setSuccessMessage("Catégorie supprimée avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message || "Erreur lors de la suppression de la catégorie");
      setCategorieToDelete(null);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const handleSubmit = (data) => {
    if (editingCategorie) {
      updateMutation.mutate({ id: editingCategorie.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (categorie) => {
    setEditingCategorie(categorie);
    setShowForm(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleDeleteConfirm = () => {
    if (categorieToDelete) {
      deleteMutation.mutate(categorieToDelete.id);
    }
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-blue-500' : 'border-blue-900'
        }`}></div>
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              Catégories de produits
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Gérez vos catégories ({categories.length} catégorie{categories.length > 1 ? 's' : ''})
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingCategorie(null);
              setShowForm(!showForm);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            className="bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle catégorie
          </Button>
        </div>

        {successMessage && (
          <Card className={`transition-colors duration-300 ${
            isDarkMode 
              ? 'border-emerald-700/50 bg-emerald-900/20' 
              : 'border-emerald-200 bg-emerald-50'
          }`}>
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle2 className={`w-5 h-5 flex-shrink-0 transition-colors duration-300 ${
                isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
              }`} />
              <p className={`font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
              }`}>{successMessage}</p>
            </CardContent>
          </Card>
        )}

        {errorMessage && (
          <Card className={`transition-colors duration-300 ${
            isDarkMode 
              ? 'border-red-700/50 bg-red-900/20' 
              : 'border-red-200 bg-red-50'
          }`}>
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className={`w-5 h-5 flex-shrink-0 transition-colors duration-300 ${
                isDarkMode ? 'text-red-400' : 'text-red-600'
              }`} />
              <p className={`font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-red-300' : 'text-red-800'
              }`}>{errorMessage}</p>
            </CardContent>
          </Card>
        )}

        {showForm && (
          <CategorieForm
            categorie={editingCategorie}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingCategorie(null);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            isProcessing={createMutation.isPending || updateMutation.isPending}
          />
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((categorie) => {
            const IconComponent = require('lucide-react')[categorie.icone] || Tag;
            return (
              <Card key={categorie.id} className="border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${categorie.couleur}20` }}
                      >
                        <IconComponent className="w-6 h-6" style={{ color: categorie.couleur }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{categorie.nom}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Package className="w-3 h-3 text-slate-500" />
                          <span className="text-sm text-slate-600">
                            {categorie._count?.produits || 0} produit{(categorie._count?.produits || 0) > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge variant={categorie.actif ? "default" : "secondary"} className="text-xs">
                      {categorie.actif ? "Actif" : "Inactif"}
                    </Badge>
                  </div>

                  {categorie.description && (
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                      {categorie.description}
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-4 border-t border-slate-200">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(categorie)}
                      className="flex-1"
                    >
                      <Edit2 className="w-3 h-3 mr-1" />
                      Modifier
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCategorieToDelete(categorie)}
                      className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Supprimer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Tag className="w-12 h-12 text-blue-900" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Aucune catégorie
            </h2>
            <p className="text-slate-600 mb-6">
              Commencez par créer votre première catégorie de produits
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-900 to-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Créer une catégorie
            </Button>
          </div>
        )}
      </div>

      {/* Dialogue de confirmation de suppression */}
      <AlertDialog open={!!categorieToDelete} onOpenChange={() => setCategorieToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer la catégorie "{categorieToDelete?.nom}" ?
              {categorieToDelete?._count?.produits > 0 && (
                <span className="block mt-2 text-red-600 font-medium">
                  Attention : {categorieToDelete._count.produits} produit(s) utilise(nt) cette catégorie.
                  Vous devez d'abord les réassigner à une autre catégorie.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={categorieToDelete?._count?.produits > 0}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}