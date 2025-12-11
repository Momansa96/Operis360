'use client';

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, CheckCircle2, AlertCircle, Users, TrendingDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

import FournisseurCard from "../components/fournisseurs/FournisseurCard";
import FournisseurForm from "../components/fournisseurs/FournisseurForm";
import HistoriqueAchats from "../components/fournisseurs/HistoriqueAchats";

export default function Fournisseurs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [activeTab, setActiveTab] = useState("fournisseurs");
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  // Récupérer les fournisseurs
  const { data: fournisseurs = [], isLoading } = useQuery({
    queryKey: ['fournisseurs', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/fournisseurs');
      if (!response.ok) throw new Error('Failed to fetch fournisseurs');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les produits
  const { data: produits = [] } = useQuery({
    queryKey: ['produits', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/produits');
      if (!response.ok) throw new Error('Failed to fetch produits');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      console.log("📤 Création du fournisseur avec les données :", data);
      const response = await fetch('/api/fournisseurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create fournisseur');
      }
      return response.json();
    },
    onSuccess: (result) => {
      console.log("✅ Fournisseur créé avec succès :", result);
      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
      setShowForm(false);
      setEditingFournisseur(null);
      setSuccessMessage("Fournisseur créé avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la création du fournisseur :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de la création du fournisseur. Vérifiez que tous les champs obligatoires sont remplis.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      console.log("📤 Mise à jour du fournisseur", id, "avec les données :", data);
      const response = await fetch(`/api/fournisseurs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update fournisseur');
      }
      return response.json();
    },
    onSuccess: (result) => {
      console.log("✅ Fournisseur mis à jour avec succès :", result);
      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
      setShowForm(false);
      setEditingFournisseur(null);
      setSuccessMessage("Fournisseur mis à jour avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la mise à jour du fournisseur :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de la mise à jour du fournisseur.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const handleSubmit = (data) => {
    console.log("📝 Soumission du formulaire fournisseur :", data);
    
    // Validation côté client - uniquement les champs obligatoires
    if (!data.nom || !data.telephone || !data.ville || !data.pays) {
      setErrorMessage("Le nom, le téléphone, la ville et le pays sont obligatoires !");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    if (editingFournisseur) {
      updateMutation.mutate({ id: editingFournisseur.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (fournisseur) => {
    setEditingFournisseur(fournisseur);
    setShowForm(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const filteredFournisseurs = fournisseurs.filter(f =>
    f.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.ville?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.telephone?.includes(searchTerm)
  );

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-orange-500' : 'border-orange-600'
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
              Fournisseurs
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Gérez vos fournisseurs ({fournisseurs.length} fournisseur{fournisseurs.length > 1 ? 's' : ''})
            </p>
          </div>
          {activeTab === "fournisseurs" && (
            <Button
              onClick={() => {
                setEditingFournisseur(null);
                setShowForm(!showForm);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nouveau fournisseur
            </Button>
          )}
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

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-1 mb-6">
            <TabsTrigger value="fournisseurs" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Fournisseurs
            </TabsTrigger>
            {/* TODO: Réactiver après discussion client
            <TabsTrigger value="historique" className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Historique d'achats
            </TabsTrigger>
            */}
          </TabsList>

          <TabsContent value="fournisseurs" className="space-y-6">
            {showForm && (
              <FournisseurForm
                fournisseur={editingFournisseur}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingFournisseur(null);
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
                placeholder="Rechercher un fournisseur..."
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
              {filteredFournisseurs.map((fournisseur) => (
                <FournisseurCard
                  key={fournisseur.id}
                  fournisseur={fournisseur}
                  onEdit={handleEdit}
                />
              ))}
            </div>

            {filteredFournisseurs.length === 0 && (
              <div className="text-center py-20">
                <p className={`transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-600'
                }`}>Aucun fournisseur trouvé</p>
              </div>
            )}
          </TabsContent>

          {/* TODO: Réactiver après discussion client
          <TabsContent value="historique">
            <HistoriqueAchats
              fournisseurs={fournisseurs}
              produits={produits}
            />
          </TabsContent>
          */}
        </Tabs>
      </div>
    </div>
  );
}