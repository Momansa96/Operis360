import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, AlertTriangle } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

export default function AnalyseFournisseurs({ topFournisseurs, categoriesRedondantes }) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Users className="w-5 h-5 text-blue-900" />
            Fournisseurs stratégiques
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {topFournisseurs.map(([nom, stats], idx) => (
            <div key={idx} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-slate-900">{nom}</p>
                  <p className="text-sm text-slate-600">
                    {stats.count} transaction{stats.count > 1 ? 's' : ''}
                  </p>
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                  Top {idx + 1}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-slate-900">
                  {stats.total.toLocaleString('fr-FR')} €
                </span>
                <span className="text-sm text-emerald-600 font-medium">
                  ~{(stats.total * 0.08).toLocaleString('fr-FR')} € négociables
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Opportunités de centralisation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {categoriesRedondantes.length === 0 ? (
            <p className="text-slate-600 text-center py-8">
              Aucune redondance majeure détectée
            </p>
          ) : (
            categoriesRedondantes.map((cat, idx) => (
              <div key={idx} className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-slate-900">{cat.categorie}</p>
                  <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                    {cat.nbFournisseurs} fournisseurs
                  </Badge>
                </div>
                <p className="text-sm text-slate-700">
                  Potentiel de centralisation élevé - Réduire à 1-2 fournisseurs principaux
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}