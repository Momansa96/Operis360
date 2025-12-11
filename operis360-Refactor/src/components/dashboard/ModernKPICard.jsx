'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

/**
 * Carte KPI moderne avec design épuré inspiré de Dribbble
 * @param {string} title - Titre de la métrique
 * @param {string} value - Valeur principale
 * @param {React.Component} icon - Icône Lucide
 * @param {string} trend - Tendance: "up", "down", ou null
 * @param {string} trendValue - Valeur de la tendance (ex: "+12%")
 * @param {string} subtitle - Sous-titre optionnel
 * @param {string} color - Couleur: "red", "blue", "green", "purple", "orange"
 */
export default function ModernKPICard({ 
  title, 
  value, 
  icon: Icon, 
  trend = null,
  trendValue = "",
  subtitle = "",
  color = "red",
  onClick = null
}) {
  const colorClasses = {
    red: {
      bg: "bg-gradient-to-br from-red-500 to-rose-600",
      icon: "bg-red-50 text-red-600",
      trend: trend === "up" ? "text-red-600" : "text-red-400",
      border: "border-red-100",
      hover: "hover:shadow-red-100"
    },
    blue: {
      bg: "bg-gradient-to-br from-blue-500 to-blue-600",
      icon: "bg-blue-50 text-blue-600",
      trend: trend === "up" ? "text-blue-600" : "text-blue-400",
      border: "border-blue-100",
      hover: "hover:shadow-blue-100"
    },
    green: {
      bg: "bg-gradient-to-br from-emerald-500 to-green-600",
      icon: "bg-emerald-50 text-emerald-600",
      trend: trend === "up" ? "text-emerald-600" : "text-emerald-400",
      border: "border-emerald-100",
      hover: "hover:shadow-emerald-100"
    },
    purple: {
      bg: "bg-gradient-to-br from-purple-500 to-purple-600",
      icon: "bg-purple-50 text-purple-600",
      trend: trend === "up" ? "text-purple-600" : "text-purple-400",
      border: "border-purple-100",
      hover: "hover:shadow-purple-100"
    },
    orange: {
      bg: "bg-gradient-to-br from-orange-500 to-orange-600",
      icon: "bg-orange-50 text-orange-600",
      trend: trend === "up" ? "text-orange-600" : "text-orange-400",
      border: "border-orange-100",
      hover: "hover:shadow-orange-100"
    }
  };

  const colors = colorClasses[color] || colorClasses.red;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4, scale: 1.02 }}
      onClick={onClick}
      className={onClick ? "cursor-pointer" : ""}
    >
      <Card className={`border-none shadow-lg ${colors.hover} hover:shadow-2xl transition-all duration-300 bg-white overflow-hidden`}>
        <CardContent className="p-6">
          {/* Header avec icône */}
          <div className="flex items-start justify-between mb-4">
            <div className={`w-12 h-12 rounded-2xl ${colors.icon} flex items-center justify-center shadow-sm`}>
              <Icon className="w-6 h-6" />
            </div>
            {trend && (
              <div className={`flex items-center gap-1 text-sm font-semibold ${colors.trend}`}>
                {trend === "up" ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
                {trendValue}
              </div>
            )}
          </div>

          {/* Titre */}
          <h3 className="text-sm font-medium text-slate-600 mb-2">
            {title}
          </h3>

          {/* Valeur principale */}
          <div className="flex items-end justify-between">
            <p className="text-3xl font-bold text-slate-900">
              {value}
            </p>
          </div>

          {/* Sous-titre */}
          {subtitle && (
            <p className="text-xs text-slate-500 mt-2">
              {subtitle}
            </p>
          )}
        </CardContent>

        {/* Barre de couleur en bas */}
        <div className={`h-1 ${colors.bg}`} />
      </Card>
    </motion.div>
  );
}
