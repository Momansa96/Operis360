import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, Target, Lightbulb, DollarSign } from 'lucide-react';

export default function EconomiesPotentielles({ economiesPotentielles, total }) {
  const pourcentageEconomie = ((economiesPotentielles.total / total) * 100).toFixed(1);

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-emerald-600 to-emerald-500 text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white text-2xl">
          <DollarSign className="w-8 h-8" />
          Économies potentielles identifiées
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6">
            <p className="text-white/80 text-sm mb-2">Total des économies possibles</p>
            <p className="text-5xl font-bold mb-2">
              {economiesPotentielles.total.toLocaleString('fr-FR')} €
            </p>
            <p className="text-white/90 text-lg">
              soit {pourcentageEconomie}% de vos dépenses actuelles
            </p>
          </div>

          <div className="space-y-3">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 flex items-center gap-3">
              <Target className="w-8 h-8" />
              <div>
                <p className="text-sm text-white/80">Centralisation des achats</p>
                <p className="text-2xl font-bold">
                  {economiesPotentielles.centralisation.toLocaleString('fr-FR')} €
                </p>
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 flex items-center gap-3">
              <TrendingDown className="w-8 h-8" />
              <div>
                <p className="text-sm text-white/80">Renégociation contrats</p>
                <p className="text-2xl font-bold">
                  {economiesPotentielles.negociation.toLocaleString('fr-FR')} €
                </p>
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 flex items-center gap-3">
              <Lightbulb className="w-8 h-8" />
              <div>
                <p className="text-sm text-white/80">Optimisation achats C</p>
                <p className="text-2xl font-bold">
                  {economiesPotentielles.optimisation.toLocaleString('fr-FR')} €
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}