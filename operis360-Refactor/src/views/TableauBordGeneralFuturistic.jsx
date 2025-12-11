'use client';

import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  DollarSign, 
  Activity, 
  Target,
  Users,
  Package,
  ShoppingCart,
  Truck,
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  Zap
} from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";

// Import des nouveaux composants futuristes
import FuturisticKPICard from "../components/dashboard/FuturisticKPICard";
import FuturisticAreaChart from "../components/dashboard/FuturisticAreaChart";
import FuturisticDonutChart from "../components/dashboard/FuturisticDonutChart";

export default function TableauBordGeneralFuturistic() {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const { data: session } = useSession();
  const user = session?.user;

  const [selectedDate, setSelectedDate] = useState(new Date());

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

  // Calculs des stats
  const stats = useMemo(() => {
    const ca_total = factures.reduce((sum, f) => sum + (f.montant_total || 0), 0);
    const ca_paye = factures.reduce((sum, f) => sum + (f.montant_paye || 0), 0);
    
    const total_depenses = depenses.reduce((sum, d) => sum + (d.montant || 0), 0);
    const total_achats = achats.reduce((sum, a) => sum + (a.montant_total || 0), 0);
    
    const solde_tresorerie = ca_paye - total_achats;
    const resultat_net = ca_total - total_depenses;
    const taux_marge = ca_total > 0 ? ((resultat_net / ca_total) * 100) : 0;

    return {
      ca_total,
      ca_paye,
      total_depenses,
      solde_tresorerie,
      resultat_net,
      taux_marge,
      nbClients: clients.length,
      nbFournisseurs: fournisseurs.length,
      nbProduits: produits.filter(p => p.actif).length,
      nbFactures: factures.length
    };
  }, [factures, achats, depenses, clients, fournisseurs, produits]);

  // Données pour le graphique CA
  const caChartData = useMemo(() => {
    const monthlyData = {};
    factures.forEach(f => {
      const month = format(new Date(f.date_emission), 'MMM yyyy', { locale: fr });
      monthlyData[month] = (monthlyData[month] || 0) + (f.montant_total || 0);
    });
    
    return {
      categories: Object.keys(monthlyData).slice(-6),
      data: Object.values(monthlyData).slice(-6)
    };
  }, [factures]);

  // Données pour le donut des dépenses
  const depensesDonutData = useMemo(() => {
    const categoryData = {};
    depenses.forEach(d => {
      const cat = d.categorie || 'Autres';
      categoryData[cat] = (categoryData[cat] || 0) + (d.montant || 0);
    });
    
    return {
      labels: Object.keys(categoryData),
      data: Object.values(categoryData)
    };
  }, [depenses]);

  // Calendrier
  const calendarDays = useMemo(() => {
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    return eachDayOfInterval({ start, end });
  }, [selectedDate]);

  if (loadingFactures) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50/30 to-pink-50/30 p-4 md:p-8">
      
      {/* Particules de fond animées */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [-20, -100],
              x: [0, Math.random() * 100 - 50],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 5
            }}
            className="absolute bottom-0 w-2 h-2 bg-red-500/30 rounded-full"
            style={{ left: `${Math.random() * 100}%` }}
          />
        ))}
      </div>

      <div className="max-w-[1600px] mx-auto space-y-8 relative z-10">
        
        {/* Header Futuriste */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-pink-500/10 to-purple-500/10 rounded-3xl blur-3xl" />
          
          <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/50">
            <div className="flex items-center justify-between flex-wrap gap-6">
              <div className="flex items-center gap-4">
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="w-16 h-16 bg-gradient-to-br from-red-500 via-pink-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-red-500/50"
                >
                  <Sparkles className="w-8 h-8 text-white" />
                </motion.div>
                
                <div>
                  <h1 className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 mb-2">
                    Dashboard Futuriste
                  </h1>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="w-4 h-4" />
                    <p className="text-sm font-semibold">
                      {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Statut en temps réel */}
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full shadow-lg"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-3 h-3 bg-white rounded-full"
                />
                <span className="text-white font-bold text-sm">Système Actif</span>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* KPIs Principaux Futuristes */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <FuturisticKPICard
            title="Chiffre d'Affaires"
            value={formatMontant(stats.ca_total)}
            icon={DollarSign}
            color="green"
            percentage={75}
            trend="up"
            subtitle={`${stats.nbFactures} factures`}
          />
          
          <FuturisticKPICard
            title="Trésorerie"
            value={formatMontant(stats.solde_tresorerie)}
            icon={Activity}
            color="blue"
            percentage={stats.solde_tresorerie >= 0 ? 60 : 40}
            trend={stats.solde_tresorerie >= 0 ? "up" : "down"}
            subtitle="Liquidités"
          />
          
          <FuturisticKPICard
            title="Résultat Net"
            value={formatMontant(stats.resultat_net)}
            icon={TrendingUp}
            color="purple"
            percentage={stats.resultat_net >= 0 ? 80 : 30}
            trend={stats.resultat_net >= 0 ? "up" : "down"}
            subtitle="Bénéfice"
          />
          
          <FuturisticKPICard
            title="Taux de Marge"
            value={`${stats.taux_marge.toFixed(1)}%`}
            icon={Target}
            color="orange"
            percentage={stats.taux_marge}
            trend="up"
            subtitle="Rentabilité"
          />
        </motion.div>

        {/* Graphiques et Calendrier */}
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Graphique CA */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <FuturisticAreaChart
              title="Évolution du Chiffre d'Affaires"
              subtitle="6 derniers mois"
              data={caChartData.data}
              categories={caChartData.categories}
              color="#ef4444"
            />
          </motion.div>

          {/* Calendrier Moderne */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 rounded-3xl blur-2xl transition-all duration-500 -z-10" />
            
            <div className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black text-slate-900">
                  Calendrier
                </h3>
                <CalendarIcon className="w-6 h-6 text-red-500" />
              </div>

              <div className="text-center mb-4">
                <p className="text-3xl font-black text-red-600">
                  {format(selectedDate, 'd')}
                </p>
                <p className="text-sm text-slate-600 font-semibold">
                  {format(selectedDate, 'MMMM yyyy', { locale: fr })}
                </p>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-2">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
                  <div key={i} className="text-center text-xs font-bold text-slate-500">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((day, i) => {
                  const isToday = isSameDay(day, new Date());
                  const isSelected = isSameDay(day, selectedDate);
                  
                  return (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedDate(day)}
                      className={`
                        aspect-square rounded-xl text-sm font-semibold transition-all
                        ${isToday 
                          ? 'bg-gradient-to-br from-red-500 to-pink-600 text-white shadow-lg' 
                          : isSelected
                          ? 'bg-red-100 text-red-600'
                          : 'hover:bg-slate-100 text-slate-700'
                        }
                      `}
                    >
                      {format(day, 'd')}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Graphique Donut + Stats */}
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Donut Chart */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2"
          >
            <FuturisticDonutChart
              title="Répartition des Dépenses"
              subtitle="Par catégorie"
              data={depensesDonutData.data}
              labels={depensesDonutData.labels}
            />
          </motion.div>

          {/* Stats Secondaires */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-4"
          >
            {[
              { icon: Users, label: 'Clients', value: stats.nbClients, color: 'from-blue-500 to-cyan-500' },
              { icon: Truck, label: 'Fournisseurs', value: stats.nbFournisseurs, color: 'from-orange-500 to-amber-500' },
              { icon: Package, label: 'Produits', value: stats.nbProduits, color: 'from-green-500 to-emerald-500' },
              { icon: ShoppingCart, label: 'Factures', value: stats.nbFactures, color: 'from-purple-500 to-violet-500' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05, x: 10 }}
                className="group relative"
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-20 rounded-2xl blur-xl transition-all duration-300`} />
                
                <div className="relative bg-white rounded-2xl p-4 shadow-lg border border-slate-100 flex items-center gap-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-600 mb-1">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-black text-slate-900">
                      {stat.value}
                    </p>
                  </div>

                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className={`w-2 h-2 bg-gradient-to-r ${stat.color} rounded-full`}
                  />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Footer avec effet */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center py-8"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center gap-2 text-slate-500"
          >
            <Zap className="w-5 h-5 text-red-500" />
            <p className="text-sm font-semibold">Propulsé par Operis360</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
