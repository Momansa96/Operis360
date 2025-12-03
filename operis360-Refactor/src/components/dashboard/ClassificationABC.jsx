import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { TrendingUp } from 'lucide-react';

const COLORS = {
  A: '#0f172a',
  B: '#3b82f6', 
  C: '#10b981'
};

export default function ClassificationABC({ depenses }) {
  const data = useMemo(() => {
    const totals = { A: 0, B: 0, C: 0 };
    const counts = { A: 0, B: 0, C: 0 };
    
    depenses.forEach(d => {
      if (d.classification_abc) {
        totals[d.classification_abc] += d.montant;
        counts[d.classification_abc] += 1;
      }
    });

    return [
      { name: 'Classe A', value: totals.A, count: counts.A, percentage: (totals.A / (totals.A + totals.B + totals.C) * 100).toFixed(1) },
      { name: 'Classe B', value: totals.B, count: counts.B, percentage: (totals.B / (totals.A + totals.B + totals.C) * 100).toFixed(1) },
      { name: 'Classe C', value: totals.C, count: counts.C, percentage: (totals.C / (totals.A + totals.B + totals.C) * 100).toFixed(1) }
    ];
  }, [depenses]);

  return (
    <Card className="border-none shadow-lg h-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <TrendingUp className="w-5 h-5 text-blue-900" />
          Classification ABC
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[entry.name.split(' ')[1]]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => `${value.toLocaleString('fr-FR').replace(/\s/g, '.')} XOF`}
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                padding: '12px'
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="mt-6 space-y-3">
          {data.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: COLORS[item.name.split(' ')[1]] }}
                />
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-600">{item.count} dépenses</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">{item.percentage}%</p>
                <p className="text-xs text-slate-600">{item.value.toLocaleString('fr-FR').replace(/\s/g, '.')} XOF</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
          <p className="text-xs text-blue-800">
            <strong>Classe A</strong> : 20% des achats = 80% du montant<br/>
            <strong>Classe B</strong> : Achats intermédiaires<br/>
            <strong>Classe C</strong> : 80% des achats = 20% du montant
          </p>
        </div>
      </CardContent>
    </Card>
  );
}