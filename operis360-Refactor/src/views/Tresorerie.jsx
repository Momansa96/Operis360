'use client';

import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { TrendingUp, TrendingDown, Wallet, Calendar, Download, CreditCard, Bell, CheckCircle2, AlertCircle, Building2, Smartphone, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";
import { calculerSoldeNetParCategorie } from "../utils/paymentCategories";

import KPICard from "../components/dashboard/KPICard";
import TresorerieChart from "../components/finances/TresorerieChart";
import RecettesDepensesChart from "../components/finances/RecettesDepensesChart";
import FluxTresorerie from "../components/finances/FluxTresorerie";
import ComptesBancaires from "../components/finances/ComptesBancaires";
import AlertesEcheances from "../components/finances/AlertesEcheances";
import CrediterTresorerieDialog from "../components/finances/CrediterTresorerieDialog";

export default function Tresorerie() {
  const { isDarkMode } = useTheme();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showCrediterDialog, setShowCrediterDialog] = useState(false);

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

  // Récupérer les emprunts
  const { data: emprunts = [] } = useQuery({
    queryKey: ['emprunts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/emprunts');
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

  // Récupérer les transactions bancaires
  const { data: transactionsBancaires = [] } = useQuery({
    queryKey: ['transactions-bancaires', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/transactions-bancaires');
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
    // Calculer entrées (recettes) et sorties (dépenses)
    const totalPaiementsClients = paiementsClients.reduce((sum, p) => sum + (p.montant || 0), 0);
    
    // Ajouter les emprunts aux entrées (montant initial uniquement)
    const totalEmprunts = emprunts.reduce((sum, e) => sum + (e.montant_initial || 0), 0);
    
    const totalEntrees = totalPaiementsClients + totalEmprunts;
    
    // Log pour vérification
    console.log('💰 Calcul Entrées Totales:', {
      paiementsClients: totalPaiementsClients,
      emprunts: totalEmprunts,
      total: totalEntrees
    });

    // Paiements fournisseurs + paiements dépenses
    const paiementsDepensesSimples = depenses.flatMap(d => d.paiements || []);
    
    // Extraire tous les remboursements d'emprunts
    const remboursementsEmprunts = emprunts.flatMap(emprunt => {
      let paiements = [];
      if (emprunt.paiements) {
        if (typeof emprunt.paiements === 'string') {
          try {
            paiements = JSON.parse(emprunt.paiements);
          } catch (e) {
            console.error('Erreur parsing paiements emprunt:', e);
            paiements = [];
          }
        } else if (Array.isArray(emprunt.paiements)) {
          paiements = emprunt.paiements;
        }
      }
      return paiements.filter(p => p.montant && p.montant > 0);
    });
    
    const toutesLesSorties = [...paiementsFournisseurs, ...paiementsDepensesSimples, ...remboursementsEmprunts];
    const totalSorties = toutesLesSorties.reduce((sum, p) => sum + (p.montant || 0), 0);

    // Préparer toutes les entrées incluant les transactions bancaires de type Crédit
    const transactionsCredits = transactionsBancaires
      .filter(t => t.type === 'Crédit')
      .map(t => {
        // Extraire le mode de paiement depuis les notes si présent (format: "Mode: XXX | notes...")
        let modePaiement = 'Virement';
        if (t.notes && t.notes.startsWith('Mode: ')) {
          const match = t.notes.match(/^Mode: ([^|]+)/);
          if (match) {
            modePaiement = match[1].trim();
          }
        }
        return { ...t, mode_paiement: modePaiement };
      });
    
    const toutesLesEntrees = [...paiementsClients, ...transactionsCredits];

    // Préparer toutes les sorties incluant les transactions bancaires de type Débit
    const transactionsDebits = transactionsBancaires
      .filter(t => t.type === 'Débit')
      .map(t => {
        // Extraire le mode de paiement depuis les notes si présent
        let modePaiement = 'Virement';
        if (t.notes && t.notes.startsWith('Mode: ')) {
          const match = t.notes.match(/^Mode: ([^|]+)/);
          if (match) {
            modePaiement = match[1].trim();
          }
        }
        return { ...t, mode_paiement: modePaiement };
      });
    
    const toutesLesSortiesAvecTransactions = [...toutesLesSorties, ...transactionsDebits];

    // Solde net de trésorerie par catégorie (incluant les transactions bancaires)
    const soldesCategories = calculerSoldeNetParCategorie(toutesLesEntrees, toutesLesSortiesAvecTransactions);

    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();

    const paiementsClientsMois = paiementsClients.filter(p => {
      const date = new Date(p.date_paiement);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, p) => sum + (p.montant || 0), 0);

    const empruntsMois = emprunts.filter(e => {
      const date = new Date(e.date_debut);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, e) => sum + (e.montant_initial || 0), 0);

    const entreesMois = paiementsClientsMois + empruntsMois;

    const sortiesMois = toutesLesSorties.filter(p => {
      const date = new Date(p.date_paiement || p.date);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, p) => sum + (p.montant || 0), 0);

    // À recevoir = Factures non entièrement payées
    const aRecevoir = factures.reduce((sum, f) =>
      sum + ((f.montant_total || f.montant_ttc || 0) - (f.montant_paye || 0)), 0
    );

    // À payer = Achats non payés + Dépenses non payées
    const aPayerAchats = achats.reduce((sum, a) => {
      const montantPaye = (a.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
      return sum + ((a.montant_total || 0) - montantPaye);
    }, 0);

    const aPayerDepenses = depenses.reduce((sum, d) => {
      const montantPaye = (d.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
      return sum + ((d.montant || 0) - montantPaye);
    }, 0);

    const aPayer = aPayerAchats + aPayerDepenses;

    // Solde initial de tous les comptes bancaires actifs
    const soldeInitialComptes = comptesBancaires.reduce((sum, c) =>
      c.actif ? sum + (c.solde_initial || 0) : sum, 0
    );

    // Solde trésorerie = Solde initial + Entrées - Sorties
    const soldeTresorerie = soldeInitialComptes + totalEntrees - totalSorties;

    // Solde prévisionnel = Solde actuel + À recevoir - À payer
    const soldePrevisionnel = soldeTresorerie + aRecevoir - aPayer;

    // Solde des comptes bancaires
    const soldeComptes = comptesBancaires.reduce((sum, c) =>
      c.actif ? sum + (c.solde_actuel || 0) : sum, 0
    );

    // Alertes actives
    const alertesActives = alertes.filter(a => a.statut === 'Active').length;

    return {
      // Anciennes métriques (conservées pour compatibilité)
      totalRecettes: totalEntrees,
      totalDepenses: totalSorties,
      solde: soldeTresorerie,
      recettesMois: entreesMois,
      depensesMois: sortiesMois,
      soldeMois: entreesMois - sortiesMois,

      // Nouvelles métriques selon feedback client
      totalEntrees,
      totalSorties,
      soldeBanque: soldesCategories.banque,
      soldeCaisse: soldesCategories.caisse,
      soldeMobileMoney: soldesCategories.mobileMoney,
      soldeTresorerie,
      aRecevoir,
      aPayer,
      soldePrevisionnel,
      soldeComptes,
      alertesActives,
    };
  }, [paiementsClients, paiementsFournisseurs, factures, achats, depenses, emprunts, comptesBancaires, alertes]);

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
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-slate-50'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              Trésorerie
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Suivi de vos flux financiers, comptes et échéances
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowCrediterDialog(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Créditer la trésorerie
            </Button>
            <Button
              onClick={exportToCSV}
              variant="outline"
              className={`transition-colors duration-300 ${
                isDarkMode
                  ? 'border-slate-700 hover:bg-slate-800/50 text-slate-200 hover:text-white'
                  : 'border-slate-300 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Download className="w-4 h-4 mr-2" />
              Exporter (CSV)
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
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <p className={`font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-emerald-400' : 'text-emerald-800'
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
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className={`font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-red-400' : 'text-red-800'
              }`}>{errorMessage}</p>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className={`border mb-6 transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-slate-900/50 border-slate-800/50' 
              : 'bg-white border-slate-200'
          }`}>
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
            {/* KPIs Principaux */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KPICard
                title="Solde Trésorerie"
                value={formatMontant(stats.soldeTresorerie)}
                icon={Wallet}
                gradient={stats.soldeTresorerie >= 0 ? "from-emerald-600 to-emerald-500" : "from-red-600 to-red-500"}
              />
              <KPICard
                title="Entrées totales"
                value={formatMontant(stats.totalEntrees)}
                icon={TrendingUp}
                gradient="from-blue-900 to-blue-700"
              />
              <KPICard
                title="Sorties totales"
                value={formatMontant(stats.totalSorties)}
                icon={TrendingDown}
                gradient="from-orange-600 to-orange-500"
              />
              <KPICard
                title="Solde prévisionnel"
                value={formatMontant(stats.soldePrevisionnel)}
                icon={Calendar}
                gradient={stats.soldePrevisionnel >= 0 ? "from-purple-600 to-purple-500" : "from-red-600 to-red-500"}
              />
            </div>

            {/* Soldes par canal de paiement */}
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Soldes par canal</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
                  <div className="flex items-center gap-3 mb-3">
                    <Building2 className="w-6 h-6 text-blue-600" />
                    <p className="text-sm font-medium text-slate-600">Solde Banque</p>
                  </div>
                  <p className={`text-2xl font-bold ${stats.soldeBanque >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatMontant(stats.soldeBanque)}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">Virement, Chèque, Carte</p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500">
                  <div className="flex items-center gap-3 mb-3">
                    <Wallet className="w-6 h-6 text-emerald-600" />
                    <p className="text-sm font-medium text-slate-600">Solde Caisse</p>
                  </div>
                  <p className={`text-2xl font-bold ${stats.soldeCaisse >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatMontant(stats.soldeCaisse)}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">Espèces</p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
                  <div className="flex items-center gap-3 mb-3">
                    <Smartphone className="w-6 h-6 text-purple-600" />
                    <p className="text-sm font-medium text-slate-600">Solde Mobile Money</p>
                  </div>
                  <p className={`text-2xl font-bold ${stats.soldeMobileMoney >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatMontant(stats.soldeMobileMoney)}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">MTN, Moov, Wave, Orange...</p>
                </div>

                <div className="bg-gradient-to-br from-slate-700 to-slate-600 rounded-xl shadow-lg p-6 text-white">
                  <div className="flex items-center gap-3 mb-3">
                    <Calendar className="w-6 h-6" />
                    <p className="text-sm font-medium text-slate-100">Solde du mois</p>
                  </div>
                  <p className="text-2xl font-bold">
                    {formatMontant(stats.soldeMois)}
                  </p>
                  <p className="text-xs text-slate-300 mt-2">Entrées - Sorties</p>
                </div>
              </div>
            </div>

            {/* Prévisions */}
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Prévisions</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                  <p className="text-sm text-slate-600 mb-2">À recevoir (clients)</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    + {formatMontant(stats.aRecevoir)}
                  </p>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                  <p className="text-sm text-slate-600 mb-2">À payer (fournisseurs + dépenses)</p>
                  <p className="text-2xl font-bold text-orange-600">
                    - {formatMontant(stats.aPayer)}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl shadow-lg p-6 text-white">
                  <p className="text-sm text-blue-100 mb-2">Solde prévisionnel</p>
                  <p className="text-2xl font-bold">
                    {formatMontant(stats.soldePrevisionnel)}
                  </p>
                  <p className="text-xs text-blue-200 mt-2">Solde + À recevoir - À payer</p>
                </div>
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
                depenses={depenses}
                config={config}
              />
            </div>

            <FluxTresorerie
              paiementsClients={paiementsClients}
              paiementsFournisseurs={paiementsFournisseurs}
              depenses={depenses}
              emprunts={emprunts}
              transactionsBancaires={transactionsBancaires}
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

      {/* Dialog Créditer la trésorerie */}
      {showCrediterDialog && (
        <CrediterTresorerieDialog 
          onClose={() => setShowCrediterDialog(false)}
        />
      )}
    </div>
  );
}
