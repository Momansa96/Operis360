'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp } from 'lucide-react';

export default function RadialGoalWidgetLight({ 
  title = "Objectif mensuel",
  current = 0,
  target = 100,
  unit = "FCFA",
  color = 'blue'
}) {
  const percentage = Math.min((current / target) * 100, 100);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const colorConfig = {
    blue: {
      gradient: 'from-blue-50 to-blue-100/50',
      stroke: '#3b82f6',
      glow: 'shadow-blue-500/30',
      border: 'border-blue-200',
    },
    green: {
      gradient: 'from-emerald-50 to-emerald-100/50',
      stroke: '#10b981',
      glow: 'shadow-emerald-500/30',
      border: 'border-emerald-200',
    },
    purple: {
      gradient: 'from-purple-50 to-purple-100/50',
      stroke: '#a855f7',
      glow: 'shadow-purple-500/30',
      border: 'border-purple-200',
    },
    orange: {
      gradient: 'from-orange-50 to-orange-100/50',
      stroke: '#f97316',
      glow: 'shadow-orange-500/30',
      border: 'border-orange-200',
    },
  };

  const config = colorConfig[color] || colorConfig.blue;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${config.gradient} backdrop-blur-sm border ${config.border} p-6 shadow-lg group`}
    >
      {/* Glow effect */}
      <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-white/30 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center">
            <Target className="w-4 h-4 text-slate-700" />
          </div>
          <p className="text-sm font-medium text-slate-700">{title}</p>
        </div>

        {/* Radial progress */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <svg className="w-32 h-32 transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="64"
                cy="64"
                r="45"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="8"
                fill="none"
              />
              {/* Progress circle */}
              <motion.circle
                cx="64"
                cy="64"
                r="45"
                stroke={config.stroke}
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                style={{
                  strokeDasharray: circumference,
                  filter: `drop-shadow(0 0 6px ${config.stroke}80)`
                }}
              />
            </svg>

            {/* Center percentage */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
                className="text-3xl font-bold text-slate-800"
              >
                {Math.round(percentage) || 0}%
              </motion.span>
              <span className="text-xs text-slate-600">atteint</span>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 w-full space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">Actuel</span>
              <span className="text-sm font-bold text-slate-800">{current.toLocaleString()} {unit}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">Objectif</span>
              <span className="text-sm font-bold text-slate-700">{target.toLocaleString()} {unit}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-xs text-slate-600">Reste</span>
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-600" />
                <span className="text-sm font-bold text-emerald-600">{Math.max(0, target - current).toLocaleString()} {unit}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
