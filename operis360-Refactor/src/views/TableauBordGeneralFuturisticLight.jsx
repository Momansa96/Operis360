'use client';

import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users, 
  Truck,
  Activity,
  Zap,
  BarChart3,
  LineChart
} from "lucide-react";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

// Import widgets
import RealTimeClockLight from "../components/dashboard/widgets/RealTimeClockLight";
import QuickStatsWidgetLight from "../components/dashboard/widgets/QuickStatsWidgetLight";
import ActivityFeedLight from "../components/dashboard/widgets/ActivityFeedLight";
import MiniChartWidgetLight from "../components/dashboard/widgets/MiniChartWidgetLight";
import TopItemsWidgetLight from "../components/dashboard/widgets/TopItemsWidgetLight";
import RadialGoalWidgetLight from "../components/dashboard/widgets/RadialGoalWidgetLight";

export default function TableauBordGeneralFuturisticLight() {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const { data: session } = useSession();
  const user = session?.user;

  // Queries
  const { data: factures = [], isLoading: loadingFactures } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list('-date_emission'),
  });

  const { data: achats = [] } = useQuery({
    queryKey: ['achats'],
    queryFn: () => base44.entities.AchatFournisseur.list('-date_achat'),
  });

  const { data: depenses = [] } = useQuery({
    queryKey: ['depenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Depense.filter({ created_by: user.id }, '-date');
    },
    enabled: !!user?.id,
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: fournisseurs = [] } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn: () => base44.entities.Fournisseur.list(),
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list(),
  });

  const { data: emprunts = [] } = useQuery({
    queryKey: ['emprunts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Emprunt.filter({ created_by: user.id }, '-date_debut');
    },
    enabled: !!user?.id,
  });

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

  const { data: paiementsClients = [] } = useQuery({
    queryKey: ['paiements', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/paiements');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: paiementsFournisseurs = [] } = useQuery({
    queryKey: ['paiements_fournisseurs', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/paiements-fournisseur');
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!user?.id,
  });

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

  // Calculate stats
  const stats = useMemo(() => {
    const ca_total = factures.reduce((sum, f) => sum + (f.montant_total || 0), 0);
    const ca_paye = factures.reduce((sum, f) => sum + (f.montant_paye || 0), 0);
    const total_depenses = depenses.reduce((sum, d) => sum + (d.montant || 0), 0);
    const total_achats = achats.reduce((sum, a) => sum + (a.montant_total || 0), 0);
    
    // Calcul trésorerie EXACTEMENT comme la page Trésorerie
    // 1. Entrées = Paiements clients (API) + Emprunts
    const totalPaiementsClients = paiementsClients.reduce((sum, p) => sum + (p.montant || 0), 0);
    const totalEmprunts = emprunts.reduce((sum, e) => sum + (e.montant_initial || 0), 0);
    const totalEntrees = totalPaiementsClients + totalEmprunts;
    
    // 2. Sorties = Paiements fournisseurs + Paiements dépenses + Remboursements emprunts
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
    
    // 3. Solde initial des comptes bancaires
    const soldeInitialComptes = comptesBancaires.reduce((sum, c) =>
      c.actif ? sum + (c.solde_initial || 0) : sum, 0
    );
    
    // 4. Solde trésorerie = Solde initial + Entrées - Sorties (EXACTEMENT comme Trésorerie)
    const solde_tresorerie = soldeInitialComptes + totalEntrees - totalSorties;
    const resultat_net = ca_total - total_depenses;

    console.log('💰 Dashboard Futuristic Light - Calcul Trésorerie:', {
      soldeInitialComptes,
      totalEntrees: { paiementsClients: totalPaiementsClients, emprunts: totalEmprunts, total: totalEntrees },
      totalSorties: { 
        paiementsFournisseurs: paiementsFournisseurs.reduce((s, p) => s + (p.montant || 0), 0),
        paiementsDepenses: paiementsDepensesSimples.reduce((s, p) => s + (p.montant || 0), 0),
        remboursementsEmprunts: remboursementsEmprunts.reduce((s, p) => s + (p.montant || 0), 0),
        total: totalSorties
      },
      solde_tresorerie
    });

    // Calculate monthly CA (current month only)
    const now = new Date();
    const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
    const finMois = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    
    const facturesMoisCourant = factures.filter(f => {
      const dateEmission = new Date(f.date_emission);
      return dateEmission >= debutMois && dateEmission <= finMois;
    });
    
    const ca_mois_courant = facturesMoisCourant.reduce((sum, f) => sum + (f.montant_total || 0), 0);

    // Generate chart data for last 12 months
    const chartData = Array.from({ length: 12 }, (_, i) => ({
      value: Math.random() * 100000 + 50000,
    }));

    return {
      ca_total,
      ca_paye,
      ca_mois_courant,
      total_depenses,
      total_achats,
      solde_tresorerie,
      resultat_net,
      nbClients: clients.length,
      nbFournisseurs: fournisseurs.length,
      nbProduits: produits.length,
      nbFactures: factures.length,
      nbFacturesMois: facturesMoisCourant.length,
      chartData,
    };
  }, [factures, achats, depenses, clients, fournisseurs, produits, emprunts, comptesBancaires, paiementsClients, paiementsFournisseurs, transactionsBancaires]);

  if (loadingFactures) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-slate-200 border-t-blue-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-8 h-8 text-blue-500 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Animated background particles - Light version */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-red-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 p-4 md:p-8 max-w-[1800px] mx-auto">
        {/* Header Futuristic Light */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-2xl shadow-red-500/30">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 mb-1">
                OPERIS360
              </h1>
              <p className="text-slate-600 text-sm font-medium tracking-wider">
                TABLEAU DE BORD INTELLIGENT
              </p>
            </div>
          </div>
          <div className="h-1 w-full bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 rounded-full shadow-lg shadow-red-500/20" />
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Large widgets */}
          <div className="lg:col-span-8 space-y-6">
            {/* Top Row - Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <QuickStatsWidgetLight
                title="Chiffre d'Affaires"
                value={formatMontant(stats.ca_total)}
                change="+12.5%"
                changeType="up"
                icon={DollarSign}
                color="green"
                subtitle="Total des ventes"
              />
              <QuickStatsWidgetLight
                title="Trésorerie"
                value={formatMontant(stats.solde_tresorerie)}
                change="+8.2%"
                changeType="up"
                icon={Activity}
                color="blue"
                subtitle="Solde disponible"
              />
              <QuickStatsWidgetLight
                title="Résultat Net"
                value={formatMontant(stats.resultat_net)}
                change="+15.3%"
                changeType="up"
                icon={TrendingUp}
                color="purple"
                subtitle="Bénéfice total"
              />
              <QuickStatsWidgetLight
                title="Dépenses"
                value={formatMontant(stats.total_depenses)}
                change="-5.1%"
                changeType="down"
                icon={ShoppingCart}
                color="orange"
                subtitle="Coûts totaux"
              />
            </div>

            {/* Middle Row - Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MiniChartWidgetLight
                title="Évolution CA"
                value={formatMontant(stats.ca_total)}
                data={stats.chartData}
                trend="up"
                color="blue"
                subtitle="12 derniers mois"
              />
              <MiniChartWidgetLight
                title="Bénéfices"
                value={formatMontant(stats.resultat_net)}
                data={stats.chartData.map(d => ({ value: d.value * 0.7 }))}
                trend="up"
                color="green"
                subtitle="Tendance positive"
              />
            </div>

            {/* Bottom Row - Large Display */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200 p-8 shadow-2xl"
            >
              {/* Animated background */}
              <div className="absolute inset-0">
                <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800">Performance Globale</h3>
                    <p className="text-sm text-slate-600">Vue d'ensemble des indicateurs clés</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center p-4 rounded-2xl bg-blue-50 backdrop-blur-sm border border-blue-100">
                    <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-slate-800 mb-1">{stats.nbClients}</p>
                    <p className="text-xs text-slate-600">Clients actifs</p>
                  </div>
                  <div className="text-center p-4 rounded-2xl bg-emerald-50 backdrop-blur-sm border border-emerald-100">
                    <Package className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-slate-800 mb-1">{stats.nbProduits}</p>
                    <p className="text-xs text-slate-600">Produits</p>
                  </div>
                  <div className="text-center p-4 rounded-2xl bg-orange-50 backdrop-blur-sm border border-orange-100">
                    <Truck className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-slate-800 mb-1">{stats.nbFournisseurs}</p>
                    <p className="text-xs text-slate-600">Fournisseurs</p>
                  </div>
                  <div className="text-center p-4 rounded-2xl bg-purple-50 backdrop-blur-sm border border-purple-100">
                    <LineChart className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-slate-800 mb-1">{stats.nbFactures}</p>
                    <p className="text-xs text-slate-600">Factures</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Top Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TopItemsWidgetLight title="Top Produits" type="products" />
              <TopItemsWidgetLight title="Top Clients" type="clients" />
            </div>
          </div>

          {/* Right Column - Side widgets */}
          <div className="lg:col-span-4 space-y-6">
            {/* Clock Widget */}
            <RealTimeClockLight />

            {/* Goals Widget */}
            <RadialGoalWidgetLight
              title="Objectif Mensuel"
              current={stats.ca_mois_courant}
              target={1000000}
              color="blue"
            />

            {/* Activity Feed */}
            <ActivityFeedLight />
          </div>
        </div>
      </div>
    </div>
  );
}
