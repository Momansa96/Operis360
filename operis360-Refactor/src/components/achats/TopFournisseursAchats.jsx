import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck } from 'lucide-react';
import { Progress } from "@/components/ui/progress";

export default function TopFournisseursAchats({ achats }) {
  const topFournisseurs = useMemo(() => {
    const fournisseursStats = {};
    
    achats.forEach(a => {
      if (!fournisseursStats[a.fournisseur_nom]) {
        fournisseursStats[a.fournisseur_nom] = {
          total: 0,
          count: 0
        };
      }
      fournisseursStats[a.fournisseur_nom].total += a.montant_ttc;
      fournisseursStats[a.fournisseur_nom].count += 1;
    });

    const total = Object.values(fournisseursStats).reduce((sum, f) => sum + f.total, 0);
    
    return Object.entries(fournisseursStats)
      .sort(([,a], [,b]) => b.total - a.total)
      .slice(0, 10)
      .map(([nom, stats]) => ({
        nom,
        total: stats.total,
        count: stats.count,
        percentage: total > 0 ? (stats.total / total * 100).toFixed(1) : 0
      }));
  }, [achats]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Truck className="w-5 h-5 text-orange-600" />
          Top 10 Fournisseurs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {topFournisseurs.length === 0 ? (
          <p className="text-center text-slate-600 py-8">Aucun achat enregistré</p>
        ) : (
          topFournisseurs.map((f, idx) => (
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
                    <p className="font-semibold text-slate-900">{f.nom}</p>
                    <p className="text-xs text-slate-500">{f.count} facture{f.count > 1 ? 's' : ''}</p>
                  </div>
                </div>
                <p className="font-bold text-slate-900">{f.total.toLocaleString('fr-FR')} €</p>
              </div>
              <Progress value={parseFloat(f.percentage)} className="h-2" />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}