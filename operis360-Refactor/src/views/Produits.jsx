'use client';

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, CheckCircle2, AlertCircle, Barcode, Hash } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchWithCsrf } from "@/lib/fetch-with-csrf";

import ProduitCard from "../components/produits/ProduitCard";
import ProduitForm from "../components/produits/ProduitForm";
import VariantesManager from "../components/produits/VariantesManager";

export default function Produits() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduit, setEditingProduit] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: session } = useSession();
  const user = session?.user;

  const { data: produits, isLoading } = useQuery({
    queryKey: ['produits', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/produits');
      if (!response.ok) throw new Error('Failed to fetch produits');
      return response.json();
    },
    enabled: !!user?.id,
    initialData: [],
  });

  // Récupérer les fournisseurs pour le formulaire produit
  const { data: fournisseurs = [] } = useQuery({
    queryKey: ['fournisseurs', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/fournisseurs');
      if (!response.ok) throw new Error('Failed to fetch fournisseurs');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      console.log("📤 Création du produit avec les données :", data);
      const response = await fetchWithCsrf('/api/produits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create produit');
      }
      return response.json();
    },
    onSuccess: (result) => {
      console.log("✅ Produit créé avec succès :", result);
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      setShowForm(false);
      setEditingProduit(null);
      setSuccessMessage("Produit créé avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la création du produit :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de la création du produit. Vérifiez que tous les champs obligatoires sont remplis.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      console.log("📤 Mise à jour du produit", id, "avec les données :", data);
      const response = await fetchWithCsrf(`/api/produits/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update produit');
      }
      return response.json();
    },
    onSuccess: (result) => {
      console.log("✅ Produit mis à jour avec succès :", result);
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      setShowForm(false);
      setEditingProduit(null);
      setSuccessMessage("Produit mis à jour avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la mise à jour du produit :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de la mise à jour du produit.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const handleSubmit = (data) => {
    console.log("📝 Soumission du formulaire produit :", data);
    
    if (editingProduit) {
      updateMutation.mutate({ id: editingProduit.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (produit) => {
    setEditingProduit(produit);
    setShowForm(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const filteredProduits = produits.filter(p =>
    p.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.categorie?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.categorie_produit?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code_barres?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Produits
            </h1>
            <p className="text-slate-600">
              Gérez votre catalogue ({produits.length} produit{produits.length > 1 ? 's' : ''})
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingProduit(null);
              setShowForm(!showForm);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau produit
          </Button>
        </div>

        {/* Messages de succès et d'erreur */}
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

        {showForm && (
          <ProduitForm
            produit={editingProduit}
            fournisseurs={fournisseurs}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingProduit(null);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            isProcessing={createMutation.isPending || updateMutation.isPending}
          />
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white border-slate-200"
          />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProduits.map((produit) => (
            <ProduitCard
              key={produit.id}
              produit={produit}
              onEdit={handleEdit}
            />
          ))}
        </div>

        {filteredProduits.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-600">Aucun produit trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}