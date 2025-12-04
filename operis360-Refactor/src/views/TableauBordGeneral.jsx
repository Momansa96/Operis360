'use client';


import React, { useMemo, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { TrendingUp, DollarSign, ShoppingCart, ShoppingBag, AlertCircle, Package, Users, Truck, TrendingDown } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { startOfDay, startOfWeek, startOfMonth, isAfter, isSameDay, isSameWeek, isSameMonth } from "date-fns";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import KPICard from "../components/dashboard/KPICard";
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
      .filter(f => f.statut === 'Non payée' || f.statut === 'Partielle')
      .reduce((sum, f) => sum + ((f.montant_total || 0) - (f.montant_paye || 0)), 0);

    const montant_dettes = achats
      .filter(a => a.statut === 'Non payé' || a.statut === 'Partiel')
      .reduce((sum, a) => sum + ((a.montant_total || 0) - (a.montant_paye || 0)), 0);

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
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Tableau de bord Général
          </h1>
          <p className="text-slate-600">
            Vue d'overview de votre activité commerciale
          </p>
        </div>

        {/* KPIs Principaux */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Chiffre d'affaires"
            value={formatMontant(stats.ca_total)}
            icon={DollarSign}
            gradient="from-emerald-600 to-emerald-500"
          />
          <KPICard
            title="Solde Trésorerie"
            value={formatMontant(stats.solde_tresorerie)}
            icon={TrendingUp}
            gradient={stats.solde_tresorerie >= 0 ? "from-blue-900 to-blue-700" : "from-red-600 to-red-500"}
          />
          <KPICard
            title="Résultat Net"
            value={formatMontant(stats.resultat_net_global)}
            icon={stats.resultat_net_global >= 0 ? TrendingUp : TrendingDown}
            gradient={stats.resultat_net_global >= 0 ? "from-purple-600 to-purple-500" : "from-red-600 to-red-500"}
          />
          <KPICard
            title="Taux de Marge"
            value={`${stats.taux_marge_global}%`}
            icon={TrendingUp}
            gradient="from-amber-600 to-amber-500"
          />
        </div>

        {/* Résultat de la période */}
        <Card className="border-none shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white">
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle className="flex items-center gap-2 text-xl">
                {stats.resultat_periode >= 0 ? (
                  <TrendingUp className="w-6 h-6 text-emerald-400" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-400" />
                )}
                Résultat - {getPeriodLabel()}
              </CardTitle>
              
              <Tabs value={periodFilter} onValueChange={setPeriodFilter} className="bg-slate-800/50 rounded-lg p-1">
                <TabsList className="bg-transparent">
                  <TabsTrigger 
                    value="day"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-900"
                  >
                    Jour
                  </TabsTrigger>
                  <TabsTrigger 
                    value="week"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-900"
                  >
                    Semaine
                  </TabsTrigger>
                  <TabsTrigger 
                    value="month"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-900"
                  >
                    Mois
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-sm text-slate-300 mb-1">Ventes</p>
                <p className="text-2xl font-bold text-emerald-400">
                  {formatMontant(stats.ca_periode)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {stats.nb_factures_periode} facture{stats.nb_factures_periode > 1 ? 's' : ''}
                </p>
              </div>

              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-sm text-slate-300 mb-1">Dépenses</p>
                <p className="text-2xl font-bold text-red-400">
                  {formatMontant(stats.depenses_periode)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {stats.nb_depenses_periode} dépense{stats.nb_depenses_periode > 1 ? 's' : ''}
                </p>
              </div>

              <div className={`rounded-xl p-4 backdrop-blur-sm ${
                stats.resultat_periode >= 0
                  ? 'bg-emerald-500/20 border border-emerald-400/30'
                  : 'bg-red-500/20 border border-red-400/30'
              }`}>
                <p className="text-sm text-slate-200 mb-1">
                  {stats.resultat_periode >= 0 ? '✅ Bénéfice' : '⚠️ Perte'}
                </p>
                <p className={`text-3xl font-bold ${
                  stats.resultat_periode >= 0 ? 'text-emerald-300' : 'text-red-300'
                }`}>
                  {stats.resultat_periode >= 0 ? '+' : ''}{formatMontant(stats.resultat_periode)}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Marge: {stats.taux_marge_periode}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alertes */}
        {(stats.facturesEnAttente > 0 || stats.achatsEnAttente > 0 || stats.produitsAlerte > 0) && (
          <div className="grid md:grid-cols-3 gap-4">
            {stats.facturesEnAttente > 0 && (
              <Card className="border-amber-200 bg-amber-50">
                <CardContent className="p-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="text-sm font-medium text-amber-900">{stats.facturesEnAttente} facture(s) client en attente</p>
                    <Link href={createPageUrl("Documents")}>
                      <Button variant="link" className="p-0 h-auto text-amber-700">Voir</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
            {stats.achatsEnAttente > 0 && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <div>
                    <p className="text-sm font-medium text-red-900">{stats.achatsEnAttente} facture(s) fournisseur à payer</p>
                    <Link href={createPageUrl("AchatsDepenses")}>
                      <Button variant="link" className="p-0 h-auto text-red-700">Voir</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
            {stats.produitsAlerte > 0 && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4 flex items-center gap-3">
                  <Package className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-orange-900">{stats.produitsAlerte} produit(s) en rupture</p>
                    <Link href={createPageUrl("Stock")}>
                      <Button variant="link" className="p-0 h-auto text-orange-700">Voir</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Tableau Dettes & Créances */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-blue-900" />
              Dettes & Créances
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Créances (À recevoir) */}
              <div className="bg-gradient-to-br from-emerald-50 to-white rounded-xl p-6 border border-emerald-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Créances clients</p>
                      <p className="text-xs text-slate-500">À recevoir</p>
                    </div>
                  </div>
                </div>
                <p className="text-3xl font-bold text-emerald-600 mb-2">
                  {formatMontant(stats.montant_creances)}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{stats.facturesEnAttente} facture(s) impayée(s)</span>
                  <Link href={createPageUrl("Documents")}>
                    <Button variant="link" className="p-0 h-auto text-emerald-600 hover:text-emerald-700">
                      Voir →
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Dettes (À payer) */}
              <div className="bg-gradient-to-br from-red-50 to-white rounded-xl p-6 border border-red-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-500 rounded-xl flex items-center justify-center">
                      <TrendingDown className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Dettes fournisseurs</p>
                      <p className="text-xs text-slate-500">À payer</p>
                    </div>
                  </div>
                </div>
                <p className="text-3xl font-bold text-red-600 mb-2">
                  {formatMontant(stats.montant_dettes)}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{stats.achatsEnAttente} facture(s) à payer</span>
                  <Link href={createPageUrl("AchatsDepenses")}>
                    <Button variant="link" className="p-0 h-auto text-red-600 hover:text-red-700">
                      Voir →
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Résumé net */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Position nette (Créances - Dettes)</span>
                <span className={`text-2xl font-bold ${
                  (stats.montant_creances - stats.montant_dettes) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}>
                  {(stats.montant_creances - stats.montant_dettes) >= 0 ? '+' : ''}
                  {formatMontant(stats.montant_creances - stats.montant_dettes)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance ce mois */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white">
          <CardHeader>
            <CardTitle className="text-slate-900">Performance du mois en cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-slate-600 mb-2">Ventes</p>
                <p className="text-3xl font-bold text-emerald-600">
                  {formatMontant(stats.ca_mois)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-2">Dépenses</p>
                <p className="text-3xl font-bold text-orange-600">
                  {formatMontant(stats.depenses_mois)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-2">Résultat</p>
                <p className={`text-3xl font-bold ${
                  (stats.ca_mois - stats.depenses_mois) >= 0 ? 'text-purple-600' : 'text-red-600'
                }`}>
                  {formatMontant(stats.ca_mois - stats.depenses_mois)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Graphiques */}
        <div className="grid lg:grid-cols-2 gap-6">
          <CAChart factures={factures} config={config} />
          <DepensesChart achats={achats} config={config} />
        </div>

        <TresorerieChart factures={factures} achats={achats} depenses={depenses} config={config} />

        {/* Statistiques rapides */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Clients</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.nbClients}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-500 rounded-xl flex items-center justify-center">
                  <Truck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Fournisseurs</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.nbFournisseurs}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Produits actifs</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.nbProduits}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-500 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Factures</p>
                  <p className="text-2xl font-bold text-slate-900">{factures.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
