import React, { useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Factory, Package, AlertTriangle, TrendingUp } from 'lucide-react';

export default function ProductionsStats({ productions }) {
  const stats = useMemo(() => {
    const terminees = productions.filter(p => p.statut === 'Terminée');
    const enCours = productions.filter(p => p.statut === 'En cours');
    
    const totalUnites = terminees.reduce((sum, p) => sum + p.quantite_produite, 0);
    const totalPertes = productions.reduce((sum, p) => sum + (p.pertes || 0), 0);
    const tauxPerte = totalUnites > 0 ? ((totalPertes / (totalUnites + totalPertes)) * 100) : 0;

    return {
      terminees: terminees.length,
      enCours: enCours.length,
      totalUnites,
      totalPertes,
      tauxPerte
    };
  }, [productions]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card className="border-none shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-500 rounded-xl flex items-center justify-center">
              <Factory className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Terminées</p>
              <p className="text-2xl font-bold text-slate-900">{stats.terminees}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">En cours</p>
              <p className="text-2xl font-bold text-slate-900">{stats.enCours}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-500 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Unités</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalUnites}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Taux perte</p>
              <p className="text-2xl font-bold text-slate-900">{stats.tauxPerte.toFixed(1)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}