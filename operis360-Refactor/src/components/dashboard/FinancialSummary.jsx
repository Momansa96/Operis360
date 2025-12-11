'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Target, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

/**
 * FinancialSummary - Résumé financier moderne avec visualisations
 * Design inspiré de Dribbble - Style glassmorphism
 */
export default function FinancialSummary({
  revenue,
  expenses,
  profit,
  profitMargin,
  formatCurrency,
  periodLabel = 'Ce mois',
}) {
  const isProfitable = profit >= 0;
  const profitPercentage = revenue > 0 ? ((profit / revenue) * 100) : 0;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <Card className="border-none shadow-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      <CardHeader className="relative pb-3">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="flex items-center gap-3 text-xl">
            {isProfitable ? (
              <motion.div
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <TrendingUp className="w-7 h-7 text-emerald-400" />
              </motion.div>
            ) : (
              <motion.div
                initial={{ rotate: 180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <TrendingDown className="w-7 h-7 text-red-400" />
              </motion.div>
            )}
            <span>Résumé Financier</span>
            <span className="text-sm font-normal text-slate-400">— {periodLabel}</span>
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="relative">
        <motion.div
          className="grid md:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Revenus */}
          <motion.div
            variants={itemVariants}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all group"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm text-slate-300 mb-1">Revenus</p>
                <motion.p
                  className="text-3xl font-bold text-emerald-400"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  {formatCurrency(revenue)}
                </motion.p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <DollarSign className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="flex-1 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              <span>100%</span>
            </div>
          </motion.div>

          {/* Dépenses */}
          <motion.div
            variants={itemVariants}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all group"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm text-slate-300 mb-1">Dépenses</p>
                <motion.p
                  className="text-3xl font-bold text-red-400"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  {formatCurrency(expenses)}
                </motion.p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="flex-1 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-red-500 to-red-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${revenue > 0 ? (expenses / revenue) * 100 : 0}%` }}
                  transition={{ duration: 1, delay: 0.6 }}
                />
              </div>
              <span>{revenue > 0 ? Math.round((expenses / revenue) * 100) : 0}%</span>
            </div>
          </motion.div>

          {/* Résultat */}
          <motion.div
            variants={itemVariants}
            className={`rounded-2xl p-5 border-2 ${
              isProfitable
                ? 'bg-emerald-500/20 border-emerald-400/30 shadow-[0_0_30px_rgba(52,211,153,0.15)]'
                : 'bg-red-500/20 border-red-400/30 shadow-[0_0_30px_rgba(248,113,113,0.15)]'
            } hover:scale-105 transition-all group`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm text-slate-200 mb-1 flex items-center gap-2">
                  {isProfitable ? (
                    <>
                      <span className="inline-block w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                      Bénéfice
                    </>
                  ) : (
                    <>
                      <span className="inline-block w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
                      Perte
                    </>
                  )}
                </p>
                <motion.p
                  className={`text-3xl font-bold ${isProfitable ? 'text-emerald-300' : 'text-red-300'}`}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  {isProfitable ? '+' : ''}{formatCurrency(profit)}
                </motion.p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform ${
                isProfitable ? 'bg-emerald-500/30' : 'bg-red-500/30'
              }`}>
                <Target className={`w-6 h-6 ${isProfitable ? 'text-emerald-300' : 'text-red-300'}`} />
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Marge:</span>
              <span className={`font-bold ${isProfitable ? 'text-emerald-300' : 'text-red-300'}`}>
                {profitMargin}%
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Visual progress bar pour le résultat */}
        <motion.div
          className="mt-8 p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-300">Performance Globale</span>
            <span className={`text-lg font-bold ${isProfitable ? 'text-emerald-400' : 'text-red-400'}`}>
              {profitPercentage.toFixed(1)}%
            </span>
          </div>
          <div className="relative h-3 bg-slate-700/50 rounded-full overflow-hidden">
            <motion.div
              className={`absolute inset-y-0 left-0 rounded-full ${
                isProfitable
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                  : 'bg-gradient-to-r from-red-600 to-red-400'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.abs(profitPercentage)}%` }}
              transition={{ duration: 1.2, delay: 0.8, ease: 'easeOut' }}
            />
            {/* Glowing effect */}
            <motion.div
              className={`absolute inset-y-0 left-0 rounded-full blur-sm ${
                isProfitable ? 'bg-emerald-400/50' : 'bg-red-400/50'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.abs(profitPercentage)}%` }}
              transition={{ duration: 1.2, delay: 0.8, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
