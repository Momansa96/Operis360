import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ProductionsRecentes({ productions }) {
  if (productions.length === 0) {
    return null;
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Clock className="w-5 h-5 text-blue-600" />
          Productions récentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Date</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Produit</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">Quantité</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">Coût unitaire</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">Statut</th>
              </tr>
            </thead>
            <tbody>
              {productions.map((prod) => (
                <tr key={prod.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm text-slate-600">
                    {format(new Date(prod.date_production), 'dd/MM/yyyy', { locale: fr })}
                  </td>
                  <td className="py-3 px-4 text-sm font-medium text-slate-900">
                    {prod.produit_fini_nom}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600 text-center">
                    {prod.quantite_produite}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-900 text-right font-semibold">
                    {Math.round(prod.cout_unitaire || 0).toLocaleString('fr-FR')} FCFA
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Badge className={
                      prod.statut === 'Terminée' ? 'bg-green-100 text-green-800' :
                      prod.statut === 'En cours' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {prod.statut}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}