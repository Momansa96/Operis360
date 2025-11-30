'use client';

import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { TrendingUp, TrendingDown, Wallet, Calendar, Download, CreditCard, Bell, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import KPICard from "../components/dashboard/KPICard";
import TresorerieChart from "../components/finances/TresorerieChart";
import RecettesDepensesChart from "../components/finances/RecettesDepensesChart";
import FluxTresorerie from "../components/finances/FluxTresorerie";
import ComptesBancaires from "../components/finances/ComptesBancaires";
import AlertesEcheances from "../components/finances/AlertesEcheances";

export default function Tresorerie() {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { data: session } = useSession();
  const user = session?.user;

  // Récupérer les paiements clients
  const { data: paiementsClients = [], isLoading: loadingPaiements } = useQuery({
    queryKey: ['paiements', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/paiements');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les paiements fournisseurs
  const { data: paiementsFournisseurs = [], isLoading: loadingPaiementsFournisseurs } = useQuery({
    queryKey: ['paiements_fournisseurs', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/paiements-fournisseur');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les factures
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

  // Récupérer les achats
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

  // Récupérer les dépenses
  const { data: depenses = [] } = useQuery({
    queryKey: ['depenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/depenses');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les comptes bancaires
  const { data: comptesBancaires = [] } = useQuery({
    queryKey: ['comptes-bancaires', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/comptes-bancaires');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Récupérer les alertes d'échéances
  const { data: alertes = [] } = useQuery({
    queryKey: ['alertes-echeances', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/alertes-echeances');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Mutations pour les comptes bancaires
  const createCompteMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/comptes-bancaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create compte');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      setSuccessMessage("Compte bancaire créé !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(""), 5000);
    },
  });

  const updateCompteMutation = useMutation({
    mutationFn: async ({ id, ...data }) => {
      const response = await fetch(`/api/comptes-bancaires/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update compte');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      setSuccessMessage("Compte bancaire mis à jour !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
  });

  const deleteCompteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/comptes-bancaires/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete compte');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comptes-bancaires'] });
      setSuccessMessage("Compte bancaire supprimé !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
  });

  // Mutations pour les alertes
  const createAlerteMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/alertes-echeances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create alerte');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertes-echeances'] });
      setSuccessMessage("Alerte créée !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
  });

  const updateAlerteMutation = useMutation({
    mutationFn: async ({ id, ...data }) => {
      const response = await fetch(`/api/alertes-echeances/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update alerte');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertes-echeances'] });
    },
  });

  const deleteAlerteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/alertes-echeances/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete alerte');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertes-echeances'] });
    },
  });

  // Calcul des statistiques
  const stats = useMemo(() => {
    const totalRecettes = paiementsClients.reduce((sum, p) => sum + (p.montant || 0), 0);
    const totalDepenses = paiementsFournisseurs.reduce((sum, p) => sum + (p.montant || 0), 0);
    const solde = totalRecettes - totalDepenses;

    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    
    const recettesMois = paiementsClients.filter(p => {
      const date = new Date(p.date_paiement);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, p) => sum + (p.montant || 0), 0);
    
    const depensesMois = paiementsFournisseurs.filter(p => {
      const date = new Date(p.date_paiement);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, p) => sum + (p.montant || 0), 0);

    const aRecevoir = factures.reduce((sum, f) => 
      sum + ((f.montant_total || f.montant_ttc || 0) - (f.montant_paye || 0)), 0
    );
    
    const aPayer = achats.reduce((sum, a) => 
      sum + ((a.montant_total || a.montant_ttc || 0) - (a.montant_paye || 0)), 0
    );

    const soldePrevisionnel = solde + aRecevoir - aPayer;

    // Solde des comptes bancaires
    const soldeComptes = comptesBancaires.reduce((sum, c) => 
      c.actif ? sum + (c.solde_actuel || 0) : sum, 0
    );

    // Alertes actives
    const alertesActives = alertes.filter(a => a.statut === 'Active').length;

    return {
      totalRecettes,
      totalDepenses,
      solde,
      recettesMois,
      depensesMois,
      soldeMois: recettesMois - depensesMois,
      aRecevoir,
      aPayer,
      soldePrevisionnel,
      soldeComptes,
      alertesActives,
    };
  }, [paiementsClients, paiementsFournisseurs, factures, achats, comptesBancaires, alertes]);

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Référence', 'Description', 'Recettes', 'Dépenses'];
    
    const lignesRecettes = paiementsClients.map(p => [
      p.date_paiement,
      'Recette',
      p.numero_facture || '',
      p.client_nom || '',
      p.montant,
      ''
    ]);
    
    const lignesDepenses = paiementsFournisseurs.map(p => [
      p.date_paiement,
      'Dépense',
      p.numero_facture || '',
      p.fournisseur_nom || '',
      '',
      p.montant
    ]);

    const allLignes = [...lignesRecettes, ...lignesDepenses]
      .sort((a, b) => new Date(b[0]) - new Date(a[0]));

    const csvContent = [
      headers.join(','),
      ...allLignes.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `tresorerie_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loadingPaiements || loadingPaiementsFournisseurs) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Trésorerie
            </h1>
            <p className="text-slate-600">
              Suivi de vos flux financiers, comptes et échéances
            </p>
          </div>
          <Button
            onClick={exportToCSV}
            variant="outline"
            className="border-slate-300 hover:bg-slate-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Exporter (CSV)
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

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-white border border-slate-200 mb-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="comptes" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Comptes bancaires
              {comptesBancaires.length > 0 && (
                <span className="ml-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                  {comptesBancaires.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="alertes" className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Alertes
              {stats.alertesActives > 0 && (
                <span className="ml-1 px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-full">
                  {stats.alertesActives}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KPICard
                title="Solde Trésorerie"
                value={formatMontant(stats.solde)}
                icon={Wallet}
                gradient={stats.solde >= 0 ? "from-emerald-600 to-emerald-500" : "from-red-600 to-red-500"}
              />
              <KPICard
                title="Recettes totales"
                value={formatMontant(stats.totalRecettes)}
                icon={TrendingUp}
                gradient="from-blue-900 to-blue-700"
              />
              <KPICard
                title="Dépenses totales"
                value={formatMontant(stats.totalDepenses)}
                icon={TrendingDown}
                gradient="from-orange-600 to-orange-500"
              />
              <KPICard
                title="Solde du mois"
                value={formatMontant(stats.soldeMois)}
                icon={Calendar}
                gradient={stats.soldeMois >= 0 ? "from-purple-600 to-purple-500" : "from-red-600 to-red-500"}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">À recevoir (clients)</p>
                <p className="text-2xl font-bold text-emerald-600">
                  + {formatMontant(stats.aRecevoir)}
                </p>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">À payer (fournisseurs)</p>
                <p className="text-2xl font-bold text-orange-600">
                  - {formatMontant(stats.aPayer)}
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl shadow-lg p-6 text-white">
                <p className="text-sm text-blue-100 mb-2">Solde prévisionnel</p>
                <p className="text-2xl font-bold">
                  {formatMontant(stats.soldePrevisionnel)}
                </p>
              </div>
            </div>

            {/* Résumé des comptes bancaires si disponibles */}
            {comptesBancaires.length > 0 && (
              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Solde des comptes bancaires
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab("comptes")}>
                      Voir tous →
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4">
                    {comptesBancaires.filter(c => c.actif).slice(0, 4).map(compte => (
                      <div 
                        key={compte.id} 
                        className="p-4 rounded-lg border"
                        style={{ borderLeftColor: compte.couleur, borderLeftWidth: '4px' }}
                      >
                        <p className="text-sm text-slate-500">{compte.nom}</p>
                        <p className={`text-xl font-bold ${
                          compte.solde_actuel >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {formatMontant(compte.solde_actuel)}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              <TresorerieChart factures={factures} achats={achats} depenses={depenses} config={config} />
              <RecettesDepensesChart 
                paiementsClients={paiementsClients} 
                paiementsFournisseurs={paiementsFournisseurs}
                config={config}
              />
            </div>

            <FluxTresorerie 
              paiementsClients={paiementsClients}
              paiementsFournisseurs={paiementsFournisseurs}
              config={config}
            />
          </TabsContent>

          <TabsContent value="comptes">
            <ComptesBancaires
              comptes={comptesBancaires}
              onAdd={(data) => createCompteMutation.mutate(data)}
              onUpdate={(data) => updateCompteMutation.mutate(data)}
              onDelete={(id) => deleteCompteMutation.mutate(id)}
              isLoading={createCompteMutation.isPending || updateCompteMutation.isPending}
              formatMontant={formatMontant}
            />
          </TabsContent>

          <TabsContent value="alertes">
            <AlertesEcheances
              alertes={alertes}
              onAdd={(data) => createAlerteMutation.mutate(data)}
              onUpdate={(data) => updateAlerteMutation.mutate(data)}
              onDelete={(id) => deleteAlerteMutation.mutate(id)}
              isLoading={createAlerteMutation.isPending}
              formatMontant={formatMontant}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
