'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * DebtCreditCard - Carte Dettes & Créances moderne
 * Design inspiré de Dribbble avec visualisations élégantes
 */
export default function DebtCreditCard({
  credits = 0,
  debts = 0,
  creditsCount = 0,
  debtsCount = 0,
  formatCurrency,
  creditsLink = '/documents',
  debtsLink = '/achats-depenses',
}) {
  const netPosition = credits - debts;
  const isPositive = netPosition >= 0;

  // Calculate percentages for visual representation
  const total = credits + debts;
  const creditPercentage = total > 0 ? (credits / total) * 100 : 50;
  const debtPercentage = total > 0 ? (debts / total) * 100 : 50;

  return (
    <Card className="border-none shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300">
      <CardHeader className="pb-3 bg-gradient-to-br from-slate-50 to-white">
        <CardTitle className="text-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-white" />
          </div>
          Dettes & Créances
        </CardTitle>
      </CardHeader>

      <CardContent className="p-6">
        {/* Cards Créances et Dettes */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Créances (À recevoir) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.02 }}
            className="relative"
          >
            <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-6 border-2 border-emerald-100 hover:border-emerald-200 transition-all group overflow-hidden">
              {/* Background decoration */}
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-200/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>

              <div className="relative">
                {/* Icon et titre */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="w-14 h-14 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <TrendingUp className="w-7 h-7 text-white" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-medium text-slate-600">Créances clients</p>
                      <p className="text-xs text-slate-500">À recevoir</p>
                    </div>
                  </div>
                </div>

                {/* Montant */}
                <motion.p
                  className="text-3xl font-bold text-emerald-600 mb-3"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  {formatCurrency(credits)}
                </motion.p>

                {/* Barre de progression */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>{creditsCount} facture{creditsCount > 1 ? 's' : ''} impayée{creditsCount > 1 ? 's' : ''}</span>
                    <span>{creditPercentage.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-emerald-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${creditPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                    />
                  </div>
                </div>

                {/* Bouton d'action */}
                <Link href={creditsLink}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-between text-emerald-600 hover:bg-emerald-50 group/btn"
                  >
                    <span>Voir les factures</span>
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Dettes (À payer) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.02 }}
            className="relative"
          >
            <div className="bg-gradient-to-br from-red-50 to-white rounded-2xl p-6 border-2 border-red-100 hover:border-red-200 transition-all group overflow-hidden">
              {/* Background decoration */}
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-200/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>

              <div className="relative">
                {/* Icon et titre */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="w-14 h-14 bg-gradient-to-br from-red-600 to-red-500 rounded-xl flex items-center justify-center shadow-lg"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <TrendingDown className="w-7 h-7 text-white" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-medium text-slate-600">Dettes fournisseurs</p>
                      <p className="text-xs text-slate-500">À payer</p>
                    </div>
                  </div>
                </div>

                {/* Montant */}
                <motion.p
                  className="text-3xl font-bold text-red-600 mb-3"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  {formatCurrency(debts)}
                </motion.p>

                {/* Barre de progression */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>{debtsCount} facture{debtsCount > 1 ? 's' : ''} à payer</span>
                    <span>{debtPercentage.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-red-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${debtPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                    />
                  </div>
                </div>

                {/* Bouton d'action */}
                <Link href={debtsLink}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-between text-red-600 hover:bg-red-50 group/btn"
                  >
                    <span>Voir les dettes</span>
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Position nette */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className={`relative rounded-2xl p-6 overflow-hidden ${
            isPositive
              ? 'bg-gradient-to-br from-emerald-500 to-emerald-600'
              : 'bg-gradient-to-br from-red-500 to-red-600'
          } shadow-xl`}
        >
          {/* Decorative background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -right-12 -top-12 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          </div>

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white/90 mb-1">
                Position nette (Créances - Dettes)
              </p>
              <motion.p
                className="text-4xl font-bold text-white"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                {isPositive ? '+' : ''}{formatCurrency(netPosition)}
              </motion.p>
            </div>

            <motion.div
              className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 12 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {isPositive ? (
                <TrendingUp className="w-8 h-8 text-white" />
              ) : (
                <TrendingDown className="w-8 h-8 text-white" />
              )}
            </motion.div>
          </div>

          {/* Status indicator */}
          <div className="relative mt-4 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isPositive ? 'bg-emerald-200' : 'bg-red-200'}`}></div>
            <p className="text-sm text-white/90">
              {isPositive ? 'Position saine - Plus de créances que de dettes' : 'Attention - Plus de dettes que de créances'}
            </p>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
