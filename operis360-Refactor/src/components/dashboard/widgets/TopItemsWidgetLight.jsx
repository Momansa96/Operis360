'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Crown, TrendingUp, Star, Loader2 } from 'lucide-react';

export default function TopItemsWidgetLight({ title, type = 'products' }) {
  // Récupérer les données réelles depuis l'API appropriée
  const apiEndpoint = type === 'products' ? '/api/dashboard/top-products' : '/api/dashboard/top-clients';
  const dataKey = type === 'products' ? 'products' : 'clients';

  const { data, isLoading, error } = useQuery({
    queryKey: [`dashboard-top-${type}`],
    queryFn: async () => {
      const response = await fetch(apiEndpoint);
      if (!response.ok) {
        throw new Error(`Erreur lors de la récupération des ${type}`);
      }
      const result = await response.json();
      return result[dataKey] || [];
    },
    refetchInterval: 300000, // Rafraîchir toutes les 5 minutes
  });

  const items = data || [];

  const getRankColor = (rank) => {
    if (rank === 1) return 'from-yellow-400 to-amber-500';
    if (rank === 2) return 'from-slate-300 to-slate-400';
    if (rank === 3) return 'from-orange-400 to-orange-500';
    return 'from-slate-400 to-slate-500';
  };

  const getRankIcon = (rank) => {
    if (rank <= 3) return <Crown className="w-4 h-4" />;
    return <Star className="w-3 h-3" />;
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 shadow-xl h-full">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-orange-50" />
      <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">{title}</h3>
            <p className="text-xs text-slate-600">Top performances</p>
          </div>
        </div>

        {/* Items list */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 text-sm">Erreur lors du chargement</p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Aucune donnée disponible</p>
            </div>
          ) : (
            items.slice(0, 5).map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 4, scale: 1.02 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/80 backdrop-blur-sm border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all group cursor-pointer"
              >
                {/* Rank badge */}
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getRankColor(item.rank)} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                  <span className="text-white font-bold text-sm">
                    {item.rank <= 3 ? getRankIcon(item.rank) : item.rank}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate mb-1">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-600">
                      {parseFloat(item.value).toLocaleString('fr-FR')} FCFA
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-emerald-600 font-medium">
                      {item.change}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-16 h-1 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${100 - (item.rank - 1) * 15}%` }}
                    transition={{ delay: index * 0.1 + 0.3, duration: 0.8 }}
                    className={`h-full bg-gradient-to-r ${getRankColor(item.rank)}`}
                  />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
