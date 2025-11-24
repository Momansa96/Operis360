import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Factory, Calendar, Package, DollarSign, User } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ProductionsList({ productions }) {
  if (productions.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-12 text-center">
          <Factory className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Aucune production enregistrée</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle>Historique des productions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {productions.map((prod) => (
            <div key={prod.id} className="bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-slate-900">{prod.produit_fini_nom}</h3>
                    <Badge className={
                      prod.statut === 'Terminée' ? 'bg-green-100 text-green-800' :
                      prod.statut === 'En cours' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {prod.statut}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(prod.date_production), 'dd MMM yyyy', { locale: fr })}
                    </div>
                    
                    <div className="flex items-center gap-2 text-slate-600">
                      <Package className="w-4 h-4" />
                      {prod.quantite_produite} unité{prod.quantite_produite > 1 ? 's' : ''}
                    </div>
                    
                    <div className="flex items-center gap-2 text-slate-600">
                      <DollarSign className="w-4 h-4" />
                      {Math.round(prod.cout_unitaire || 0).toLocaleString('fr-FR')} FCFA/u
                    </div>
                    
                    {prod.operateur && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <User className="w-4 h-4" />
                        {prod.operateur}
                      </div>
                    )}
                  </div>

                  {prod.observations && (
                    <p className="text-xs text-slate-500 mt-2">{prod.observations}</p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500 mb-1">Coût total</p>
                  <p className="text-xl font-bold text-green-600">
                    {Math.round(prod.cout_total || 0).toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}