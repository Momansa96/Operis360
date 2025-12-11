'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

export default function QuickStatsWidget({ 
  title, 
  value, 
  change, 
  changeType = 'up', 
  icon: Icon,
  color = 'blue',
  subtitle,
  onClick 
}) {
  const colorClasses = {
    blue: {
      bg: 'from-blue-500/20 to-blue-600/10',
      border: 'border-blue-400/30',
      icon: 'bg-blue-500/20 text-blue-400',
      text: 'text-blue-400',
      gradient: 'from-blue-600/20',
    },
    green: {
      bg: 'from-emerald-500/20 to-emerald-600/10',
      border: 'border-emerald-400/30',
      icon: 'bg-emerald-500/20 text-emerald-400',
      text: 'text-emerald-400',
      gradient: 'from-emerald-600/20',
    },
    red: {
      bg: 'from-red-500/20 to-red-600/10',
      border: 'border-red-400/30',
      icon: 'bg-red-500/20 text-red-400',
      text: 'text-red-400',
      gradient: 'from-red-600/20',
    },
    purple: {
      bg: 'from-purple-500/20 to-purple-600/10',
      border: 'border-purple-400/30',
      icon: 'bg-purple-500/20 text-purple-400',
      text: 'text-purple-400',
      gradient: 'from-purple-600/20',
    },
    orange: {
      bg: 'from-orange-500/20 to-orange-600/10',
      border: 'border-orange-400/30',
      icon: 'bg-orange-500/20 text-orange-400',
      text: 'text-orange-400',
      gradient: 'from-orange-600/20',
    },
  };

  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${colors.bg} backdrop-blur-sm border ${colors.border} p-5 cursor-pointer group shadow-lg hover:shadow-xl transition-all`}
      onClick={onClick}
    >
      {/* Animated background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      
      {/* Glow effect */}
      <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${colors.gradient} rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity`} />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl ${colors.icon} flex items-center justify-center transition-transform group-hover:scale-110`}>
            <Icon className="w-6 h-6" />
          </div>
          
          {change && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 backdrop-blur-sm`}>
              {changeType === 'up' ? (
                <TrendingUp className="w-3 h-3 text-emerald-400" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-400" />
              )}
              <span className={`text-xs font-bold ${changeType === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
                {change}
              </span>
            </div>
          )}
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-slate-300 mb-2">{title}</p>

        {/* Value */}
        <p className="text-3xl font-bold text-white mb-2 tracking-tight">
          {value}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <div className="flex items-center gap-2 text-slate-400">
            <span className="text-xs">{subtitle}</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
