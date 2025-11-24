import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function RecommendationCard({ recommendation }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = recommendation.icon;

  const impactColor = {
    'Élevé': 'bg-red-100 text-red-800 border-red-200',
    'Moyen': 'bg-amber-100 text-amber-800 border-amber-200',
    'Faible': 'bg-emerald-100 text-emerald-800 border-emerald-200'
  };

  return (
    <Card className="border border-slate-200 hover:shadow-md transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl">
            <Icon className="w-6 h-6 text-white" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-bold text-slate-900">{recommendation.title}</h3>
              <Badge variant="outline" className={`${impactColor[recommendation.impact]} border`}>
                Impact {recommendation.impact}
              </Badge>
            </div>
            
            <p className="text-slate-600 mb-3">{recommendation.description}</p>
            
            <div className="flex items-center gap-4 mb-3">
              <div className="px-4 py-2 bg-emerald-50 rounded-lg border border-emerald-200">
                <p className="text-xs text-emerald-700 font-medium">Économie potentielle</p>
                <p className="text-xl font-bold text-emerald-900">
                  {recommendation.economie.toLocaleString('fr-FR')} €
                </p>
              </div>
            </div>

            {recommendation.actions && recommendation.actions.length > 0 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded(!expanded)}
                  className="text-blue-900 hover:text-blue-700"
                >
                  {expanded ? (
                    <>
                      <ChevronUp className="w-4 h-4 mr-1" />
                      Masquer les actions
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4 mr-1" />
                      Voir les actions recommandées
                    </>
                  )}
                </Button>

                {expanded && (
                  <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 mb-2">Actions à entreprendre :</p>
                    <ul className="space-y-2">
                      {recommendation.actions.map((action, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="text-blue-900 font-bold">•</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}