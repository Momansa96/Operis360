'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { 
  FileText, 
  ShoppingCart, 
  DollarSign, 
  Package, 
  TrendingUp,
  Clock,
  Circle,
  Loader2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

const getActivityIcon = (type) => {
  const icons = {
    facture: FileText,
    vente: ShoppingCart,
    paiement: DollarSign,
    stock: Package,
    achat: TrendingUp,
  };
  return icons[type] || FileText;
};

const getActivityColor = (type) => {
  const colors = {
    facture: 'text-blue-400 bg-blue-500/20',
    vente: 'text-emerald-400 bg-emerald-500/20',
    paiement: 'text-purple-400 bg-purple-500/20',
    stock: 'text-orange-400 bg-orange-500/20',
    achat: 'text-red-400 bg-red-500/20',
  };
  return colors[type] || 'text-slate-400 bg-slate-500/20';
};

export default function ActivityFeed() {
  // Récupérer les activités réelles depuis l'API
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/activity');
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des activités');
      }
      const result = await response.json();
      return result.activities || [];
    },
    refetchInterval: 60000, // Rafraîchir toutes les minutes
  });

  const activities = data || [];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 shadow-2xl border border-slate-700/50 h-full">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-pink-600/10" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center backdrop-blur-sm">
            <Clock className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Activité récente</h3>
            <p className="text-xs text-slate-400">Dernières 24 heures</p>
          </div>
        </div>

        {/* Activities list */}
        <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent pr-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-400 text-sm">Erreur lors du chargement des activités</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">Aucune activité récente</p>
            </div>
          ) : (
            activities.map((activity, index) => {
              const Icon = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              const activityTime = new Date(activity.time);

              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 4 }}
                  className="flex items-start gap-4 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-slate-700/30 hover:border-slate-600/50 transition-all group cursor-pointer"
                >
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg ${colorClass} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-white truncate">
                        {activity.title}
                      </p>
                      {activity.amount && (
                        <span className="text-xs font-bold text-emerald-400 whitespace-nowrap">
                          {parseFloat(activity.amount).toLocaleString('fr-FR')} FCFA
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mb-1 truncate">
                      {activity.description}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Circle className="w-2 h-2 fill-current" />
                      <span>
                        {formatDistanceToNow(activityTime, { addSuffix: true, locale: fr })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* View all button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-4 w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-700/30 text-sm font-medium text-slate-300 hover:text-white transition-all"
        >
          Voir toutes les activités
        </motion.button>
      </div>
    </div>
  );
}
