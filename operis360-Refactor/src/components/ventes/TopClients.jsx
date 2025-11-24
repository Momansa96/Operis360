import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "../utils/CurrencyFormatter";

export default function TopClients({ factures, clients, config }) {
  const topClients = useMemo(() => {
    const clientsStats = {};
    
    factures.forEach(f => {
      if (!clientsStats[f.client_id]) {
        clientsStats[f.client_id] = {
          nom: f.client_nom,
          ca: 0,
          nb_factures: 0
        };
      }
      clientsStats[f.client_id].ca += (f.montant_total || 0);
      clientsStats[f.client_id].nb_factures += 1;
    });

    const total = Object.values(clientsStats).reduce((sum, c) => sum + c.ca, 0);
    
    return Object.values(clientsStats)
      .sort((a, b) => b.ca - a.ca)
      .slice(0, 10)
      .map(client => ({
        ...client,
        percentage: total > 0 ? (client.ca / total * 100).toFixed(1) : 0
      }));
  }, [factures]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Users className="w-5 h-5 text-blue-900" />
          Top 10 Clients
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {topClients.length === 0 ? (
          <p className="text-center text-slate-600 py-8">Aucun client trouvé</p>
        ) : (
          topClients.map((c, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white ${
                    idx === 0 ? 'bg-gradient-to-br from-amber-500 to-amber-600' :
                    idx === 1 ? 'bg-gradient-to-br from-slate-400 to-slate-500' :
                    idx === 2 ? 'bg-gradient-to-br from-orange-600 to-orange-700' :
                    'bg-gradient-to-br from-slate-300 to-slate-400'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{c.nom}</p>
                    <p className="text-xs text-slate-500">{c.nb_factures} facture{c.nb_factures > 1 ? 's' : ''}</p>
                  </div>
                </div>
                <p className="font-bold text-slate-900">{formatCurrency(c.ca, config)}</p>
              </div>
              <Progress value={parseFloat(c.percentage)} className="h-2" />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}