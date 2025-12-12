import React, { useMemo } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';

const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function TresorerieChart({ factures, achats, depenses = [] }) {
  const { isDarkMode } = useTheme();
  const data = useMemo(() => {
    const monthMap = {};
    
    // Recettes (paiements clients)
    factures.forEach((f) => {
      const date = new Date(f.date_emission);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = { month: monthKey, recettes: 0, depenses: 0 };
      }
      monthMap[monthKey].recettes += f.montant_paye || 0;
    });

    // Dépenses - Achats fournisseurs
    achats.forEach((a) => {
      const date = new Date(a.date_achat);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = { month: monthKey, recettes: 0, depenses: 0 };
      }
      monthMap[monthKey].depenses += a.montant_paye || 0;
    });

    // Dépenses - Dépenses simples
    depenses.forEach((d) => {
      const date = new Date(d.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = { month: monthKey, recettes: 0, depenses: 0 };
      }
      monthMap[monthKey].depenses += d.montant || 0;
    });

    // Calculer le solde cumulé
    const sortedData = Object.values(monthMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);

    let soldeCumule = 0;
    return sortedData.map(item => {
      soldeCumule += (item.recettes - item.depenses);
      return {
        ...item,
        solde: soldeCumule
      };
    });
  }, [factures, achats, depenses]);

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
          <TrendingUp className={`w-5 h-5 ${isDarkMode ? 'text-blue-400' : 'text-blue-900'}`} />
          Évolution de la Trésorerie (12 derniers mois)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={data}>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={isDarkMode ? '#334155' : '#cbd5e1'} 
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 13 }}
                stroke={isDarkMode ? '#94a3b8' : '#64748b'}
              />
              <YAxis
                tick={{ fontSize: 13 }}
                stroke={isDarkMode ? '#94a3b8' : '#64748b'}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value) => formatMontant(value)}
                labelFormatter={(label) => `Mois: ${label}`}
                contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: isDarkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.1)',
                  padding: '12px',
                  backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                  color: isDarkMode ? '#f1f5f9' : '#0f172a'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="recettes" 
                name="Recettes"
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="depenses" 
                name="Dépenses (Achats + Dépenses)"
                stroke="#ea580c" 
                strokeWidth={2}
                dot={{ fill: '#ea580c', r: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="solde" 
                name="Solde Cumulé"
                stroke="#1e40af" 
                strokeWidth={3}
                dot={{ fill: '#1e40af', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={`text-center py-12 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-500'
          }`}>
            Aucune donnée disponible
          </div>
        )}
      </CardContent>
    </Card>
  );
}