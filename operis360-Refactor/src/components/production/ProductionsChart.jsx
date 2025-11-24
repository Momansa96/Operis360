import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Factory } from 'lucide-react';
import { format, parseISO, startOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ProductionsChart({ productions }) {
  const data = useMemo(() => {
    const sixMonthsAgo = subMonths(new Date(), 5);
    const months = eachMonthOfInterval({
      start: startOfMonth(sixMonthsAgo),
      end: new Date()
    });

    return months.map(month => {
      const monthKey = format(month, 'yyyy-MM');
      
      const prodsMonth = productions.filter(p => 
        p.statut === 'Terminée' && 
        format(startOfMonth(parseISO(p.date_production)), 'yyyy-MM') === monthKey
      );
      
      const quantite = prodsMonth.reduce((sum, p) => sum + p.quantite_produite, 0);
      const cout = prodsMonth.reduce((sum, p) => sum + p.cout_total, 0);

      return {
        month: format(month, 'MMM yyyy', { locale: fr }),
        quantite: Math.round(quantite),
        cout: Math.round(cout)
      };
    });
  }, [productions]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Factory className="w-5 h-5 text-green-600" />
          Évolution de la production
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="month" 
              stroke="#64748b"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#64748b"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              formatter={(value, name) => {
                if (name === 'cout') return [`${value.toLocaleString('fr-FR')} FCFA`, 'Coût'];
                return [value, 'Quantité'];
              }}
              contentStyle={{ 
                borderRadius: '12px', 
                border: 'none', 
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                padding: '12px'
              }}
            />
            <Legend />
            <Bar 
              dataKey="quantite" 
              name="Quantité produite"
              fill="#10b981" 
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}