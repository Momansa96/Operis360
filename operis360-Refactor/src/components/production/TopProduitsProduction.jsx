import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award } from 'lucide-react';

export default function TopProduitsProduction({ productions }) {
  const topProduits = useMemo(() => {
    const produitsMap = new Map();
    
    productions.filter(p => p.statut === 'Terminée').forEach(prod => {
      const key = prod.produit_fini_id;
      if (!produitsMap.has(key)) {
        produitsMap.set(key, {
          nom: prod.produit_fini_nom,
          quantite: 0,
          cout: 0,
          nbProductions: 0
        });
      }
      
      const item = produitsMap.get(key);
      item.quantite += prod.quantite_produite;
      item.cout += prod.cout_total;
      item.nbProductions += 1;
    });
    
    return Array.from(produitsMap.values())
      .sort((a, b) => b.quantite - a.quantite)
      .slice(0, 5);
  }, [productions]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Award className="w-5 h-5 text-amber-600" />
          Top produits fabriqués
        </CardTitle>
      </CardHeader>
      <CardContent>
        {topProduits.length === 0 ? (
          <p className="text-slate-600 text-center py-8">Aucune donnée disponible</p>
        ) : (
          <div className="space-y-4">
            {topProduits.map((produit, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white ${
                  index === 0 ? 'bg-amber-500' :
                  index === 1 ? 'bg-slate-400' :
                  index === 2 ? 'bg-orange-500' :
                  'bg-slate-300'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{produit.nom}</p>
                  <p className="text-sm text-slate-600">
                    {produit.quantite} unités • {produit.nbProductions} production{produit.nbProductions > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    {Math.round(produit.cout).toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}