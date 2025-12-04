import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingDown, DollarSign, CheckCircle } from "lucide-react";
import { format, addMonths } from "date-fns";
import { fr } from "date-fns/locale";

export default function Echeancier({ emprunt, paiements, formatMontant }) {
  const echeancier = useMemo(() => {
    if (!emprunt.duree_mois || !emprunt.taux_interet) {
      return [];
    }

    const montantInitial = emprunt.montant_initial;
    const tauxMensuel = emprunt.taux_interet / 100 / 12;
    const nbMois = emprunt.duree_mois;

    // Calcul de la mensualité avec formule d'amortissement
    const mensualiteCalculee = tauxMensuel > 0
      ? (montantInitial * tauxMensuel) / (1 - Math.pow(1 + tauxMensuel, -nbMois))
      : montantInitial / nbMois;

    // Arrondir la mensualité à l'entier le plus proche pour avoir un chiffre rond
    const mensualiteArrondie = Math.round(mensualiteCalculee);

    // Calculer le montant total remboursé
    const montantRembourse = emprunt.montant_rembourse || 0;

    let capitalRestant = montantInitial;
    let montantCumule = 0;
    const tableau = [];
    const dateDebut = new Date(emprunt.date_debut);

    for (let mois = 1; mois <= nbMois; mois++) {
      const interets = Math.round(capitalRestant * tauxMensuel);

      // Pour le dernier mois, ajuster la mensualité pour rembourser exactement le capital restant
      let mensualite;
      let remboursementCapital;

      if (mois === nbMois) {
        // Dernière mensualité = capital restant + intérêts du dernier mois
        mensualite = Math.round(capitalRestant + interets);
        remboursementCapital = capitalRestant;
      } else {
        mensualite = mensualiteArrondie;
        remboursementCapital = mensualite - interets;
      }

      capitalRestant = Math.max(0, capitalRestant - remboursementCapital);

      const dateEcheance = addMonths(dateDebut, mois);

      // Vérifier si ce mois a été payé en fonction du montant cumulé
      // Un mois est considéré comme payé si le montant remboursé couvre cette mensualité
      const montantCumuleAvant = montantCumule;
      montantCumule += mensualite;
      const paye = montantRembourse >= montantCumule;

      tableau.push({
        mois,
        date: dateEcheance,
        mensualite,
        interets,
        capital: remboursementCapital,
        capitalRestant,
        paye,
        montantCumule
      });
    }

    return tableau;
  }, [emprunt, paiements]);

  if (!emprunt.duree_mois || !emprunt.taux_interet) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-6 text-center text-slate-500">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>Aucun échéancier disponible</p>
          <p className="text-sm mt-2">La durée et le taux d'intérêt sont requis</p>
        </CardContent>
      </Card>
    );
  }

  const totaux = echeancier.reduce((acc, ligne) => ({
    mensualites: acc.mensualites + ligne.mensualite,
    interets: acc.interets + ligne.interets,
    capital: acc.capital + ligne.capital
  }), { mensualites: 0, interets: 0, capital: 0 });

  const nbPaiements = echeancier.filter(e => e.paye).length;

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Échéancier de remboursement
          </span>
          <Badge variant="secondary" className="bg-white text-blue-900">
            {nbPaiements} / {echeancier.length} mois payés
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Résumé */}
        <div className="p-4 bg-slate-50 border-b grid md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-xs text-slate-600 mb-1">Mensualité</p>
            <p className="text-lg font-bold text-slate-900">
              {formatMontant(echeancier[0]?.mensualite || 0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-600 mb-1">Total intérêts</p>
            <p className="text-lg font-bold text-orange-600">
              {formatMontant(totaux.interets)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-600 mb-1">Coût total</p>
            <p className="text-lg font-bold text-red-600">
              {formatMontant(totaux.mensualites)}
            </p>
          </div>
        </div>

        {/* Tableau */}
        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow>
                <TableHead className="font-semibold">Mois</TableHead>
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="font-semibold text-right">Mensualité</TableHead>
                <TableHead className="font-semibold text-right">Intérêts</TableHead>
                <TableHead className="font-semibold text-right">Capital</TableHead>
                <TableHead className="font-semibold text-right">Restant</TableHead>
                <TableHead className="font-semibold text-center">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {echeancier.map((ligne) => (
                <TableRow
                  key={ligne.mois}
                  className={ligne.paye ? 'bg-green-50 hover:bg-green-100' : 'hover:bg-slate-50'}
                >
                  <TableCell className="font-medium">
                    {ligne.mois}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {format(ligne.date, 'MMM yyyy', { locale: fr })}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatMontant(ligne.mensualite)}
                  </TableCell>
                  <TableCell className="text-right text-orange-600">
                    {formatMontant(ligne.interets)}
                  </TableCell>
                  <TableCell className="text-right text-blue-600">
                    {formatMontant(ligne.capital)}
                  </TableCell>
                  <TableCell className="text-right text-slate-700">
                    {formatMontant(ligne.capitalRestant)}
                  </TableCell>
                  <TableCell className="text-center">
                    {ligne.paye ? (
                      <Badge variant="success" className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Payé
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-slate-600">
                        À payer
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
