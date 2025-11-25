'use client';

import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, DollarSign, Users, FileText, AlertCircle, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import KPICard from "../components/dashboard/KPICard";
import CAChart from "../components/ventes/CAChart";
import TopProduits from "../components/ventes/TopProduits";
import TopClients from "../components/ventes/TopClients";
import FacturesEnAttente from "../components/ventes/FacturesEnAttente";
import StatutDevis from "../components/ventes/StatutDevis";

export default function VentesDashboard() {
  const config = useAppConfig();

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

  const stats = useMemo(() => {
    const ca_total = factures.reduce((sum, f) => sum + (f.montant_total || 0), 0);
    const ca_paye = factures.reduce((sum, f) => sum + (f.montant_paye || 0), 0);
    const ca_attente = ca_total - ca_paye;

    const facturesEnRetard = factures.filter((f) => {
      if (f.statut === 'payee' || f.statut === 'Payée') return false;
      return new Date(f.date_echeance) < new Date();
    }).length;

    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const ca_mois = factures.filter((f) => {
      const date = new Date(f.date_emission);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, f) => sum + (f.montant_total || 0), 0);

    const devisEnCours = devis.filter((d) => d.statut === 'Envoyé' || d.statut === 'Brouillon' || d.statut === 'Accepté').length;

    return {
      ca_total,
      ca_paye,
      ca_attente,
      ca_mois,
      facturesEnRetard,
      devisEnCours,
      nbClients: clients.length,
      nbFactures: factures.length
    };
  }, [factures, clients, devis]);

  const isLoading = loadingFactures || loadingClients || loadingDevis;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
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
    <div className="bg-slate-300 p-4 md:p-8 from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Tableau de bord Ventes
            </h1>
            <p className="text-slate-600">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="CA Total"
            value={formatCurrency(stats.ca_total, config)}
            icon={DollarSign}
            gradient="from-blue-900 to-blue-700" />

          <KPICard
            title="CA ce mois"
            value={formatCurrency(stats.ca_mois, config)}
            icon={TrendingUp}
            gradient="from-emerald-600 to-emerald-500" />

          <KPICard
            title="En attente"
            value={formatCurrency(stats.ca_attente, config)}
            icon={AlertCircle}
            gradient="from-amber-600 to-amber-500" />

          <KPICard
            title="Clients actifs"
            value={stats.nbClients}
            icon={Users}
            gradient="from-purple-600 to-purple-500" />

        </div>

        {stats.facturesEnRetard > 0 &&
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-900 font-medium">
              {stats.facturesEnRetard} facture(s) en retard de paiement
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
          <TopProduits factures={factures} config={config} />
          <TopClients factures={factures} clients={clients} config={config} />
        </div>

        <FacturesEnAttente factures={factures} />
      </div>
    </div>);

}