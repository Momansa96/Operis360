'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export default function MiniChartWidget({ 
  title, 
  value, 
  data = [], 
  trend = 'up',
  color = 'blue',
  subtitle 
}) {
  const colorConfig = {
    blue: {
      gradient: 'from-blue-500/20 to-blue-600/10',
      stroke: '#3b82f6',
      fill: 'url(#blueGradient)',
      text: 'text-blue-400',
    },
    green: {
      gradient: 'from-emerald-500/20 to-emerald-600/10',
      stroke: '#10b981',
      fill: 'url(#greenGradient)',
      text: 'text-emerald-400',
    },
    purple: {
      gradient: 'from-purple-500/20 to-purple-600/10',
      stroke: '#a855f7',
      fill: 'url(#purpleGradient)',
      text: 'text-purple-400',
    },
    orange: {
      gradient: 'from-orange-500/20 to-orange-600/10',
      stroke: '#f97316',
      fill: 'url(#orangeGradient)',
      text: 'text-orange-400',
    },
  };

  const config = colorConfig[color] || colorConfig.blue;

  // Generate sample data if none provided
  const chartData = data.length > 0 ? data : Array.from({ length: 20 }, (_, i) => ({
    value: Math.random() * 100 + 50,
  }));

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${config.gradient} backdrop-blur-sm border border-white/10 p-5 shadow-lg group`}
    >
      {/* Glow effect */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-white/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-slate-300">{title}</p>
          {trend === 'up' ? (
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-400" />
          )}
        </div>

        {/* Value */}
        <p className="text-3xl font-bold text-white mb-4 tracking-tight">
          {value}
        </p>

        {/* Chart */}
        <div className="-mx-2 mb-3">
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={chartData}>
              <defs>
                <linearGradient id={`${color}Gradient`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={config.stroke} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={config.stroke} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <Line
                type="monotone"
                dataKey="value"
                stroke={config.stroke}
                strokeWidth={2}
                dot={false}
                fill={config.fill}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-xs text-slate-400">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}
