import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function EvolutionChart({ depenses }) {
  const data = useMemo(() => {
    const monthMap = {};
    
    depenses.forEach((d) => {
      const date = new Date(d.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const montant = d.montant_total || d.montant || 0;
      
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = 0;
      }
      monthMap[monthKey] += montant;
    });

    return Object.entries(monthMap)
      .map(([month, total]) => ({
        month,
        total
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);
  }, [depenses]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Évolution des dépenses (12 derniers mois)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => formatMontant(value)}
                labelFormatter={(label) => `Mois: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="total" 
                stroke="#ea580c" 
                strokeWidth={3}
                dot={{ fill: '#ea580c', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-slate-500">
            Aucune donnée disponible
          </div>
        )}
      </CardContent>
    </Card>
  );
}