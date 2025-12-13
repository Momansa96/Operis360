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
    facture: 'text-blue-600 bg-blue-500/10',
    vente: 'text-emerald-600 bg-emerald-500/10',
    paiement: 'text-purple-600 bg-purple-500/10',
    stock: 'text-orange-600 bg-orange-500/10',
    achat: 'text-red-600 bg-red-500/10',
  };
  return colors[type] || 'text-slate-600 bg-slate-500/10';
};

export default function ActivityFeedLight() {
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
    <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 shadow-xl h-full">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-pink-50" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Activité récente</h3>
            <p className="text-xs text-slate-600">Dernières 24 heures</p>
          </div>
        </div>

        {/* Activities list */}
        <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent pr-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 text-sm">Erreur lors du chargement des activités</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Aucune activité récente</p>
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
                  className="flex items-start gap-4 p-3 rounded-xl bg-white/80 backdrop-blur-sm border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all group cursor-pointer"
                >
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg ${colorClass} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {activity.title}
                      </p>
                      {activity.amount && (
                        <span className="text-xs font-bold text-emerald-600 whitespace-nowrap">
                          {parseFloat(activity.amount).toLocaleString('fr-FR')} FCFA
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mb-1 truncate">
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
          className="mt-4 w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-sm font-medium text-slate-700 hover:text-slate-900 transition-all"
        >
          Voir toutes les activités
        </motion.button>
      </div>
    </div>
  );
}
