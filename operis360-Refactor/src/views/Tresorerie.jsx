'use client';

import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { TrendingUp, TrendingDown, Wallet, Calendar, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

import KPICard from "../components/dashboard/KPICard";
import TresorerieChart from "../components/finances/TresorerieChart";
import RecettesDepensesChart from "../components/finances/RecettesDepensesChart";
import FluxTresorerie from "../components/finances/FluxTresorerie";

export default function Tresorerie() {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);

  const { data: paiementsClients, isLoading: loadingPaiements } = useQuery({
    queryKey: ['paiements'],
    queryFn: () => base44.entities.Paiement.list('-date_paiement'),
    initialData: [],
  });

  const { data: paiementsFournisseurs, isLoading: loadingPaiementsFournisseurs } = useQuery({
    queryKey: ['paiements_fournisseurs'],
    queryFn: () => base44.entities.PaiementFournisseur.list('-date_paiement'),
    initialData: [],
  });

  const { data: factures } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list(),
    initialData: [],
  });

  const { data: achats } = useQuery({
    queryKey: ['achats'],
    queryFn: () => base44.entities.AchatFournisseur.list(),
    initialData: [],
  });

  const { data: user } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me()
  });

  const { data: depenses } = useQuery({
    queryKey: ['depenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Depense.filter({ created_by: user.id }, '-date');
    },
    enabled: !!user?.id,
    initialData: [],
  });

  const stats = useMemo(() => {
    const totalRecettes = paiementsClients.reduce((sum, p) => sum + p.montant, 0);
    const totalDepenses = paiementsFournisseurs.reduce((sum, p) => sum + p.montant, 0);
    const solde = totalRecettes - totalDepenses;

    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    
    const recettesMois = paiementsClients.filter(p => {
      const date = new Date(p.date_paiement);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, p) => sum + p.montant, 0);
    
    const depensesMois = paiementsFournisseurs.filter(p => {
      const date = new Date(p.date_paiement);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    }).reduce((sum, p) => sum + p.montant, 0);

    const aRecevoir = factures.reduce((sum, f) => 
      sum + (f.montant_ttc - (f.montant_paye || 0)), 0
    );
    
    const aPayer = achats.reduce((sum, a) => 
      sum + (a.montant_ttc - (a.montant_paye || 0)), 0
    );

    const soldePrevisionnel = solde + aRecevoir - aPayer;

    return {
      totalRecettes,
      totalDepenses,
      solde,
      recettesMois,
      depensesMois,
      soldeMois: recettesMois - depensesMois,
      aRecevoir,
      aPayer,
      soldePrevisionnel
    };
  }, [paiementsClients, paiementsFournisseurs, factures, achats]);

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Référence', 'Description', 'Recettes', 'Dépenses'];
    
    const lignesRecettes = paiementsClients.map(p => [
      p.date_paiement,
      'Recette',
      p.numero_facture,
      p.client_nom,
      p.montant,
      ''
    ]);
    
    const lignesDepenses = paiementsFournisseurs.map(p => [
      p.date_paiement,
      'Dépense',
      p.numero_facture,
      p.fournisseur_nom,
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
              Suivi de vos flux financiers en temps réel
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
      </div>
    </div>
  );
}