import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, TrendingUp, TrendingDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MouvementsRecents({ mouvements }) {
  return (
    <Card className="border-none shadow-lg h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <History className="w-5 h-5 text-purple-600" />
          Mouvements récents
        </CardTitle>
      </CardHeader>
      <CardContent>
        {mouvements.length === 0 ? (
          <p className="text-center text-slate-600 py-8">Aucun mouvement</p>
        ) : (
          <div className="space-y-3">
            {mouvements.slice(0, 10).map((m) => (
              <div key={m.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 text-sm">{m.produit_nom}</p>
                    <p className="text-xs text-slate-600 mt-1">
                      {format(parseISO(m.date_mouvement), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={
                      m.type_mouvement === 'Entrée' 
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                        : 'bg-orange-100 text-orange-800 border-orange-200'
                    }
                  >
                    {m.type_mouvement === 'Entrée' ? (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    ) : (
                      <TrendingDown className="w-3 h-3 mr-1" />
                    )}
                    {m.type_mouvement}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Quantité :</span>
                  <span className={`font-semibold ${
                    m.quantite > 0 ? 'text-emerald-700' : 'text-orange-700'
                  }`}>
                    {m.quantite > 0 ? '+' : ''}{m.quantite}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Stock après :</span>
                  <span className="font-semibold text-slate-700">{m.stock_apres}</span>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200">
                  <Badge variant="secondary" className="text-xs">
                    {m.origine}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}