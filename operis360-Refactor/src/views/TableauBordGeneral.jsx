'use client';

import React, { useMemo, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { TrendingUp, DollarSign, ShoppingCart, ShoppingBag, AlertCircle, Package, Users, Truck, TrendingDown, Calendar, Clock, Target, Activity } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { startOfDay, startOfWeek, startOfMonth, isAfter, isSameDay, isSameWeek, isSameMonth, format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import ModernKPICard from "../components/dashboard/ModernKPICard";
import ModernStatsCard from "../components/dashboard/ModernStatsCard";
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
    
    // 3. Solde initial de tous les comptes bancaires actifs
    const soldeInitialComptes = comptesBancaires.reduce((sum, c) =>
      c.actif ? sum + (c.solde_initial || 0) : sum, 0
    );
    
    // 4. Solde trésorerie = Solde initial + Entrées - Sorties (EXACTEMENT comme Trésorerie)
    const solde_tresorerie = soldeInitialComptes + totalEntrees - totalSorties;
    
    // Variables pour compatibilité avec le reste du code
    const total_achats = achats.reduce((sum, a) => sum + (a.montant_total || 0), 0);
    const total_paye_fournisseurs = paiementsFournisseurs.reduce((sum, p) => sum + (p.montant || 0), 0);
    const montant_paye_depenses = paiementsDepensesSimples.reduce((sum, p) => sum + (p.montant || 0), 0);
    const recettes = totalEntrees;
    const depenses_decaissees = totalSorties;

    // Log pour vérification
    console.log('📊 Dashboard Standard - Calcul Trésorerie:', {
      soldeInitialComptes,
      totalEntrees: { paiementsClients: totalPaiementsClients, emprunts: totalEmprunts, total: totalEntrees },
      totalSorties: { 
        paiementsFournisseurs: total_paye_fournisseurs,
        paiementsDepenses: montant_paye_depenses,
        remboursementsEmprunts: remboursementsEmprunts.reduce((s, p) => s + (p.montant || 0), 0),
        total: totalSorties
      },
      solde_tresorerie
    });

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
      totalEntrees, // Ajouter totalEntrees pour cohérence avec Tresorerie.jsx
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
  }, [factures, achats, depenses, clients, fournisseurs, produits, emprunts, comptesBancaires, paiementsClients, paiementsFournisseurs, transactionsBancaires, periodFilter, user]);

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
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 via-white to-red-50/30 min-h-screen">
      <div className="max-w-[1400px] mx-auto space-y-8">
        {/* Header moderne */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2 tracking-tight">
                Tableau de bord
              </h1>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4" />
                <p className="text-sm font-medium">
                  {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
                </p>
              </div>
            </div>
            
            {/* Filtres de période */}
            <Tabs value={periodFilter} onValueChange={setPeriodFilter} className="bg-white rounded-xl shadow-sm border border-slate-200 p-1">
              <TabsList className="bg-transparent">
                <TabsTrigger 
                  value="day"
                  className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-red-500 data-[state=active]:to-rose-600 data-[state=active]:text-white rounded-lg px-4"
                >
                  Aujourd'hui
                </TabsTrigger>
                <TabsTrigger 
                  value="week"
                  className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-red-500 data-[state=active]:to-rose-600 data-[state=active]:text-white rounded-lg px-4"
                >
                  Semaine
                </TabsTrigger>
                <TabsTrigger 
                  value="month"
                  className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-red-500 data-[state=active]:to-rose-600 data-[state=active]:text-white rounded-lg px-4"
                >
                  Mois
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </motion.div>

        {/* KPIs Principaux - Design Moderne */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ModernKPICard
            title="Chiffre d'affaires"
            value={formatMontant(stats.ca_total)}
            icon={DollarSign}
            color="green"
            trend={stats.ca_periode > 0 ? "up" : null}
            trendValue={stats.ca_periode > 0 ? `+${((stats.ca_periode / stats.ca_total) * 100).toFixed(1)}%` : ""}
            subtitle={`${stats.nb_factures_periode} facture(s) ${getPeriodLabel().toLowerCase()}`}
          />
          <ModernKPICard
            title="Solde Trésorerie"
            value={formatMontant(stats.solde_tresorerie)}
            icon={Activity}
            color={stats.solde_tresorerie >= 0 ? "blue" : "red"}
            trend={stats.solde_tresorerie >= 0 ? "up" : "down"}
            trendValue={`${((stats.solde_tresorerie / stats.ca_total) * 100).toFixed(1)}%`}
            subtitle="Liquidités disponibles"
          />
          <ModernKPICard
            title="Résultat Net"
            value={formatMontant(stats.resultat_net_global)}
            icon={stats.resultat_net_global >= 0 ? TrendingUp : TrendingDown}
            color={stats.resultat_net_global >= 0 ? "purple" : "red"}
            trend={stats.resultat_net_global >= 0 ? "up" : "down"}
            trendValue={`${stats.taux_marge_global}%`}
            subtitle="Bénéfice total"
          />
          <ModernKPICard
            title="Taux de Marge"
            value={`${stats.taux_marge_global}%`}
            icon={Target}
            color="orange"
            trend={parseFloat(stats.taux_marge_global) > 0 ? "up" : "down"}
            trendValue={`${stats.taux_marge_periode}% ${getPeriodLabel().toLowerCase()}`}
            subtitle="Rentabilité globale"
          />
        </div>

        {/* Résultat de la période - Design Moderne */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-none shadow-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
            
            <CardHeader className="pb-3 relative z-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold">
                  Résultat - {getPeriodLabel()}
                </CardTitle>
              </div>
            </CardHeader>
            
            <CardContent className="relative z-10">
              <div className="grid md:grid-cols-3 gap-4">
                {/* Ventes */}
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl p-5 backdrop-blur-sm border border-emerald-400/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                    </div>
                    <p className="text-sm text-emerald-300 font-medium">Ventes</p>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">
                    {formatMontant(stats.ca_periode)}
                  </p>
                  <p className="text-xs text-emerald-300/70">
                    {stats.nb_factures_periode} facture{stats.nb_factures_periode > 1 ? 's' : ''}
                  </p>
                </motion.div>

                {/* Dépenses */}
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-red-500/20 to-red-600/10 rounded-2xl p-5 backdrop-blur-sm border border-red-400/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                      <TrendingDown className="w-4 h-4 text-red-400" />
                    </div>
                    <p className="text-sm text-red-300 font-medium">Dépenses</p>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">
                    {formatMontant(stats.depenses_periode)}
                  </p>
                  <p className="text-xs text-red-300/70">
                    {stats.nb_depenses_periode} dépense{stats.nb_depenses_periode > 1 ? 's' : ''}
                  </p>
                </motion.div>

                {/* Résultat */}
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className={`rounded-2xl p-5 backdrop-blur-sm border ${
                    stats.resultat_periode >= 0
                      ? 'bg-gradient-to-br from-blue-500/20 to-purple-600/10 border-blue-400/20'
                      : 'bg-gradient-to-br from-orange-500/20 to-red-600/10 border-orange-400/20'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      stats.resultat_periode >= 0 ? 'bg-blue-500/20' : 'bg-orange-500/20'
                    }`}>
                      {stats.resultat_periode >= 0 ? (
                        <Activity className="w-4 h-4 text-blue-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-orange-400" />
                      )}
                    </div>
                    <p className={`text-sm font-medium ${
                      stats.resultat_periode >= 0 ? 'text-blue-300' : 'text-orange-300'
                    }`}>
                      {stats.resultat_periode >= 0 ? 'Bénéfice' : 'Perte'}
                    </p>
                  </div>
                  <p className={`text-3xl font-bold mb-1 ${
                    stats.resultat_periode >= 0 ? 'text-white' : 'text-white'
                  }`}>
                    {stats.resultat_periode >= 0 ? '+' : ''}{formatMontant(stats.resultat_periode)}
                  </p>
                  <p className="text-xs text-white/70">
                    Marge: {stats.taux_marge_periode}%
                  </p>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Alertes - Design Moderne */}
        {(stats.facturesEnAttente > 0 || stats.achatsEnAttente > 0 || stats.produitsAlerte > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="grid md:grid-cols-3 gap-4"
          >
            {stats.facturesEnAttente > 0 && (
              <motion.div whileHover={{ scale: 1.02, y: -2 }}>
                <Card className="border-none shadow-lg bg-gradient-to-br from-amber-50 to-white overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-amber-400 to-amber-500" />
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-amber-900 mb-1">
                        {stats.facturesEnAttente} facture{stats.facturesEnAttente > 1 ? 's' : ''} en attente
                      </p>
                      <Link href={createPageUrl("Documents")}>
                        <Button variant="link" className="p-0 h-auto text-amber-700 hover:text-amber-900 font-medium text-sm">
                          Voir les détails →
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
            
            {stats.achatsEnAttente > 0 && (
              <motion.div whileHover={{ scale: 1.02, y: -2 }}>
                <Card className="border-none shadow-lg bg-gradient-to-br from-red-50 to-white overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-red-400 to-rose-500" />
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-red-900 mb-1">
                        {stats.achatsEnAttente} facture{stats.achatsEnAttente > 1 ? 's' : ''} à payer
                      </p>
                      <Link href={createPageUrl("AchatsDepenses")}>
                        <Button variant="link" className="p-0 h-auto text-red-700 hover:text-red-900 font-medium text-sm">
                          Voir les détails →
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
            
            {stats.produitsAlerte > 0 && (
              <motion.div whileHover={{ scale: 1.02, y: -2 }}>
                <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-orange-400 to-orange-500" />
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <Package className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-orange-900 mb-1">
                        {stats.produitsAlerte} produit{stats.produitsAlerte > 1 ? 's' : ''} en rupture
                      </p>
                      <Link href={createPageUrl("Stock")}>
                        <Button variant="link" className="p-0 h-auto text-orange-700 hover:text-orange-900 font-medium text-sm">
                          Voir les détails →
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Tableau Dettes & Créances - Design Moderne */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card className="border-none shadow-2xl bg-white overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
              <CardTitle className="flex items-center gap-3 text-slate-900">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Dettes & Créances</h3>
                  <p className="text-sm text-slate-600 font-normal mt-1">Situation financière</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* Créances (À recevoir) */}
                <motion.div 
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="bg-gradient-to-br from-emerald-50 via-emerald-50/50 to-white rounded-2xl p-6 border-2 border-emerald-100 shadow-lg hover:shadow-xl transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                        <TrendingUp className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">Créances clients</p>
                        <p className="text-xs text-emerald-700">À recevoir</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-4xl font-bold text-emerald-600 mb-3">
                    {formatMontant(stats.montant_creances)}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-700 font-medium">
                      {stats.facturesEnAttente} facture{stats.facturesEnAttente > 1 ? 's' : ''} impayée{stats.facturesEnAttente > 1 ? 's' : ''}
                    </span>
                    <Link href={createPageUrl("Documents")}>
                      <Button variant="link" className="p-0 h-auto text-emerald-600 hover:text-emerald-700 font-semibold">
                        Détails →
                      </Button>
                    </Link>
                  </div>
                </motion.div>

                {/* Dettes (À payer) */}
                <motion.div 
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="bg-gradient-to-br from-red-50 via-red-50/50 to-white rounded-2xl p-6 border-2 border-red-100 shadow-lg hover:shadow-xl transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg">
                        <TrendingDown className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-red-900">Dettes fournisseurs</p>
                        <p className="text-xs text-red-700">À payer</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-4xl font-bold text-red-600 mb-3">
                    {formatMontant(stats.montant_dettes)}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-700 font-medium">
                      {stats.achatsEnAttente} facture{stats.achatsEnAttente > 1 ? 's' : ''} à payer
                    </span>
                    <Link href={createPageUrl("AchatsDepenses")}>
                      <Button variant="link" className="p-0 h-auto text-red-600 hover:text-red-700 font-semibold">
                        Détails →
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              </div>

              {/* Résumé net */}
              <div className={`rounded-2xl p-6 ${
                (stats.montant_creances - stats.montant_dettes) >= 0
                  ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200'
                  : 'bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      (stats.montant_creances - stats.montant_dettes) >= 0
                        ? 'bg-blue-500/20'
                        : 'bg-orange-500/20'
                    }`}>
                      {(stats.montant_creances - stats.montant_dettes) >= 0 ? (
                        <TrendingUp className="w-6 h-6 text-blue-600" />
                      ) : (
                        <TrendingDown className="w-6 h-6 text-orange-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700">Position nette</p>
                      <p className="text-xs text-slate-600">Créances - Dettes</p>
                    </div>
                  </div>
                  <span className={`text-4xl font-bold ${
                    (stats.montant_creances - stats.montant_dettes) >= 0
                      ? 'text-blue-600'
                      : 'text-orange-600'
                  }`}>
                    {(stats.montant_creances - stats.montant_dettes) >= 0 ? '+' : ''}
                    {formatMontant(stats.montant_creances - stats.montant_dettes)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>


        {/* Graphiques */}
        <div className="grid lg:grid-cols-2 gap-6">
          <CAChart factures={factures} config={config} />
          <DepensesChart achats={achats} config={config} />
        </div>

        <TresorerieChart factures={factures} achats={achats} depenses={depenses} config={config} />

        {/* Statistiques rapides - Design Moderne */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ModernStatsCard
            icon={Users}
            value={stats.nbClients}
            label="Clients actifs"
            color="blue"
            delay={0}
          />
          <ModernStatsCard
            icon={Truck}
            value={stats.nbFournisseurs}
            label="Fournisseurs"
            color="orange"
            delay={0.1}
          />
          <ModernStatsCard
            icon={Package}
            value={stats.nbProduits}
            label="Produits en stock"
            color="green"
            delay={0.2}
          />
          <ModernStatsCard
            icon={ShoppingCart}
            value={factures.length}
            label="Factures émises"
            color="purple"
            delay={0.3}
          />
        </div>
      </div>
    </div>
  );
}
