import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { History, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MouvementsRecents({ mouvements }) {
  const [selectedMouvement, setSelectedMouvement] = useState(null);

  const formatRelativeTime = (dateString) => {
    try {
      return formatDistanceToNow(parseISO(dateString), { locale: fr, addSuffix: true });
    } catch (e) {
      return format(parseISO(dateString), 'dd/MM/yyyy', { locale: fr });
    }
  };

  return (
    <Card className="border-none shadow-lg h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <History className="w-5 h-5 text-purple-600" />
          Mouvements récents
          {mouvements.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {mouvements.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {mouvements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <History className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">Aucun mouvement récent</p>
          </div>
        ) : (
          <div className="space-y-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
            {mouvements.map((m) => (
              <Popover key={m.id}>
                <PopoverTrigger asChild>
                  <div
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-200"
                    onClick={() => setSelectedMouvement(m)}
                  >
                    {/* Icône type mouvement */}
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      m.quantite > 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {m.quantite > 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                    </div>

                    {/* Nom produit */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {m.produit_nom}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatRelativeTime(m.date_mouvement)}
                      </p>
                    </div>

                    {/* Quantité */}
                    <div className="flex-shrink-0 text-right">
                      <p className={`text-sm font-bold ${
                        m.quantite > 0 ? 'text-emerald-700' : 'text-orange-700'
                      }`}>
                        {m.quantite > 0 ? '+' : ''}{Math.abs(m.quantite)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Stock: {m.stock_apres}
                      </p>
                    </div>

                    {/* Icône info */}
                    <Info className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  </div>
                </PopoverTrigger>

                <PopoverContent className="w-80" align="end">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-900">{m.produit_nom}</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          {format(parseISO(m.date_mouvement), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          m.quantite > 0
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-orange-100 text-orange-800 border-orange-200'
                        }
                      >
                        {m.type_mouvement}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-slate-600">Quantité</p>
                        <p className={`font-semibold ${
                          m.quantite > 0 ? 'text-emerald-700' : 'text-orange-700'
                        }`}>
                          {m.quantite > 0 ? '+' : ''}{m.quantite}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-600">Stock après</p>
                        <p className="font-semibold text-slate-900">{m.stock_apres}</p>
                      </div>
                      {m.prix_unitaire && (
                        <div>
                          <p className="text-slate-600">Prix unitaire</p>
                          <p className="font-semibold text-slate-900">{m.prix_unitaire} FCFA</p>
                        </div>
                      )}
                      {m.valeur_totale && (
                        <div>
                          <p className="text-slate-600">Valeur totale</p>
                          <p className="font-semibold text-slate-900">{m.valeur_totale} FCFA</p>
                        </div>
                      )}
                    </div>

                    {m.origine && (
                      <div className="pt-3 border-t">
                        <p className="text-xs text-slate-600 mb-1">Origine</p>
                        <Badge variant="secondary" className="text-xs">
                          {m.origine}
                        </Badge>
                      </div>
                    )}

                    {m.motif && (
                      <div>
                        <p className="text-xs text-slate-600 mb-1">Motif</p>
                        <p className="text-sm text-slate-900">{m.motif}</p>
                      </div>
                    )}

                    {m.notes && (
                      <div>
                        <p className="text-xs text-slate-600 mb-1">Notes</p>
                        <p className="text-sm text-slate-900">{m.notes}</p>
                      </div>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            ))}
          </div>
        )}
      </CardContent>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </Card>
  );
}