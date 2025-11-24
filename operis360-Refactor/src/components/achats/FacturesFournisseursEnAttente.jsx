import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function FacturesFournisseursEnAttente({ achats }) {
  const achatsNonPayes = achats.filter(a => 
    a.statut_paiement === 'Non payé' || a.statut_paiement === 'Partiel'
  );

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'Non payé':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Partiel':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'En retard':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  if (achatsNonPayes.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <AlertCircle className="w-5 h-5 text-emerald-600" />
            Factures fournisseurs en attente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-slate-600 py-8">
            Toutes les factures fournisseurs sont payées ! 🎉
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
          Factures fournisseurs en attente ({achatsNonPayes.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">N° Facture</TableHead>
                <TableHead className="font-semibold">Fournisseur</TableHead>
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="font-semibold">Échéance</TableHead>
                <TableHead className="font-semibold">Montant</TableHead>
                <TableHead className="font-semibold">Payé</TableHead>
                <TableHead className="font-semibold">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {achatsNonPayes.map((a) => {
                const isEnRetard = new Date(a.date_echeance) < new Date() && a.statut_paiement !== 'Payé';
                return (
                  <TableRow key={a.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium font-mono">{a.numero_facture}</TableCell>
                    <TableCell>{a.fournisseur_nom}</TableCell>
                    <TableCell>{format(parseISO(a.date_achat), 'dd MMM yyyy', { locale: fr })}</TableCell>
                    <TableCell className={isEnRetard ? 'text-red-600 font-semibold' : ''}>
                      {format(parseISO(a.date_echeance), 'dd MMM yyyy', { locale: fr })}
                    </TableCell>
                    <TableCell className="font-semibold">{a.montant_ttc.toLocaleString('fr-FR')} €</TableCell>
                    <TableCell>{(a.montant_paye || 0).toLocaleString('fr-FR')} €</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`border ${getStatutColor(a.statut_paiement)}`}>
                        {isEnRetard ? 'En retard' : a.statut_paiement}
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