import React, { useMemo } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "../utils/CurrencyFormatter";

export default function TopProduits({ factures, config }) {
  const { isDarkMode } = useTheme();
  const topProduits = useMemo(() => {
    const produitsStats = {};
    
    factures.forEach(f => {
      f.lignes?.forEach(ligne => {
        if (!produitsStats[ligne.produit_nom]) {
          produitsStats[ligne.produit_nom] = {
            quantite: 0,
            ca: 0
          };
        }
        produitsStats[ligne.produit_nom].quantite += ligne.quantite;
        produitsStats[ligne.produit_nom].ca += ligne.total_ht * (1 + ligne.tva / 100);
      });
    });

    const total = Object.values(produitsStats).reduce((sum, p) => sum + p.ca, 0);
    
    return Object.entries(produitsStats)
      .sort(([,a], [,b]) => b.ca - a.ca)
      .slice(0, 10)
      .map(([nom, stats]) => ({
        nom,
        ca: stats.ca,
        quantite: stats.quantite,
        percentage: total > 0 ? (stats.ca / total * 100).toFixed(1) : 0
      }));
  }, [factures]);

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
          <Package className="w-5 h-5 text-emerald-600" />
          Top 10 Produits
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {topProduits.length === 0 ? (
          <p className={`text-center py-8 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>Aucune vente enregistrée</p>
        ) : (
          topProduits.map((p, idx) => (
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
                    <p className={`font-semibold transition-colors duration-300 ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>{p.nom}</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-500'
                    }`}>{p.quantite} vendu{p.quantite > 1 ? 's' : ''}</p>
                  </div>
                </div>
                <p className={`font-bold transition-colors duration-300 ${
                  isDarkMode ? 'text-emerald-400' : 'text-slate-900'
                }`}>{formatCurrency(p.ca, config)}</p>
              </div>
              <Progress value={parseFloat(p.percentage)} className="h-2" />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}