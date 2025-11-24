import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from 'date-fns';

export default function PreviewTable({ data }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead className="font-semibold text-slate-900">Date</TableHead>
            <TableHead className="font-semibold text-slate-900">Fournisseur</TableHead>
            <TableHead className="font-semibold text-slate-900">Montant</TableHead>
            <TableHead className="font-semibold text-slate-900">Catégorie</TableHead>
            <TableHead className="font-semibold text-slate-900">Moyen paiement</TableHead>
            <TableHead className="font-semibold text-slate-900">Département</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, idx) => (
            <TableRow key={idx} className="hover:bg-slate-50">
              <TableCell className="font-medium">
                {row.date ? format(parseISO(row.date), 'dd/MM/yyyy') : '-'}
              </TableCell>
              <TableCell>{row.fournisseur || '-'}</TableCell>
              <TableCell className="font-semibold text-blue-900">
                {row.montant?.toLocaleString('fr-FR')} €
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {row.categorie || 'Autres'}
                </Badge>
              </TableCell>
              <TableCell className="text-slate-600">{row.moyen_paiement || '-'}</TableCell>
              <TableCell className="text-slate-600">{row.departement || '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}