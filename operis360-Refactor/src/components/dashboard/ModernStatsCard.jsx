'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

/**
 * Carte de statistiques compacte moderne
 * Style minimaliste inspiré de Dribbble
 */
export default function ModernStatsCard({ 
  icon: Icon, 
  value, 
  label, 
  color = "red",
  delay = 0
}) {
  const colorClasses = {
    red: "bg-red-50 text-red-600 border-red-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    green: "bg-emerald-50 text-emerald-600 border-emerald-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
    pink: "bg-pink-50 text-pink-600 border-pink-100",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ scale: 1.05 }}
    >
      <Card className={`border ${colorClasses[color] || colorClasses.red} shadow-sm hover:shadow-md transition-all duration-300 bg-white`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl ${colorClasses[color]} flex items-center justify-center shadow-sm`}>
              <Icon className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <p className="text-3xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-600 mt-1">{label}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
