import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

// Fonction pour formater les montants
const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function PaiementsList({ paiements }) {
  if (paiements.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            Historique des paiements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-slate-600 py-8">Aucun paiement enregistré</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <CreditCard className="w-5 h-5 text-emerald-600" />
          Historique des paiements ({paiements.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="font-semibold">N° Facture</TableHead>
                <TableHead className="font-semibold">Client</TableHead>
                <TableHead className="font-semibold">Montant</TableHead>
                <TableHead className="font-semibold">Mode</TableHead>
                <TableHead className="font-semibold">Référence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paiements.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell>{format(parseISO(p.date_paiement), 'dd MMM yyyy', { locale: fr })}</TableCell>
                  <TableCell className="font-medium font-mono">{p.numero_facture}</TableCell>
                  <TableCell>{p.client_nom}</TableCell>
                  <TableCell className="font-semibold text-emerald-700">
                    + {formatMontant(p.montant)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                      {p.mode_paiement}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-600">{p.reference || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}