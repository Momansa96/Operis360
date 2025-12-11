import React, { useMemo } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { format, parseISO, startOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from "../utils/CurrencyFormatter";

export default function CAChart({ factures, config }) {
  const { isDarkMode } = useTheme();
  const data = useMemo(() => {
    const monthlyData = {};
    
    factures.forEach(f => {
      const monthKey = format(startOfMonth(parseISO(f.date_emission)), 'yyyy-MM');
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = 0;
      }
      monthlyData[monthKey] += (f.montant_total || 0);
    });

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => ({
        month: format(parseISO(month + '-01'), 'MMM yyyy', { locale: fr }),
        ca: Math.round(total)
      }));
  }, [factures]);

  return (
    <Card className={`border-none shadow-lg transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-slate-900/50 backdrop-blur-sm border border-slate-800/50' 
        : 'bg-white'
    }`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 transition-colors duration-300 ${
          isDarkMode ? 'text-white' : 'text-slate-900'
        }`}>
          <TrendingUp className="w-5 h-5 text-emerald-600" />
          Évolution du chiffre d'affaires
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorCA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={isDarkMode ? '#334155' : '#cbd5e1'} 
            />
            <XAxis
              dataKey="month"
              stroke={isDarkMode ? '#94a3b8' : '#64748b'}
              style={{ fontSize: '13px' }}
            />
            <YAxis
              stroke={isDarkMode ? '#94a3b8' : '#64748b'}
              style={{ fontSize: '13px' }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k ${config?.devise || 'FCFA'}`}
            />
            <Tooltip
              formatter={(value) => [formatCurrency(value, config), 'CA']}
              contentStyle={{ 
                borderRadius: '12px', 
                border: 'none', 
                boxShadow: isDarkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.1)',
                padding: '12px',
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                color: isDarkMode ? '#f1f5f9' : '#0f172a'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="ca" 
              stroke="#10b981" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorCA)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}