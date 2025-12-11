'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const FuturisticKPICard = ({ 
  title, 
  value, 
  icon: Icon, 
  color = "red", 
  percentage = 0,
  trend = "up",
  subtitle = ""
}) => {
  // Couleurs pour chaque thème
  const colorMap = {
    red: {
      gradient: 'from-red-500 via-rose-500 to-pink-600',
      glow: 'shadow-red-500/50',
      bg: 'from-red-50 to-rose-50',
      text: 'text-red-600',
      circle: '#ef4444',
      trail: '#fecaca'
    },
    blue: {
      gradient: 'from-blue-500 via-cyan-500 to-blue-600',
      glow: 'shadow-blue-500/50',
      bg: 'from-blue-50 to-cyan-50',
      text: 'text-blue-600',
      circle: '#3b82f6',
      trail: '#bfdbfe'
    },
    green: {
      gradient: 'from-green-500 via-emerald-500 to-teal-600',
      glow: 'shadow-green-500/50',
      bg: 'from-green-50 to-emerald-50',
      text: 'text-green-600',
      circle: '#22c55e',
      trail: '#bbf7d0'
    },
    purple: {
      gradient: 'from-purple-500 via-violet-500 to-purple-600',
      glow: 'shadow-purple-500/50',
      bg: 'from-purple-50 to-violet-50',
      text: 'text-purple-600',
      circle: '#a855f7',
      trail: '#e9d5ff'
    },
    orange: {
      gradient: 'from-orange-500 via-amber-500 to-orange-600',
      glow: 'shadow-orange-500/50',
      bg: 'from-orange-50 to-amber-50',
      text: 'text-orange-600',
      circle: '#f97316',
      trail: '#fed7aa'
    }
  };

  const colors = colorMap[color] || colorMap.red;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        y: -8,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
      }}
      transition={{ duration: 0.3 }}
      className="group relative"
    >
      {/* Effet de glow au hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-20 rounded-3xl blur-xl transition-all duration-500 -z-10`} />
      
      {/* Carte principale */}
      <div className={`relative bg-gradient-to-br ${colors.bg} rounded-3xl p-6 border border-white/50 backdrop-blur-sm overflow-hidden shadow-xl transition-all duration-300`}>
        
        {/* Effet de lumière animé en arrière-plan */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors.gradient} rounded-full blur-3xl opacity-30`}
        />

        <div className="relative z-10">
          {/* Header avec icône et progress circulaire */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colors.gradient} ${colors.glow} shadow-2xl flex items-center justify-center`}
              >
                <Icon className="w-7 h-7 text-white" />
              </motion.div>
              
              <div>
                <p className="text-sm font-semibold text-slate-600">{title}</p>
                {subtitle && (
                  <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
                )}
              </div>
            </div>

            {/* Progress circulaire */}
            <div className="w-16 h-16">
              <CircularProgressbar
                value={percentage}
                text={`${Math.round(percentage)}%`}
                styles={buildStyles({
                  pathColor: colors.circle,
                  textColor: colors.circle,
                  trailColor: colors.trail,
                  pathTransitionDuration: 1.5,
                  textSize: '24px',
                  strokeLinecap: 'round'
                })}
              />
            </div>
          </div>

          {/* Valeur principale */}
          <div className="mt-4">
            <motion.h3 
              className={`text-4xl font-black ${colors.text} mb-2`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              {value}
            </motion.h3>

            {/* Indicateur de tendance */}
            {trend && (
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={{ 
                    y: trend === "up" ? [-2, 2, -2] : [2, -2, 2]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className={`w-2 h-2 rounded-full ${
                    trend === "up" ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
                <span className={`text-xs font-semibold ${
                  trend === "up" ? 'text-green-600' : 'text-red-600'
                }`}>
                  {trend === "up" ? '↗ En hausse' : '↘ En baisse'}
                </span>
              </div>
            )}
          </div>

          {/* Barre de progression au bas */}
          <div className="mt-4 h-2 bg-slate-200/50 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full`}
            />
          </div>
        </div>

        {/* Effet de scan futuriste */}
        <motion.div
          animate={{ y: [0, 100, 0] }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-white/40 to-transparent"
        />
      </div>
    </motion.div>
  );
};

export default FuturisticKPICard;
