'use client';

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchWithCsrf } from "@/lib/fetch-with-csrf";

import ProduitCard from "../components/produits/ProduitCard";
import ProduitForm from "../components/produits/ProduitForm";

export default function Produits() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduit, setEditingProduit] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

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

  // Récupérer les groupes de taxe pour le formulaire produit
  const { data: groupesTaxe = [] } = useQuery({
    queryKey: ['groupes-taxe'],
    queryFn: async () => {
      const response = await fetch('/api/groupes-taxe');
      if (!response.ok) throw new Error('Failed to fetch groupes taxe');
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
    p.categorie_produit?.nom?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-emerald-500' : 'border-emerald-600'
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
              Produits
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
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
          <ProduitForm
            produit={editingProduit}
            fournisseurs={fournisseurs}
            groupesTaxe={groupesTaxe}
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
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-500' : 'text-slate-400'
          }`} />
          <Input
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 border transition-colors duration-300 ${
              isDarkMode 
                ? 'bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500' 
                : 'bg-white border-slate-200'
            }`}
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
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>Aucun produit trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}