'use client';

import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Download, TrendingDown, Truck, FileText } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import KPICard from "../components/dashboard/KPICard";
import EvolutionChart from "../components/dashboard/EvolutionChart";
import ClassificationABC from "../components/dashboard/ClassificationABC";
import TopFournisseurs from "../components/dashboard/TopFournisseurs";
import RepartitionCategorie from "../components/dashboard/RepartitionCategorie";
import Filtres from "../components/dashboard/Filtres";
import DepensesChart from "../components/achats/DepensesChart";
import TopFournisseursAchats from "../components/achats/TopFournisseursAchats";
import RepartitionCategorieAchats from "../components/achats/RepartitionCategorieAchats";
import FacturesFournisseursEnAttente from "../components/achats/FacturesFournisseursEnAttente";
import AlertesStock from "../components/achats/AlertesStock";
import AchatForm from "../components/achats/AchatForm";

export default function AchatsDepenses() {
  const { isDarkMode } = useTheme();
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    fournisseur: '',
    categorie: ''
  });
  const [showAchatForm, setShowAchatForm] = useState(false);

  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);

  const { data: session } = useSession();
  const user = session?.user;

  const { data: depenses = [], isLoading: loadingDepenses } = useQuery({
    queryKey: ['depenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Depense.filter({ created_by: user.id }, '-date');
    },
    enabled: !!user?.id,
  });

  const { data: achats, isLoading: loadingAchats } = useQuery({
    queryKey: ['achats', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.AchatFournisseur.filter({ created_by: user.id }, '-date_achat');
    },
    enabled: !!user?.id,
    initialData: []
  });

  const { data: fournisseurs } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn: () => base44.entities.Fournisseur.list(),
    initialData: []
  });

  const { data: produits } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list(),
    initialData: []
  });

  const toutesLesDepenses = useMemo(() => {
    const depensesSimples = depenses.map((d) => ({
      ...d,
      type: 'depense_simple',
      fournisseur_nom: d.fournisseur,
      montant_total: d.montant
    }));

    const depensesAchats = achats.map((a) => ({
      ...a,
      type: 'achat_fournisseur',
      date: a.date_achat,
      montant_total: a.montant_total || 0,
      fournisseur: a.fournisseur?.nom || '',
      fournisseur_nom: a.fournisseur?.nom || ''
    }));

    return [...depensesSimples, ...depensesAchats];
  }, [depenses, achats]);

  const filteredDepenses = useMemo(() => {
    return toutesLesDepenses.filter((d) => {
      // Filtre par date - Convertir en Date objects pour comparaison correcte
      let dateMatch = true;
      if (filters.startDate || filters.endDate) {
        const depenseDate = new Date(d.date);
        if (filters.startDate) {
          const startDate = new Date(filters.startDate);
          startDate.setHours(0, 0, 0, 0);
          dateMatch = dateMatch && depenseDate >= startDate;
        }
        if (filters.endDate) {
          const endDate = new Date(filters.endDate);
          endDate.setHours(23, 59, 59, 999);
          dateMatch = dateMatch && depenseDate <= endDate;
        }
      }

      const fournisseurMatch = !filters.fournisseur ||
                              d.fournisseur === filters.fournisseur ||
                              d.fournisseur_nom === filters.fournisseur;
      const categorieMatch = !filters.categorie || d.categorie === filters.categorie;

      return dateMatch && fournisseurMatch && categorieMatch;
    });
  }, [toutesLesDepenses, filters]);

  const stats = useMemo(() => {
    // KPIs globaux - toujours basés sur TOUTES les dépenses (non filtrées)
    const total = toutesLesDepenses.reduce((sum, d) => sum + (d.montant_total || d.montant || 0), 0);
    const nbFournisseurs = new Set(toutesLesDepenses.map((d) => d.fournisseur || d.fournisseur_nom)).size;

    const thisMonth = new Date().getMonth();
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
    const thisYear = new Date().getFullYear();
    const lastYear = thisMonth === 0 ? thisYear - 1 : thisYear;

    const depensesMoisActuel = toutesLesDepenses.filter((d) => {
      const date = new Date(d.date);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, d) => sum + (d.montant_total || d.montant || 0), 0);

    const depensesMoisPrecedent = toutesLesDepenses.filter((d) => {
      const date = new Date(d.date);
      return date.getMonth() === lastMonth && date.getFullYear() === lastYear;
    }).reduce((sum, d) => sum + (d.montant_total || d.montant || 0), 0);

    const evolution = depensesMoisPrecedent > 0 
      ? ((depensesMoisActuel - depensesMoisPrecedent) / depensesMoisPrecedent * 100).toFixed(1)
      : 0;

    // Calculer la dette des achats fournisseurs
    const detteAchats = achats.reduce((sum, a) => {
      const montantPaye = (a.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
      return sum + (a.montant_total - montantPaye);
    }, 0);

    // Calculer la dette des dépenses (depenses simples uniquement, pas les achats)
    const detteDepenses = depenses.reduce((sum, d) => {
      const montantPaye = (d.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
      return sum + (d.montant - montantPaye);
    }, 0);

    // Total à payer = dettes achats + dettes dépenses
    const total_a_payer = detteAchats + detteDepenses;

    // Calculer les dépenses en retard (date_echeance dépassée et non entièrement payées)
    const depensesEnRetard = depenses.filter((d) => {
      if (!d.date_echeance) return false;
      const montantPaye = (d.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
      const isPaye = montantPaye >= d.montant;
      return !isPaye && new Date(d.date_echeance) < new Date();
    }).length;

    const achatsEnRetard = 0; // TODO: Ajouter date_echeance au modèle AchatFournisseur

    const produitsAlerte = produits.filter((p) => (p.stock_actuel || p.stock || 0) <= (p.stock_minimum || 0)).length;

    return {
      total,
      nbFournisseurs,
      depensesMoisActuel,
      evolution: parseFloat(evolution),
      total_a_payer,
      detteAchats,
      detteDepenses,
      achatsEnRetard,
      depensesEnRetard,
      produitsAlerte,
      nbFournisseursActifs: fournisseurs.filter((f) => f.actif).length
    };
  }, [toutesLesDepenses, achats, produits, fournisseurs, depenses]);

  const exportToCSV = () => {
    // Fonction pour échapper correctement les valeurs CSV
    const escapeCSVValue = (value) => {
      if (value === null || value === undefined) return '';
      
      const stringValue = String(value);
      
      // Si la valeur contient des virgules, guillemets, retours à la ligne, on l'entoure de guillemets
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        // Échapper les guillemets en les doublant
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      
      return stringValue;
    };

    // En-têtes du CSV
    const headers = ['Type', 'Date', 'Fournisseur', 'Montant', 'Catégorie', 'Référence'];
    
    // Données du CSV
    const rows = filteredDepenses.map((d) => {
      return [
        escapeCSVValue(d.type === 'depense_simple' ? 'Dépense' : 'Achat Fournisseur'),
        escapeCSVValue(d.date || ''),
        escapeCSVValue(d.fournisseur || d.fournisseur_nom || ''),
        escapeCSVValue(d.montant_total || d.montant || 0),
        escapeCSVValue(d.categorie || ''),
        escapeCSVValue(d.reference || d.numero_facture || '')
      ];
    });

    // Construction du contenu CSV
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(','))
    ].join('\n');

    // Ajout du BOM UTF-8 pour une meilleure compatibilité avec Excel
    const BOM = '\ufeff';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `achats_depenses_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const isLoading = loadingDepenses || loadingAchats;

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-slate-50'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
          isDarkMode ? 'border-orange-400' : 'border-orange-600'
        }`}></div>
      </div>
    );
  }

  if (toutesLesDepenses.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <TrendingDown className="w-12 h-12 text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Tableau de bord Achats & Dépenses
          </h2>
          <p className="text-slate-600 mb-8 text-lg">
            Commencez par enregistrer vos achats et dépenses pour visualiser vos statistiques.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href={createPageUrl("Import")}>
              <Button className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg">
                <FileText className="w-5 h-5 mr-2" />
                Enregistrer des dépenses
              </Button>
            </Link>
            <Link href={createPageUrl("Fournisseurs")}>
              <Button variant="outline" className="border-orange-600 text-orange-600 hover:bg-orange-50 px-8 py-6 text-lg rounded-xl">
                <Truck className="w-5 h-5 mr-2" />
                Gérer les fournisseurs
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
              Tableau de bord Achats & Dépenses
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Vue complète de vos achats et dépenses
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={exportToCSV}
              variant="outline"
              className="border-orange-600 text-orange-600 hover:bg-orange-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Exporter
            </Button>
            {/* TODO: Réactiver après discussion client
            <Button
              onClick={() => setShowAchatForm(true)}
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
            >
              <Truck className="w-4 h-4 mr-2" />
              Facture fournisseur
            </Button>
            */}
            <Link href={createPageUrl("Import")}>
              <Button className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white">
                <FileText className="w-4 h-4 mr-2" />
                Enregistrer dépense
              </Button>
            </Link>
          </div>
        </div>

        <Filtres filters={filters} setFilters={setFilters} depenses={toutesLesDepenses} />

        {showAchatForm && (
          <AchatForm
            achat={null}
            fournisseurs={fournisseurs}
            produits={produits}
            onCancel={() => setShowAchatForm(false)}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Total dépenses"
            value={formatMontant(stats.total)}
            trend={`${stats.evolution > 0 ? '+' : ''}${stats.evolution}%`}
            trendUp={stats.evolution > 0}
            icon={TrendingDown}
            gradient="from-orange-600 to-orange-500"
          />
          <KPICard
            title="Dépenses ce mois"
            value={formatMontant(stats.depensesMoisActuel)}
            icon={FileText}
            gradient="from-blue-900 to-blue-700"
          />
          <KPICard
            title="À payer fournisseurs"
            value={formatMontant(stats.total_a_payer)}
            icon={TrendingDown}
            gradient="from-red-600 to-red-500"
          />
          <KPICard
            title="Fournisseurs"
            value={`${stats.nbFournisseurs} / ${stats.nbFournisseursActifs}`}
            icon={Truck}
            gradient="from-purple-600 to-purple-500"
          />
        </div>

        {stats.achatsEnRetard > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-red-600" />
            <p className="text-red-900 font-medium">
              {stats.achatsEnRetard} facture(s) fournisseur en retard de paiement
            </p>
          </div>
        )}

        {stats.produitsAlerte > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
            <TrendingDown className="w-5 h-5 text-amber-600" />
            <p className="text-amber-900 font-medium">
              {stats.produitsAlerte} produit(s) en alerte stock
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EvolutionChart depenses={filteredDepenses} config={config} />
          </div>
          <div>
            <ClassificationABC depenses={filteredDepenses} config={config} />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <TopFournisseurs depenses={filteredDepenses} config={config} />
          <RepartitionCategorie depenses={filteredDepenses} config={config} />
        </div>

        {achats.length > 0 && (
          <>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <DepensesChart achats={achats} config={config} />
              </div>
              <div>
                <AlertesStock produits={produits} />
              </div>
            </div>

            <FacturesFournisseursEnAttente achats={achats} config={config} />
          </>
        )}
      </div>
    </div>
  );
}