import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { formatCurrency } from "../utils/CurrencyFormatter";

export default function RecettesDepensesChart({ paiementsClients, paiementsFournisseurs, config }) {
  const data = useMemo(() => {
    const totalRecettes = paiementsClients.reduce((sum, p) => sum + p.montant, 0);
    const totalDepenses = paiementsFournisseurs.reduce((sum, p) => sum + p.montant, 0);

    return [
      { name: 'Recettes', value: totalRecettes, color: '#10b981' },
      { name: 'Dépenses', value: totalDepenses, color: '#ea580c' }
    ];
  }, [paiementsClients, paiementsFournisseurs]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <PieChartIcon className="w-5 h-5 text-purple-600" />
          Répartition Recettes / Dépenses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [formatCurrency(value, config), 'Montant']}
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
        <div className="mt-4 grid grid-cols-2 gap-4">
          {data.map((item, idx) => (
            <div key={idx} className="text-center p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-600 mb-1">{item.name}</p>
              <p className="text-lg font-bold" style={{ color: item.color }}>
                {formatCurrency(item.value, config)}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}