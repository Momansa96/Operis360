'use client';

import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { TrendingDown, DollarSign, Truck, FileText, AlertCircle, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { useAppConfig } from "../components/utils/CurrencyFormatter";

import KPICard from "../components/dashboard/KPICard";
import DepensesChart from "../components/achats/DepensesChart";
import TopFournisseursAchats from "../components/achats/TopFournisseursAchats";
import RepartitionCategorieAchats from "../components/achats/RepartitionCategorieAchats";
import FacturesFournisseursEnAttente from "../components/achats/FacturesFournisseursEnAttente";
import AlertesStock from "../components/achats/AlertesStock";

export default function AchatsDashboard() {
  const config = useAppConfig();
  const { isDarkMode } = useTheme();

  const { data: achats, isLoading: loadingAchats } = useQuery({
    queryKey: ['achats'],
    queryFn: () => base44.entities.AchatFournisseur.list('-date_achat'),
    initialData: [],
  });

  const { data: fournisseurs, isLoading: loadingFournisseurs } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn: () => base44.entities.Fournisseur.list(),
    initialData: [],
  });

  const { data: produits, isLoading: loadingProduits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list(),
    initialData: [],
  });

  const stats = useMemo(() => {
    const total_achats = achats.reduce((sum, a) => sum + (a.montant_total || 0), 0);

    // Calculer montant payé à partir de la relation paiements
    const total_paye = achats.reduce((sum, a) => {
      const montantPaye = (a.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
      return sum + montantPaye;
    }, 0);

    const total_a_payer = total_achats - total_paye;

    // TODO: Utiliser date_echeance et statut_paiement quand ils seront ajoutés au schema
    const achatsEnRetard = 0; // Temporaire

    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const achats_mois = achats.filter(a => {
      const date = new Date(a.date_achat);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, a) => sum + (a.montant_total || 0), 0);

    const produitsAlerte = produits.filter(p => (p.stock_actuel || p.stock || 0) <= (p.stock_minimum || 0)).length;

    return {
      total_achats,
      total_paye,
      total_a_payer,
      achats_mois,
      achatsEnRetard,
      nbFournisseurs: fournisseurs.filter(f => f.actif).length,
      produitsAlerte
    };
  }, [achats, fournisseurs, produits]);

  const isLoading = loadingAchats || loadingFournisseurs || loadingProduits;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (achats.length === 0 && fournisseurs.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Module Achats / Fournisseurs
          </h2>
          <p className="text-slate-600 mb-8 text-lg">
            Commencez par créer vos fournisseurs pour gérer vos achats.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href={createPageUrl("Fournisseurs")}>
              <Button className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg">
                <Truck className="w-5 h-5 mr-2" />
                Créer un fournisseur
              </Button>
            </Link>
          </div>
        </div>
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
              Tableau de bord Achats
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Vue d'ensemble de vos achats et fournisseurs
            </p>
          </div>
          <Link href={createPageUrl("AchatsFournisseurs")}>
            <Button className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white">
              <FileText className="w-4 h-4 mr-2" />
              Nouvelle facture fournisseur
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Total achats"
            value={`${stats.total_achats.toLocaleString('fr-FR')} €`}
            icon={DollarSign}
            gradient="from-orange-600 to-orange-500"
          />
          <KPICard
            title="Achats ce mois"
            value={`${stats.achats_mois.toLocaleString('fr-FR')} €`}
            icon={TrendingDown}
            gradient="from-blue-900 to-blue-700"
          />
          <KPICard
            title="À payer"
            value={`${stats.total_a_payer.toLocaleString('fr-FR')} €`}
            icon={AlertCircle}
            gradient="from-red-600 to-red-500"
          />
          <KPICard
            title="Fournisseurs actifs"
            value={stats.nbFournisseurs}
            icon={Truck}
            gradient="from-purple-600 to-purple-500"
          />
        </div>

        {stats.achatsEnRetard > 0 && (
          <div className={`rounded-xl p-4 flex items-center gap-3 transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-red-900/20 border border-red-700/50' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className={`font-medium transition-colors duration-300 ${
              isDarkMode ? 'text-red-400' : 'text-red-900'
            }`}>
              {stats.achatsEnRetard} facture(s) fournisseur en retard de paiement
            </p>
          </div>
        )}

        {stats.produitsAlerte > 0 && (
          <div className={`rounded-xl p-4 flex items-center gap-3 transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-amber-900/20 border border-amber-700/50' 
              : 'bg-amber-50 border border-amber-200'
          }`}>
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <p className={`font-medium transition-colors duration-300 ${
              isDarkMode ? 'text-amber-400' : 'text-amber-900'
            }`}>
              {stats.produitsAlerte} produit(s) en alerte stock (niveau minimum atteint)
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <DepensesChart achats={achats} config={config} />
          </div>
          <div>
            <AlertesStock produits={produits} />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <TopFournisseursAchats achats={achats} />
          <RepartitionCategorieAchats achats={achats} config={config} />
        </div>

        <FacturesFournisseursEnAttente achats={achats} />
      </div>
    </div>
  );
}