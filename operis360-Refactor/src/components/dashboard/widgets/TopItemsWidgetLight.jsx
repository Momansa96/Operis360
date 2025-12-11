'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Crown, TrendingUp, Star } from 'lucide-react';

export default function TopItemsWidgetLight({ title, items = [], type = 'products' }) {
  // Sample data if none provided
  const sampleItems = items.length > 0 ? items : [
    { id: 1, name: 'Produit Premium A', value: '125,000', change: '+12%', rank: 1 },
    { id: 2, name: 'Service Expert B', value: '98,500', change: '+8%', rank: 2 },
    { id: 3, name: 'Pack Business C', value: '87,300', change: '+5%', rank: 3 },
    { id: 4, name: 'Solution Pro D', value: '76,200', change: '+3%', rank: 4 },
    { id: 5, name: 'Kit Starter E', value: '65,100', change: '+2%', rank: 5 },
  ];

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
          {sampleItems.map((item, index) => (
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
                    {item.value} FCFA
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
          ))}
        </div>
      </div>
    </div>
  );
}
