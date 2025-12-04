import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { format, addMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Composant Plan de Trésorerie Mensuel
 * Affiche les prévisions de trésorerie sur 6 mois
 */
export default function PlanTresorerie({
  factures = [],
  achats = [],
  depenses = [],
  soldeTresorerieActuel = 0,
  formatMontant
}) {
  // Calculer les prévisions pour les 6 prochains mois
  const planMensuel = useMemo(() => {
    const mois = [];
    const aujourdhui = new Date();

    for (let i = 0; i < 6; i++) {
      const debutMois = startOfMonth(addMonths(aujourdhui, i));
      const finMois = endOfMonth(addMonths(aujourdhui, i));

      // Entrées prévues = Factures à échéance ce mois
      const entreesPrevues = factures
        .filter(f => {
          if (!f.date_echeance) return false;
          const echeance = new Date(f.date_echeance);
          return isWithinInterval(echeance, { start: debutMois, end: finMois });
        })
        .reduce((sum, f) => {
          const montantRestant = (f.montant_total || f.montant_ttc || 0) - (f.montant_paye || 0);
          return sum + montantRestant;
        }, 0);

      // Sorties prévues = Achats à échéance + Dépenses à échéance
      const sortiesAchats = achats
        .filter(a => {
          if (!a.date_echeance) return false;
          const echeance = new Date(a.date_echeance);
          return isWithinInterval(echeance, { start: debutMois, end: finMois });
        })
        .reduce((sum, a) => {
          const montantPaye = (a.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
          return sum + ((a.montant_total || 0) - montantPaye);
        }, 0);

      const sortiesDepenses = depenses
        .filter(d => {
          if (!d.date_echeance) return false;
          const echeance = new Date(d.date_echeance);
          return isWithinInterval(echeance, { start: debutMois, end: finMois });
        })
        .reduce((sum, d) => {
          const montantPaye = (d.paiements || []).reduce((s, p) => s + (p.montant || 0), 0);
          return sum + ((d.montant || 0) - montantPaye);
        }, 0);

      const sortiesPrevues = sortiesAchats + sortiesDepenses;

      // Solde prévisionnel = Solde actuel (cumulé) + Entrées - Sorties
      const soldePrevu = (i === 0 ? soldeTresorerieActuel : mois[i - 1].soldeCumule) + entreesPrevues - sortiesPrevues;

      mois.push({
        mois: debutMois,
        label: format(debutMois, 'MMMM yyyy', { locale: fr }),
        entreesPrevues,
        sortiesPrevues,
        soldeMois: entreesPrevues - sortiesPrevues,
        soldeCumule: soldePrevu,
      });
    }

    return mois;
  }, [factures, achats, depenses, soldeTresorerieActuel]);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Plan de Trésorerie sur 6 mois
        </CardTitle>
        <p className="text-sm text-slate-600 mt-2">
          Prévisions basées sur les factures et échéances enregistrées
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b-2 border-slate-200">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-slate-700">Mois</th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">
                  <div className="flex items-center justify-end gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    Entrées prévues
                  </div>
                </th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">
                  <div className="flex items-center justify-end gap-2">
                    <TrendingDown className="w-4 h-4 text-orange-600" />
                    Sorties prévues
                  </div>
                </th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">
                  Solde du mois
                </th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">
                  <div className="flex items-center justify-end gap-2">
                    <Wallet className="w-4 h-4 text-blue-600" />
                    Solde cumulé
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {planMensuel.map((mois, index) => {
                const isCurrentMonth = index === 0;
                const isCritical = mois.soldeCumule < 0;
                const isWarning = mois.soldeCumule > 0 && mois.soldeCumule < 100000; // Seuil d'alerte

                return (
                  <tr
                    key={mois.label}
                    className={`
                      hover:bg-slate-50 transition-colors
                      ${isCurrentMonth ? 'bg-blue-50 font-medium' : ''}
                      ${isCritical ? 'bg-red-50' : ''}
                      ${isWarning ? 'bg-amber-50' : ''}
                    `}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {isCurrentMonth && (
                          <span className="px-2 py-0.5 text-xs bg-blue-600 text-white rounded-full">
                            En cours
                          </span>
                        )}
                        <span className="capitalize font-medium">{mois.label}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right text-emerald-700 font-semibold">
                      + {formatMontant(mois.entreesPrevues)}
                    </td>
                    <td className="p-4 text-right text-orange-700 font-semibold">
                      - {formatMontant(mois.sortiesPrevues)}
                    </td>
                    <td className={`p-4 text-right font-semibold ${
                      mois.soldeMois >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {formatMontant(mois.soldeMois)}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className={`text-lg font-bold ${
                          mois.soldeCumule >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {formatMontant(mois.soldeCumule)}
                        </span>
                        {isCritical && (
                          <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">
                            ⚠️ Critique
                          </span>
                        )}
                        {isWarning && !isCritical && (
                          <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-full">
                            ⚠️ Faible
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Légende */}
        <div className="mt-6 p-4 bg-slate-50 rounded-lg">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Légende</h4>
          <div className="grid md:grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-blue-50 border border-blue-200 rounded mt-0.5"></div>
              <div>
                <p className="font-medium text-slate-700">Mois en cours</p>
                <p className="text-xs text-slate-500">Prévisions du mois actuel</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-amber-50 border border-amber-200 rounded mt-0.5"></div>
              <div>
                <p className="font-medium text-slate-700">Alerte faible trésorerie</p>
                <p className="text-xs text-slate-500">Solde positif mais &lt; 100 000 FCFA</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-red-50 border border-red-200 rounded mt-0.5"></div>
              <div>
                <p className="font-medium text-slate-700">Solde négatif</p>
                <p className="text-xs text-slate-500">Trésorerie en déficit prévisionnel</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Wallet className="w-4 h-4 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-slate-700">Solde cumulé</p>
                <p className="text-xs text-slate-500">Trésorerie prévisionnelle fin de mois</p>
              </div>
            </div>
          </div>
        </div>

        {/* Avertissement si pas de données */}
        {planMensuel.every(m => m.entreesPrevues === 0 && m.sortiesPrevues === 0) && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800">
              <strong>ℹ️ Information :</strong> Aucune échéance enregistrée sur les 6 prochains mois.
              Ajoutez des dates d'échéance à vos factures, achats et dépenses pour voir les prévisions.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
