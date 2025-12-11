'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

export default function QuickStatsWidgetLight({ 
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
      bg: 'from-blue-50 to-blue-100/50',
      border: 'border-blue-200',
      icon: 'bg-blue-500/10 text-blue-600',
      text: 'text-blue-600',
      gradient: 'from-blue-500/10',
    },
    green: {
      bg: 'from-emerald-50 to-emerald-100/50',
      border: 'border-emerald-200',
      icon: 'bg-emerald-500/10 text-emerald-600',
      text: 'text-emerald-600',
      gradient: 'from-emerald-500/10',
    },
    red: {
      bg: 'from-red-50 to-red-100/50',
      border: 'border-red-200',
      icon: 'bg-red-500/10 text-red-600',
      text: 'text-red-600',
      gradient: 'from-red-500/10',
    },
    purple: {
      bg: 'from-purple-50 to-purple-100/50',
      border: 'border-purple-200',
      icon: 'bg-purple-500/10 text-purple-600',
      text: 'text-purple-600',
      gradient: 'from-purple-500/10',
    },
    orange: {
      bg: 'from-orange-50 to-orange-100/50',
      border: 'border-orange-200',
      icon: 'bg-orange-500/10 text-orange-600',
      text: 'text-orange-600',
      gradient: 'from-orange-500/10',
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
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg bg-white/50 backdrop-blur-sm`}>
              {changeType === 'up' ? (
                <TrendingUp className="w-3 h-3 text-emerald-600" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-600" />
              )}
              <span className={`text-xs font-bold ${changeType === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                {change}
              </span>
            </div>
          )}
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-slate-700 mb-2">{title}</p>

        {/* Value */}
        <p className="text-3xl font-bold text-slate-800 mb-2 tracking-tight">
          {value}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <div className="flex items-center gap-2 text-slate-600">
            <span className="text-xs">{subtitle}</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
