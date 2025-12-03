'use client';

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Package, BarChart3, Warehouse, ArrowLeftRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

import StockList from "../components/stock/StockList";
import MouvementStockForm from "../components/stock/MouvementStockForm";
import StockStats from "../components/stock/StockStats";
import MouvementsRecents from "../components/stock/MouvementsRecents";
import StockDashboard from "../components/stock/StockDashboard";
import EntrepotManager from "../components/stock/EntrepotManager";
import TransfertStockForm from "../components/stock/TransfertStockForm";

export default function Stock() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showTransfertForm, setShowTransfertForm] = useState(false);
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [produitFiltre, setProduitFiltre] = useState("all");
  const [activeTab, setActiveTab] = useState("vue-simple");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: session } = useSession();
  const user = session?.user;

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

  // Récupérer les entrepôts
  const { data: entrepots = [] } = useQuery({
    queryKey: ['entrepots', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/entrepots');
      if (!response.ok) throw new Error('Failed to fetch entrepots');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les transferts
  const { data: transferts = [] } = useQuery({
    queryKey: ['transferts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/transferts-stock');
      if (!response.ok) throw new Error('Failed to fetch transferts');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les stocks par entrepôt
  const stocksEntrepots = useMemo(() => {
    const stocks = [];
    entrepots.forEach(e => {
      if (e.stocks) {
        e.stocks.forEach(s => stocks.push(s));
      }
    });
    return stocks;
  }, [entrepots]);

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

  // Mutations pour les entrepôts
  const createEntrepotMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/entrepots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create entrepot');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entrepots'] });
      setSuccessMessage("Entrepôt créé avec succès !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(""), 5000);
    },
  });

  const updateEntrepotMutation = useMutation({
    mutationFn: async ({ id, ...data }) => {
      const response = await fetch(`/api/entrepots/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update entrepot');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entrepots'] });
      setSuccessMessage("Entrepôt mis à jour !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
  });

  const deleteEntrepotMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/entrepots/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete entrepot');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entrepots'] });
      setSuccessMessage("Entrepôt supprimé !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
  });

  // Mutation pour les transferts
  const createTransfertMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/transferts-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create transfert');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transferts'] });
      queryClient.invalidateQueries({ queryKey: ['entrepots'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      setShowTransfertForm(false);
      setSuccessMessage("Transfert effectué avec succès !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(""), 5000);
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
      totalEntrepots: entrepots.length,
    };
  }, [produits, entrepots]);

  if (loadingProduits || loadingMouvements) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Gestion du Stock
            </h1>
            <p className="text-slate-600">
              Suivi des mouvements, entrepôts et valorisation du stock
            </p>
          </div>
          <div className="flex gap-2">
            {entrepots.length > 1 && activeTab !== "entrepots" && (
              <Button
                onClick={() => setShowTransfertForm(!showTransfertForm)}
                variant="outline"
                className="border-indigo-300 text-indigo-600 hover:bg-indigo-50"
              >
                <ArrowLeftRight className="w-4 h-4 mr-2" />
                Transfert
              </Button>
            )}
            {activeTab !== "entrepots" && (
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nouveau mouvement
              </Button>
            )}
          </div>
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

        <StockStats stats={stockStats} />

        {showForm && (
          <MouvementStockForm
            produits={produits}
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
            isProcessing={createMouvementMutation.isPending}
          />
        )}

        {showTransfertForm && (
          <TransfertStockForm
            produits={produits}
            entrepots={entrepots}
            stocksEntrepots={stocksEntrepots}
            onSubmit={(data) => createTransfertMutation.mutate(data)}
            onCancel={() => setShowTransfertForm(false)}
            isProcessing={createTransfertMutation.isPending}
          />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="vue-simple" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Vue Simple
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Tableau de Bord
            </TabsTrigger>
            <TabsTrigger value="entrepots" className="flex items-center gap-2">
              <Warehouse className="w-4 h-4" />
              Entrepôts
              {entrepots.length > 0 && (
                <span className="ml-1 px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
                  {entrepots.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="transferts" className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4" />
              Transferts
              {transferts.length > 0 && (
                <span className="ml-1 px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                  {transferts.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vue-simple" className="space-y-6 mt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                placeholder="Rechercher un produit (nom, référence, SKU)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white border-slate-200"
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
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="produitFiltre">Produit</Label>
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
                  <div>
                    <Label htmlFor="dateDebut">Date de début</Label>
                    <Input
                      id="dateDebut"
                      type="date"
                      value={dateDebut}
                      onChange={(e) => setDateDebut(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dateFin">Date de fin</Label>
                    <Input
                      id="dateFin"
                      type="date"
                      value={dateFin}
                      onChange={(e) => setDateFin(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                {(dateDebut || dateFin || (produitFiltre && produitFiltre !== 'all')) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDateDebut("");
                      setDateFin("");
                      setProduitFiltre("all");
                    }}
                    className="mt-4"
                    size="sm"
                  >
                    Réinitialiser les filtres
                  </Button>
                )}
              </CardContent>
            </Card>

            <StockDashboard
              produits={produits}
              factures={factures}
              achats={achats}
              dateDebut={dateDebut}
              dateFin={dateFin}
              produitFiltre={produitFiltre === 'all' ? '' : produitFiltre}
            />
          </TabsContent>

          <TabsContent value="entrepots" className="mt-6">
            <EntrepotManager
              entrepots={entrepots}
              onAdd={(data) => createEntrepotMutation.mutate(data)}
              onUpdate={(data) => updateEntrepotMutation.mutate(data)}
              onDelete={(id) => deleteEntrepotMutation.mutate(id)}
              isLoading={createEntrepotMutation.isPending || updateEntrepotMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="transferts" className="mt-6">
            <Card>
              <CardContent className="p-6">
                {transferts.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <ArrowLeftRight className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Aucun transfert effectué</p>
                    <p className="text-sm">Les transferts inter-entrepôts apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {transferts.map((transfert) => (
                      <div key={transfert.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-indigo-100 rounded-lg">
                            <ArrowLeftRight className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-medium">{transfert.produit?.nom}</p>
                            <p className="text-sm text-slate-500">
                              {transfert.entrepot_source?.nom} → {transfert.entrepot_dest?.nom}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{transfert.quantite} unités</p>
                          <p className="text-sm text-slate-500">
                            {new Date(transfert.date_transfert).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
