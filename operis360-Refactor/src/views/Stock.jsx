'use client';

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Package, BarChart3, CheckCircle2, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

import StockList from "../components/stock/StockList";
import MouvementStockForm from "../components/stock/MouvementStockForm";
import StockStats from "../components/stock/StockStats";
import MouvementsRecents from "../components/stock/MouvementsRecents";
import StockDashboard from "../components/stock/StockDashboard";

export default function Stock() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [produitFiltre, setProduitFiltre] = useState("all");
  const [activeTab, setActiveTab] = useState("vue-simple");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  // Récupérer les produits
  const { data: produits = [], isLoading: loadingProduits } = useQuery({
    queryKey: ['produits', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/produits');
      if (!response.ok) throw new Error('Failed to fetch produits');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les mouvements de stock
  const { data: mouvements = [], isLoading: loadingMouvements } = useQuery({
    queryKey: ['mouvements', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/mouvements-stock');
      if (!response.ok) throw new Error('Failed to fetch mouvements');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: factures = [] } = useQuery({
    queryKey: ['factures', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/factures');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: achats = [] } = useQuery({
    queryKey: ['achats', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/achats-fournisseur');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Mutation pour créer un mouvement de stock
  const createMouvementMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/mouvements-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création du mouvement');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      setShowForm(false);
      setSuccessMessage("✅ Mouvement de stock enregistré avec succès !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const handleSubmit = (data) => {
    createMouvementMutation.mutate(data);
  };

  const filteredProduits = useMemo(() => {
    return produits.filter(p =>
      p.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [produits, searchTerm]);

  const stockStats = useMemo(() => {
    const valeurStock = produits.reduce((sum, p) =>
      sum + ((p.stock || 0) * (p.prix_achat || p.prix_vente_ht || 0)), 0
    );

    const produitsAlerte = produits.filter(p => (p.stock || 0) <= (p.stock_minimum || 0)).length;
    const produitsEnStock = produits.filter(p => (p.stock || 0) > 0).length;
    const produitsRupture = produits.filter(p => (p.stock || 0) === 0).length;

    return {
      valeurStock,
      produitsAlerte,
      produitsEnStock,
      produitsRupture,
      totalProduits: produits.length,
    };
  }, [produits]);

  if (loadingProduits || loadingMouvements) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-purple-500' : 'border-purple-600'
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
              Gestion du Stock
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Suivi des mouvements et valorisation du stock
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nouveau mouvement
            </Button>
          </div>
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

        <StockStats stats={stockStats} />

        {showForm && (
          <MouvementStockForm
            produits={produits}
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
            isProcessing={createMouvementMutation.isPending}
          />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className={`border transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-slate-900/50 border-slate-700' 
              : 'bg-white border-slate-200'
          }`}>
            <TabsTrigger value="vue-simple" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Vue Simple
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Tableau de Bord
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vue-simple" className="space-y-6 mt-6">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-300 ${
                isDarkMode ? 'text-slate-500' : 'text-slate-400'
              }`} />
              <Input
                placeholder="Rechercher un produit (nom, référence, SKU)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`pl-10 border transition-colors duration-300 ${
                  isDarkMode 
                    ? 'bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500' 
                    : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <StockList produits={filteredProduits} />
              </div>
              <div>
                <MouvementsRecents mouvements={mouvements} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6 mt-6">
            <Card className={`shadow-lg transition-colors duration-300 ${
              isDarkMode 
                ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
                : 'border-none'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <Label htmlFor="produitFiltre" className={`transition-colors duration-300 ${
                      isDarkMode ? 'text-slate-300' : ''
                    }`}>Filtrer par produit</Label>
                    <Select value={produitFiltre} onValueChange={setProduitFiltre}>
                      <SelectTrigger id="produitFiltre" className="mt-1">
                        <SelectValue placeholder="Tous les produits" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous les produits</SelectItem>
                        {produits.map((produit) => (
                          <SelectItem key={produit.id} value={produit.id}>
                            {produit.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {produitFiltre && produitFiltre !== 'all' && (
                    <Button
                      variant="outline"
                      onClick={() => setProduitFiltre("all")}
                      size="sm"
                    >
                      Réinitialiser
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <StockDashboard
              produits={produits}
              factures={factures}
              achats={achats}
              produitFiltre={produitFiltre === 'all' ? '' : produitFiltre}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
