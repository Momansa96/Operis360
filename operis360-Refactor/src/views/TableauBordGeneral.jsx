'use client';


import React, { useMemo, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { TrendingUp, DollarSign, ShoppingCart, ShoppingBag, AlertCircle, Package, Users, Truck, TrendingDown, Target, BarChart3 } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { startOfDay, startOfWeek, startOfMonth, isAfter, isSameDay, isSameWeek, isSameMonth } from "date-fns";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";
import { motion } from "framer-motion";

// Nouveaux composants modernes
import ModernKPICard from "../components/dashboard/ModernKPICard";
import StatCard from "../components/dashboard/StatCard";
import FinancialSummary from "../components/dashboard/FinancialSummary";
import AlertBanner from "../components/dashboard/AlertBanner";
import DebtCreditCard from "../components/dashboard/DebtCreditCard";

// Anciens composants (gardés pour les graphiques)
import CAChart from "../components/ventes/CAChart";
import DepensesChart from "../components/achats/DepensesChart";
import TresorerieChart from "../components/finances/TresorerieChart";

export default function TableauBordGeneral() {
  const [periodFilter, setPeriodFilter] = useState("month");
  const config = useAppConfig(); // Initialize config using the custom hook
  const formatMontant = (montant) => formatCurrency(montant, config); // Use the new formatMontant
  const { data: session } = useSession();
  const user = session?.user;

  const { data: factures = [], isLoading: loadingFactures } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list('-date_emission'),
  });

  const { data: achats = [], isLoading: loadingAchats } = useQuery({
    queryKey: ['achats'],
    queryFn: () => base44.entities.AchatFournisseur.list('-date_achat'),
  });

  const { data: depenses = [], isLoading: loadingDepenses } = useQuery({
    queryKey: ['depenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Depense.filter({ created_by: user.id }, '-date');
    },
    enabled: !!user?.id,
  });

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const { data: fournisseurs } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn: () => base44.entities.Fournisseur.list(),
    initialData: [],
  });

  const { data: produits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list(),
    initialData: [],
  });

  const { data: emprunts = [], isLoading: loadingEmprunts } = useQuery({
    queryKey: ['emprunts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Emprunt.filter({ created_by: user.id }, '-date_debut');
    },
    enabled: !!user?.id,
  });

  const stats = useMemo(() => {
    const now = new Date();

    const filterByPeriod = (items, dateField) => {
      return items.filter(item => {
        const itemDate = new Date(item[dateField]);
        if (periodFilter === "day") {
          return isSameDay(itemDate, now);
        } else if (periodFilter === "week") {
          return isSameWeek(itemDate, now, { weekStartsOn: 1 });
        } else {
          return isSameMonth(itemDate, now);
        }
      });
    };

    // CA = Somme de toutes les factures (payées + non payées)
    const ca_total = factures.reduce((sum, f) => sum + (f.montant_total || 0), 0);
    const ca_paye = factures.reduce((sum, f) => sum + (f.montant_paye || 0), 0);

    // Dépenses = Somme de toutes les dépenses enregistrées uniquement (pas les achats fournisseurs)
    const total_depenses = depenses.reduce((sum, d) => sum + (d.montant || 0), 0);

    // Intérêts des emprunts = somme des intérêts calculés
    const total_interets = emprunts.reduce((sum, e) => {
      if (e.taux_interet && e.montant_initial) {
        // Calcul des intérêts totaux sur la durée complète
        const interets = (e.montant_initial * e.taux_interet * (e.duree_mois || 12)) / (100 * 12);
        return sum + interets;
      }
      return sum;
    }, 0);

    // Calcul trésorerie (Recettes - Décaissements)
    const total_achats = achats.reduce((sum, a) => sum + (a.montant_total || 0), 0);
    const total_paye_fournisseurs = achats.reduce((sum, a) => sum + (a.montant_paye || 0), 0);

    // Pour la trésorerie, on compte ce qui a été payé
    const montant_paye_depenses = depenses.reduce((sum, d) => {
      const totalPaye = d.paiements?.reduce((s, p) => s + (p.montant || 0), 0) || 0;
      return sum + totalPaye;
    }, 0);

    const recettes = ca_paye;
    const depenses_decaissees = total_paye_fournisseurs + montant_paye_depenses;
    const solde_tresorerie = recettes - depenses_decaissees;

    // Résultat Net = CA - (Dépenses + Intérêts emprunts)
    const resultat_net_global = ca_total - (total_depenses + total_interets);
    const taux_marge_global = ca_total > 0 ? ((resultat_net_global / ca_total) * 100).toFixed(1) : 0;

    // Calculs par période
    const facturesPeriode = filterByPeriod(factures, 'date_emission');
    const depensesPeriode = filterByPeriod(depenses, 'date');

    const ca_periode = facturesPeriode.reduce((sum, f) => sum + (f.montant_total || 0), 0);
    const depenses_periode_montant = depensesPeriode.reduce((sum, d) => sum + (d.montant || 0), 0);

    const resultat_periode = ca_periode - depenses_periode_montant;
    const taux_marge_periode = ca_periode > 0 ? ((resultat_periode / ca_periode) * 100).toFixed(1) : 0;

    // Alertes
    const facturesEnAttente = factures.filter(f =>
      f.statut === 'Non payée' || f.statut === 'Partielle'
    ).length;

    const achatsEnAttente = achats.filter(a =>
      a.statut === 'Non payé' || a.statut === 'Partiel'
    ).length;

    const produitsAlerte = produits.filter(p => p.stock <= p.stock_minimum).length;

    // Calculs du mois en cours
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();

    const ca_mois = factures.filter(f => {
      const date = new Date(f.date_emission);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, f) => sum + (f.montant_total || 0), 0);

    const depenses_mois = depenses.filter(d => {
      const date = new Date(d.date);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, d) => sum + (d.montant || 0), 0);

    // Dettes & Créances détaillées
    const montant_creances = factures
      .filter(f => f.statut !== 'Payée' && f.statut !== 'payee')
      .reduce((sum, f) => sum + ((f.montant_total || 0) - (f.montant_paye || 0)), 0);

    // Dettes = Achats fournisseurs + Dépenses non payées
    const montant_dettes_achats = achats
      .filter(a => a.statut !== 'Payé' && a.statut !== 'payé')
      .reduce((sum, a) => {
        const montantPaye = (a.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
        return sum + ((a.montant_total || 0) - montantPaye);
      }, 0);

    const montant_dettes_depenses = depenses
      .reduce((sum, d) => {
        const montantPaye = (d.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
        const reste = (d.montant || 0) - montantPaye;
        return sum + (reste > 0 ? reste : 0);
      }, 0);

    const montant_dettes = montant_dettes_achats + montant_dettes_depenses;

    return {
      ca_total,
      ca_paye,
      total_achats,
      total_depenses,
      total_interets,
      solde_tresorerie,
      resultat_net_global,
      taux_marge_global,
      facturesEnAttente,
      achatsEnAttente,
      produitsAlerte,
      ca_mois,
      depenses_mois,
      nbClients: clients.length,
      nbFournisseurs: fournisseurs.length,
      nbProduits: produits.filter(p => p.actif).length,
      ca_periode,
      depenses_periode: depenses_periode_montant,
      resultat_periode,
      taux_marge_periode,
      nb_factures_periode: facturesPeriode.length,
      nb_depenses_periode: depensesPeriode.length,
      montant_creances,
      montant_dettes
    };
  }, [factures, achats, depenses, clients, fournisseurs, produits, emprunts, periodFilter, user]);

  const getPeriodLabel = () => {
    switch (periodFilter) {
      case "day": return "Aujourd'hui";
      case "week": return "Cette semaine";
      case "month": return "Ce mois";
      default: return "Ce mois";
    }
  };

  const isLoading = loadingFactures || loadingAchats || loadingDepenses || loadingEmprunts;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 via-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header avec animation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                Tableau de bord
              </h1>
              <p className="text-slate-600">
                Vue d'ensemble de votre activité commerciale
              </p>
            </div>
          </div>
        </motion.div>

        {/* KPIs Principaux - Version Moderne */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ModernKPICard
            title="Chiffre d'affaires"
            value={formatMontant(stats.ca_total)}
            subtitle={`${factures.length} facture${factures.length > 1 ? 's' : ''}`}
            icon={DollarSign}
            gradient="from-emerald-600 to-emerald-500"
            trend="up"
            delay={0}
          />
          <ModernKPICard
            title="Solde Trésorerie"
            value={formatMontant(stats.solde_tresorerie)}
            subtitle={stats.solde_tresorerie >= 0 ? "Position positive" : "Attention"}
            icon={TrendingUp}
            gradient={stats.solde_tresorerie >= 0 ? "from-blue-600 to-blue-500" : "from-red-600 to-red-500"}
            trend={stats.solde_tresorerie >= 0 ? "up" : "down"}
            delay={0.1}
          />
          <ModernKPICard
            title="Résultat Net"
            value={formatMontant(stats.resultat_net_global)}
            subtitle={`Marge: ${stats.taux_marge_global}%`}
            icon={stats.resultat_net_global >= 0 ? TrendingUp : TrendingDown}
            gradient={stats.resultat_net_global >= 0 ? "from-purple-600 to-purple-500" : "from-red-600 to-red-500"}
            trend={stats.resultat_net_global >= 0 ? "up" : "down"}
            delay={0.2}
          />
          <ModernKPICard
            title="Taux de Marge"
            value={`${stats.taux_marge_global}%`}
            subtitle={stats.taux_marge_global >= 20 ? "Excellente marge" : stats.taux_marge_global >= 10 ? "Bonne marge" : "À améliorer"}
            icon={Target}
            gradient="from-amber-600 to-amber-500"
            trend={stats.taux_marge_global >= 15 ? "up" : "down"}
            delay={0.3}
          />
        </div>

        {/* Résumé Financier de la période - Nouveau composant moderne */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="mb-4 flex items-center justify-end">
            <Tabs value={periodFilter} onValueChange={setPeriodFilter} className="bg-white rounded-xl p-1.5 shadow-lg">
              <TabsList className="bg-transparent">
                <TabsTrigger 
                  value="day"
                  className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg"
                >
                  Jour
                </TabsTrigger>
                <TabsTrigger 
                  value="week"
                  className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg"
                >
                  Semaine
                </TabsTrigger>
                <TabsTrigger 
                  value="month"
                  className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg"
                >
                  Mois
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <FinancialSummary
            revenue={stats.ca_periode}
            expenses={stats.depenses_periode}
            profit={stats.resultat_periode}
            profitMargin={stats.taux_marge_periode}
            formatCurrency={formatMontant}
            periodLabel={getPeriodLabel()}
          />
        </motion.div>

        {/* Alertes - Nouveau composant moderne */}
        {(stats.facturesEnAttente > 0 || stats.achatsEnAttente > 0 || stats.produitsAlerte > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <AlertBanner
              alerts={[
                stats.facturesEnAttente > 0 && {
                  id: 'invoices',
                  type: 'invoice',
                  title: `${stats.facturesEnAttente} facture${stats.facturesEnAttente > 1 ? 's' : ''} client en attente`,
                  message: 'Des paiements clients sont en attente de règlement',
                  link: createPageUrl("Documents")
                },
                stats.achatsEnAttente > 0 && {
                  id: 'payments',
                  type: 'payment',
                  title: `${stats.achatsEnAttente} facture${stats.achatsEnAttente > 1 ? 's' : ''} fournisseur à payer`,
                  message: 'Des factures fournisseurs nécessitent un règlement',
                  link: createPageUrl("AchatsDepenses")
                },
                stats.produitsAlerte > 0 && {
                  id: 'stock',
                  type: 'stock',
                  title: `${stats.produitsAlerte} produit${stats.produitsAlerte > 1 ? 's' : ''} en rupture`,
                  message: 'Certains produits sont en dessous du stock minimum',
                  link: createPageUrl("Stock")
                }
              ].filter(Boolean)}
            />
          </motion.div>
        )}

        {/* Dettes & Créances - Nouveau composant moderne */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <DebtCreditCard
            credits={stats.montant_creances}
            debts={stats.montant_dettes}
            creditsCount={stats.facturesEnAttente}
            debtsCount={stats.achatsEnAttente}
            formatCurrency={formatMontant}
            creditsLink={createPageUrl("Documents")}
            debtsLink={createPageUrl("AchatsDepenses")}
          />
        </motion.div>


        {/* Graphiques - Avec animations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.9 }}
        >
          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 1 }}
            >
              <CAChart factures={factures} config={config} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 1 }}
            >
              <DepensesChart achats={achats} config={config} />
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.1 }}
        >
          <TresorerieChart factures={factures} achats={achats} depenses={depenses} config={config} />
        </motion.div>

        {/* Statistiques rapides - Nouveaux composants avec mini-graphiques */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <StatCard
            title="Clients"
            value={stats.nbClients}
            change={`${stats.facturesEnAttente} factures impayées`}
            changeType={stats.facturesEnAttente > 0 ? "neutral" : "positive"}
            icon={Users}
            iconBg="from-blue-600 to-blue-500"
            sparklineColor="#1e40af"
            delay={0}
          />

          <StatCard
            title="Fournisseurs"
            value={stats.nbFournisseurs}
            change={`${stats.achatsEnAttente} dettes actives`}
            changeType={stats.achatsEnAttente > 0 ? "neutral" : "positive"}
            icon={Truck}
            iconBg="from-orange-600 to-orange-500"
            sparklineColor="#ea580c"
            delay={0.1}
          />

          <StatCard
            title="Produits actifs"
            value={stats.nbProduits}
            change={`${stats.produitsAlerte} produits en alerte`}
            changeType={stats.produitsAlerte > 0 ? "negative" : "positive"}
            icon={Package}
            iconBg="from-emerald-600 to-emerald-500"
            sparklineColor="#059669"
            delay={0.2}
          />

          <StatCard
            title="Factures émises"
            value={factures.length}
            change={`CA: ${formatMontant(stats.ca_total)}`}
            changeType="positive"
            icon={ShoppingCart}
            iconBg="from-purple-600 to-purple-500"
            sparklineColor="#9333ea"
            delay={0.3}
          />
        </motion.div>
      </div>
    </div>
  );
}
