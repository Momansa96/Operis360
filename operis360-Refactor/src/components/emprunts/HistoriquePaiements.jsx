import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, CheckCircle, Clock, Calendar, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function HistoriquePaiements({ paiements, formatMontant }) {
  // Filtrer uniquement les paiements réels (avec montant et date)
  const paiementsValides = (paiements || []).filter(p => {
    const aMontant = p.montant && p.montant > 0;
    const aDate = p.date || p.date_paiement;
    return aMontant && aDate;
  });

  if (!paiementsValides || paiementsValides.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <History className="w-5 h-5 text-blue-900" />
            Historique des paiements
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Aucun paiement enregistré</p>
        </CardContent>
      </Card>
    );
  }

  // Trier les paiements du plus récent au plus ancien
  const paiementsTries = [...paiementsValides].sort((a, b) => {
    const dateA = new Date(a.date || a.date_paiement);
    const dateB = new Date(b.date || b.date_paiement);
    return dateB - dateA;
  });

  const totalPaye = paiementsValides.reduce((sum, p) => sum + (p.montant || 0), 0);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="bg-gradient-to-r from-green-600 to-green-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Historique des paiements
          </span>
          <Badge variant="secondary" className="bg-white text-green-700">
            {paiementsValides.length} paiement{paiementsValides.length > 1 ? 's' : ''}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Total payé */}
        <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-800">
              <DollarSign className="w-5 h-5" />
              <span className="font-medium">Total payé</span>
            </div>
            <span className="text-2xl font-bold text-green-700">
              {formatMontant(totalPaye)}
            </span>
          </div>
        </div>

        {/* Timeline des paiements */}
        <div className="space-y-4 relative">
          {/* Ligne verticale */}
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-slate-200"></div>

          {paiementsTries.map((paiement, index) => {
            let dateStr = 'N/A';
            try {
              const dateValue = paiement.date || paiement.date_paiement;
              if (dateValue) {
                dateStr = format(new Date(dateValue), 'dd MMMM yyyy', { locale: fr });
              }
            } catch (e) {
              dateStr = 'Date invalide';
            }

            return (
              <div key={index} className="relative pl-14">
                {/* Point sur la timeline */}
                <div className="absolute left-3 top-2 w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-md"></div>

                {/* Carte de paiement */}
                <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-lg text-slate-900">
                        {formatMontant(paiement.montant)}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-slate-600 mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>{dateStr}</span>
                      </div>
                    </div>
                    {paiement.valide && (
                      <Badge variant="success" className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Validé
                      </Badge>
                    )}
                  </div>

                  {paiement.reference && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                      <p className="text-xs text-slate-500">
                        Référence: <span className="font-mono text-slate-700">{paiement.reference}</span>
                      </p>
                    </div>
                  )}

                  {paiement.notes && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                      <p className="text-xs text-slate-600 italic">
                        {paiement.notes}
                      </p>
                    </div>
                  )}

                  {paiement.mode_paiement && (
                    <div className="mt-2">
                      <Badge variant="outline" className="text-xs">
                        {paiement.mode_paiement}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </CardContent>
    </Card>
  );
}
