import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart } from 'lucide-react';
import { formatCurrency } from "../utils/CurrencyFormatter";

export default function RepartitionCategorieAchats({ achats, config }) {
  const data = useMemo(() => {
    const categorieTotals = {};
    
    achats.forEach(a => {
      const cat = a.categorie || 'Autre';
      categorieTotals[cat] = (categorieTotals[cat] || 0) + a.montant_ttc;
    });

    return Object.entries(categorieTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8)
      .map(([categorie, montant]) => ({
        categorie: categorie.length > 20 ? categorie.substring(0, 20) + '...' : categorie,
        montant: Math.round(montant)
      }));
  }, [achats]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <PieChart className="w-5 h-5 text-orange-600" />
          Répartition par catégorie
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
            <XAxis
              type="number"
              stroke="#64748b"
              style={{ fontSize: '13px' }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <YAxis
              type="category"
              dataKey="categorie"
              stroke="#64748b"
              style={{ fontSize: '12px' }}
              width={120}
            />
            <Tooltip
              formatter={(value) => [formatCurrency(value, config), 'Montant']}
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                padding: '12px'
              }}
            />
            <Bar 
              dataKey="montant" 
              fill="#ea580c" 
              radius={[0, 8, 8, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}