import React, { useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

// Fonction pour formater les montants
const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function PaiementsStats({ paiements, factures }) {
  const stats = useMemo(() => {
    const totalEncaisse = paiements.reduce((sum, p) => sum + p.montant, 0);

    const totalFacture = factures.reduce((sum, f) => sum + f.montant_total, 0);
    const totalPaye = factures.reduce((sum, f) => sum + (f.montant_paye || 0), 0);
    const totalEnAttente = totalFacture - totalPaye;
    
    const facturesPayees = factures.filter(f => f.statut === 'Payée').length;
    const facturesEnAttente = factures.filter(f =>
      f.statut === 'Non payée' || f.statut === 'Partielle'
    ).length;

    const tauxEncaissement = totalFacture > 0 ? (totalPaye / totalFacture * 100).toFixed(1) : 0;

    return {
      totalEncaisse,
      totalEnAttente,
      facturesPayees,
      facturesEnAttente,
      tauxEncaissement
    };
  }, [paiements, factures]);

  return (
    <div className="grid md:grid-cols-4 gap-6">
      <Card className="border-none shadow-lg bg-gradient-to-br from-emerald-50 to-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Total encaissé</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatMontant(stats.totalEncaisse)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg bg-gradient-to-br from-amber-50 to-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">En attente</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatMontant(stats.totalEnAttente)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Factures payées</p>
              <p className="text-2xl font-bold text-slate-900">
                {stats.facturesPayees}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-500 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Taux d'encaissement</p>
              <p className="text-2xl font-bold text-slate-900">
                {stats.tauxEncaissement}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}