import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Package } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

export default function AlertesStock({ produits }) {
  const produitsAlerte = useMemo(() => {
    return produits
      .filter(p => p.stock <= p.stock_minimum)
      .sort((a, b) => (a.stock - a.stock_minimum) - (b.stock - b.stock_minimum))
      .slice(0, 10);
  }, [produits]);

  return (
    <Card className="border-none shadow-lg h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <AlertCircle className="w-5 h-5 text-red-600" />
          Alertes stock
        </CardTitle>
      </CardHeader>
      <CardContent>
        {produitsAlerte.length === 0 ? (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <p className="text-sm text-slate-600">Tous les stocks sont OK !</p>
          </div>
        ) : (
          <div className="space-y-3">
            {produitsAlerte.map((p) => (
              <div key={p.id} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 text-sm">{p.nom}</p>
                    <p className="text-xs text-slate-600 mt-1">{p.categorie}</p>
                  </div>
                  <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300 text-xs">
                    Critique
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Stock actuel :</span>
                  <span className="font-bold text-red-700">
                    {p.stock} {p.unite}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Stock minimum :</span>
                  <span className="font-semibold text-slate-700">
                    {p.stock_minimum} {p.unite}
                  </span>
                </div>
                <div className="mt-2 pt-2 border-t border-red-200">
                  <p className="text-xs text-red-700 font-medium">
                    ⚠️ Réapprovisionner de toute urgence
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