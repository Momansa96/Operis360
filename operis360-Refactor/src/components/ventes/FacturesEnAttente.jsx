import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from "../utils/CurrencyFormatter";

export default function FacturesEnAttente({ factures }) {
  const config = useAppConfig();
  const facturesNonPayees = factures.filter(f =>
    f.statut === 'Non payée' || f.statut === 'Partielle'
  );

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'Non payée':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Partielle':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'En retard':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  if (facturesNonPayees.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <AlertCircle className="w-5 h-5 text-emerald-600" />
            Factures en attente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-slate-600 py-8">
            Toutes les factures sont payées ! 🎉
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <AlertCircle className="w-5 h-5 text-amber-600" />
          Factures en attente ({facturesNonPayees.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">N° Facture</TableHead>
                <TableHead className="font-semibold">Client</TableHead>
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="font-semibold">Échéance</TableHead>
                <TableHead className="font-semibold">Montant</TableHead>
                <TableHead className="font-semibold">Payé</TableHead>
                <TableHead className="font-semibold">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {facturesNonPayees.map((f) => {
                const isEnRetard = new Date(f.date_echeance) < new Date() && f.statut !== 'Payée';
                return (
                  <TableRow key={f.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium font-mono">{f.numero}</TableCell>
                    <TableCell>{f.client_nom}</TableCell>
                    <TableCell>{format(parseISO(f.date_emission), 'dd MMM yyyy', { locale: fr })}</TableCell>
                    <TableCell className={isEnRetard ? 'text-red-600 font-semibold' : ''}>
                      {format(parseISO(f.date_echeance), 'dd MMM yyyy', { locale: fr })}
                    </TableCell>
                    <TableCell className="font-semibold">{formatCurrency(f.montant_total || 0, config)}</TableCell>
                    <TableCell>{formatCurrency(f.montant_paye || 0, config)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`border ${getStatutColor(f.statut)}`}>
                        {isEnRetard ? 'En retard' : f.statut}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}