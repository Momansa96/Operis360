'use client';

import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Package, BarChart3 } from "lucide-react";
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
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [produitFiltre, setProduitFiltre] = useState("");
  const queryClient = useQueryClient();

  const { data: produits, isLoading: loadingProduits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list('-created_date'),
    initialData: [],
  });

  const { data: mouvements, isLoading: loadingMouvements } = useQuery({
    queryKey: ['mouvements'],
    queryFn: () => base44.entities.MouvementStock.list('-date_mouvement', 100),
    initialData: [],
  });

  const { data: factures } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list(),
    initialData: [],
  });

  const { data: achats } = useQuery({
    queryKey: ['achats'],
    queryFn: () => base44.entities.AchatFournisseur.list(),
    initialData: [],
  });

  const createMouvementMutation = useMutation({
    mutationFn: async (data) => {
      console.log("📦 Création du mouvement de stock:", data);
      
      // Créer le mouvement
      const mouvement = await base44.entities.MouvementStock.create(data);
      
      // Mettre à jour le stock du produit
      const produit = produits.find(p => p.id === data.produit_id);
      if (produit) {
        // Stock actuel = stock actuel + quantité mouvement
        // quantité est positive pour Entrée, négative pour Sortie
        const nouveauStock = (produit.stock || 0) + data.quantite;
        
        console.log(`📊 Mise à jour stock: ${produit.nom}`);
        console.log(`   Stock avant: ${produit.stock || 0}`);
        console.log(`   Mouvement: ${data.quantite > 0 ? '+' : ''}${data.quantite}`);
        console.log(`   Stock après: ${nouveauStock}`);
        
        await base44.entities.Produit.update(produit.id, {
          stock: nouveauStock
        });
      }
      
      return mouvement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      setShowForm(false);
    },
  });

  const handleSubmit = (data) => {
    createMouvementMutation.mutate(data);
  };

  const filteredProduits = useMemo(() => {
    return produits.filter(p =>
      p.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.reference?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [produits, searchTerm]);

  const stockStats = useMemo(() => {
    const valeurStock = produits.reduce((sum, p) => 
      sum + ((p.stock || 0) * (p.prix_achat || p.prix_vente_ht)), 0
    );
    
    const produitsAlerte = produits.filter(p => (p.stock || 0) <= p.stock_minimum).length;
    const produitsEnStock = produits.filter(p => (p.stock || 0) > 0).length;
    const produitsRupture = produits.filter(p => (p.stock || 0) === 0).length;

    return {
      valeurStock,
      produitsAlerte,
      produitsEnStock,
      produitsRupture,
      totalProduits: produits.length
    };
  }, [produits]);

  if (loadingProduits || loadingMouvements) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (produits.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Package className="w-12 h-12 text-purple-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Gestion du Stock
          </h2>
          <p className="text-slate-600 mb-8 text-lg">
            Créez des produits pour commencer à gérer votre stock.
          </p>
        </div>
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
              Suivi des mouvements et valorisation du stock
            </p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau mouvement
          </Button>
        </div>

        <StockStats stats={stockStats} />

        {showForm && (
          <MouvementStockForm
            produits={produits}
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
            isProcessing={createMouvementMutation.isPending}
          />
        )}

        <Tabs defaultValue="vue-simple" className="w-full">
          <TabsList className="bg-white border border-slate-200">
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
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                placeholder="Rechercher un produit..."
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
                {(dateDebut || dateFin || produitFiltre) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDateDebut("");
                      setDateFin("");
                      setProduitFiltre("");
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
              produitFiltre={produitFiltre}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}