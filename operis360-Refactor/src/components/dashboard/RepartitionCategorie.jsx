import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Package } from 'lucide-react';

const COLORS = ['#ea580c', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6'];

const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function RepartitionCategorie({ depenses }) {
  const data = useMemo(() => {
    const categorieMap = {};
    
    depenses.forEach((d) => {
      const categorie = d.categorie || 'Non catégorisé';
      const montant = d.montant_total || d.montant || 0;
      
      if (!categorieMap[categorie]) {
        categorieMap[categorie] = 0;
      }
      categorieMap[categorie] += montant;
    });

    return Object.entries(categorieMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [depenses]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Package className="w-5 h-5 text-emerald-600" />
          Répartition par Catégorie
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={5}
                labelLine={false}
                label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatMontant(value)}
                contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                  padding: '12px'
                }}
              />
              <Legend />
            </PieChart>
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