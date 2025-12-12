'use client';

import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { TrendingUp, TrendingDown, DollarSign, Users, FileText, AlertCircle, ShoppingCart, Target, BarChart3 } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";
import { startOfMonth, endOfMonth, format as formatDate } from 'date-fns';

import KPICard from "../components/dashboard/KPICard";
import CAChart from "../components/ventes/CAChart";
import TopProduits from "../components/ventes/TopProduits";
import TopClients from "../components/ventes/TopClients";
import FacturesEnAttente from "../components/ventes/FacturesEnAttente";
import StatutDevis from "../components/ventes/StatutDevis";
import FiltresVentes from "../components/ventes/FiltresVentes";

export default function VentesDashboard() {
  const config = useAppConfig();
  const { isDarkMode } = useTheme();

  // Filtres par défaut : ce mois
  const [filters, setFilters] = useState({
    periode: 'mois',
    startDate: formatDate(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: formatDate(endOfMonth(new Date()), 'yyyy-MM-dd'),
    client_id: ''
  });

  const { data: factures, isLoading: loadingFactures } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list('-date_emission'),
    initialData: []
  });

  const { data: clients, isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: []
  });

  const { data: devis, isLoading: loadingDevis } = useQuery({
    queryKey: ['devis'],
    queryFn: () => base44.entities.Devis.list('-date_emission'),
    initialData: []
  });

  // Filtrer les factures selon période et client
  const facturesFiltrees = useMemo(() => {
    return factures.filter(f => {
      const dateFacture = new Date(f.date_emission);

      // Filtre période
      if (filters.startDate && filters.endDate) {
        const start = new Date(filters.startDate);
        const end = new Date(filters.endDate);
        if (dateFacture < start || dateFacture > end) return false;
      }

      // Filtre client
      if (filters.client_id && f.client_id !== filters.client_id) return false;

      return true;
    });
  }, [factures, filters]);

  const stats = useMemo(() => {
    // CA période filtrée
    const ca_periode = facturesFiltrees.reduce((sum, f) => sum + (f.montant_total || 0), 0);
    const ca_paye = facturesFiltrees.reduce((sum, f) => sum + (f.montant_paye || 0), 0);
    const ca_attente = ca_periode - ca_paye;

    // Clients actifs = clients avec ≥1 facture sur la période
    const clientsActifs = new Set(facturesFiltrees.map(f => f.client_id));
    const nbClientsActifs = clientsActifs.size;

    // Factures en retard
    const facturesEnRetard = facturesFiltrees.filter((f) => {
      if (f.statut === 'payee' || f.statut === 'Payée') return false;
      if (!f.date_echeance) return false;
      return new Date(f.date_echeance) < new Date();
    }).length;

    // Taux de conversion Devis → Factures
    const devisPeriode = devis.filter(d => {
      if (!filters.startDate || !filters.endDate) return true;
      const dateDevis = new Date(d.date_emission);
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      return dateDevis >= start && dateDevis <= end;
    });

    const devisConvertis = devisPeriode.filter(d =>
      d.statut === 'Converti' || d.facture_id
    ).length;

    const tauxConversion = devisPeriode.length > 0
      ? (devisConvertis / devisPeriode.length) * 100
      : 0;

    // Évolution CA vs période précédente
    let ca_precedent = 0;
    let evolution_montant = 0;
    let evolution_pourcent = 0;

    if (filters.startDate && filters.endDate) {
      const startDate = new Date(filters.startDate);
      const endDate = new Date(filters.endDate);
      const dureeJours = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

      const startDatePrecedente = new Date(startDate);
      startDatePrecedente.setDate(startDatePrecedente.getDate() - dureeJours);

      const facturesPrecedentes = factures.filter(f => {
        const dateFacture = new Date(f.date_emission);
        return dateFacture >= startDatePrecedente && dateFacture < startDate;
      });

      ca_precedent = facturesPrecedentes.reduce((sum, f) => sum + (f.montant_total || 0), 0);
      evolution_montant = ca_periode - ca_precedent;
      evolution_pourcent = ca_precedent > 0
        ? (evolution_montant / ca_precedent) * 100
        : (ca_periode > 0 ? 100 : 0);
    }

    // Devis en cours (tous les statuts sauf "Converti" et "Refusé")
    const devisEnCours = devis.filter((d) =>
      d.statut !== 'Converti' && d.statut !== 'Refusé' && d.statut !== 'Annulé'
    ).length;

    return {
      ca_periode,
      ca_paye,
      ca_attente,
      nbClientsActifs,
      facturesEnRetard,
      devisEnCours,
      nbFactures: facturesFiltrees.length,
      // Nouveaux KPIs
      tauxConversion,
      devisConvertis,
      devisPeriode: devisPeriode.length,
      evolution_montant,
      evolution_pourcent,
      ca_precedent,
    };
  }, [facturesFiltrees, factures, devis, filters]);

  const isLoading = loadingFactures || loadingClients || loadingDevis;

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-slate-50'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
          isDarkMode ? 'border-blue-500' : 'border-blue-900'
        }`}></div>
      </div>);

  }

  if (factures.length === 0 && clients.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="w-12 h-12 text-blue-900" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Module Ventes
          </h2>
          <p className="text-slate-600 mb-8 text-lg">
            Commencez par créer vos clients et produits pour gérer vos ventes.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href={createPageUrl("Clients")}>
              <Button className="bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg">
                <Users className="w-5 h-5 mr-2" />
                Créer un client
              </Button>
            </Link>
            <Link href={createPageUrl("Produits")}>
              <Button variant="outline" className="px-8 py-6 text-lg rounded-xl border-2">
                Gérer les produits
              </Button>
            </Link>
          </div>
        </div>
      </div>);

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
              Tableau de bord Ventes
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Vue d'ensemble de votre activité commerciale
            </p>
          </div>
          <Link href={createPageUrl("Documents")}>
            <Button className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white">
              <FileText className="w-4 h-4 mr-2" />
              Créer un devis
            </Button>
          </Link>
        </div>

        {/* Filtres */}
        <FiltresVentes
          filters={filters}
          setFilters={setFilters}
          factures={factures}
          clients={clients}
        />

        {/* Ligne 1 : Performance Commerciale */}
        <div>
          <h3 className={`text-sm font-semibold mb-3 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>Performance Commerciale</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard
              title="CA Période"
              value={formatCurrency(stats.ca_periode, config)}
              icon={DollarSign}
              gradient="from-blue-900 to-blue-700"
            />

            <KPICard
              title="Évolution CA"
              value={formatCurrency(stats.evolution_montant, config)}
              subtitle={`${stats.evolution_pourcent >= 0 ? '+' : ''}${stats.evolution_pourcent.toFixed(1)}% vs période précédente`}
              icon={stats.evolution_pourcent >= 0 ? TrendingUp : TrendingDown}
              gradient={stats.evolution_pourcent >= 0 ? "from-emerald-600 to-emerald-500" : "from-red-600 to-red-500"}
            />

            <KPICard
              title="Clients actifs"
              value={stats.nbClientsActifs}
              subtitle={`${stats.nbFactures} facture${stats.nbFactures > 1 ? 's' : ''}`}
              icon={Users}
              gradient="from-purple-600 to-purple-500"
            />

            <KPICard
              title="Taux de conversion"
              value={`${stats.tauxConversion.toFixed(1)}%`}
              subtitle={`${stats.devisConvertis} / ${stats.devisPeriode} devis`}
              icon={Target}
              gradient="from-indigo-600 to-indigo-500"
            />
          </div>
        </div>

        {/* Ligne 2 : Finances */}
        <div>
          <h3 className={`text-sm font-semibold mb-3 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>Finances</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard
              title="Montant en attente"
              value={formatCurrency(stats.ca_attente, config)}
              subtitle={`Payé: ${formatCurrency(stats.ca_paye, config)}`}
              icon={AlertCircle}
              gradient="from-amber-600 to-amber-500"
            />

            <KPICard
              title="Factures en retard"
              value={stats.facturesEnRetard}
              subtitle={stats.facturesEnRetard > 0 ? "Action requise" : "Aucun retard"}
              icon={stats.facturesEnRetard > 0 ? AlertCircle : FileText}
              gradient={stats.facturesEnRetard > 0 ? "from-red-600 to-red-500" : "from-slate-600 to-slate-500"}
            />

            <KPICard
              title="Devis en attente"
              value={stats.devisEnCours}
              subtitle="À suivre"
              icon={FileText}
              gradient="from-cyan-600 to-cyan-500"
            />

            <KPICard
              title="CA moyen/client"
              value={formatCurrency(
                stats.nbClientsActifs > 0 ? stats.ca_periode / stats.nbClientsActifs : 0,
                config
              )}
              subtitle={`${stats.nbClientsActifs} client${stats.nbClientsActifs > 1 ? 's' : ''}`}
              icon={BarChart3}
              gradient="from-teal-600 to-teal-500"
            />
          </div>
        </div>

        {stats.facturesEnRetard > 0 &&
          <div className={`rounded-xl p-4 flex items-center gap-3 transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-red-900/20 border border-red-700/50' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className={`font-medium transition-colors duration-300 ${
              isDarkMode ? 'text-red-400' : 'text-red-900'
            }`}>
              ⚠️ {stats.facturesEnRetard} facture(s) en retard de paiement
            </p>
          </div>
        }

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CAChart factures={factures} config={config} />
          </div>
          <div>
            <StatutDevis devis={devis} />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <TopProduits factures={facturesFiltrees} config={config} />
          <TopClients factures={facturesFiltrees} clients={clients} config={config} />
        </div>

        <FacturesEnAttente factures={facturesFiltrees} />
      </div>
    </div>);

}