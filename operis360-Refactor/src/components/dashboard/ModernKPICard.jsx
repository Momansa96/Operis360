'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

/**
 * ModernKPICard - Carte KPI moderne avec animations et effets visuels
 * Design inspiré de Dribbble
 */
export default function ModernKPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient,
  trend,
  trendValue,
  delay = 0,
  className = '',
}) {
  const isPositiveTrend = trend === 'up' || (trendValue && trendValue > 0);
  const TrendIcon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : TrendingUp;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, y: -5 }}
      className={className}
    >
      <Card className="relative overflow-hidden border-none shadow-xl hover:shadow-2xl transition-all duration-300 group">
        {/* Gradient Background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-90 group-hover:opacity-100 transition-opacity`}></div>
        
        {/* Glassmorphism overlay */}
        <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
        
        {/* Decorative circles */}
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
        <div className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>

        <CardContent className="relative p-6 text-white">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-white/80 mb-1">{title}</p>
              <motion.h3 
                className="text-3xl font-bold tracking-tight"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: delay + 0.2 }}
              >
                {value}
              </motion.h3>
              {subtitle && (
                <p className="text-xs text-white/70 mt-1">{subtitle}</p>
              )}
            </div>

            {/* Icon with animation */}
            {Icon && (
              <motion.div
                className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <Icon className="w-7 h-7 text-white" />
              </motion.div>
            )}
          </div>

          {/* Trend indicator */}
          {(trend || trendValue !== undefined) && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: delay + 0.3 }}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                isPositiveTrend
                  ? 'bg-white/20 text-white'
                  : 'bg-white/20 text-white'
              }`}
            >
              <TrendIcon className="w-3.5 h-3.5" />
              {trendValue !== undefined && (
                <span>{Math.abs(trendValue)}%</span>
              )}
              {!trendValue && (
                <span>{isPositiveTrend ? 'En hausse' : 'En baisse'}</span>
              )}
            </motion.div>
          )}

          {/* Bottom decorative line */}
          <motion.div
            className="absolute bottom-0 left-0 h-1 bg-white/30"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.8, delay: delay + 0.1 }}
          />
        </CardContent>
      </Card>
    </motion.div>
  );
}
