import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck } from 'lucide-react';

const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function TopFournisseurs({ depenses }) {
  const topFournisseurs = useMemo(() => {
    const fournisseurMap = {};
    
    depenses.forEach((d) => {
      const fournisseur = d.fournisseur || d.fournisseur_nom || 'Non défini';
      const montant = d.montant_total || d.montant || 0;
      
      if (!fournisseurMap[fournisseur]) {
        fournisseurMap[fournisseur] = {
          nom: fournisseur,
          total: 0,
          count: 0
        };
      }
      fournisseurMap[fournisseur].total += montant;
      fournisseurMap[fournisseur].count += 1;
    });

    return Object.values(fournisseurMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [depenses]);

  const totalGeneral = depenses.reduce((sum, d) => sum + (d.montant_total || d.montant || 0), 0);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-500 text-white">
        <CardTitle className="flex items-center gap-2">
          <Truck className="w-5 h-5" />
          Top 10 Fournisseurs
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">Fournisseur</TableHead>
                <TableHead className="font-semibold text-right">Montant</TableHead>
                <TableHead className="font-semibold text-right">%</TableHead>
                <TableHead className="font-semibold text-right">Nb Achats</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topFournisseurs.map((f, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium">{f.nom}</TableCell>
                  <TableCell className="text-right font-semibold text-slate-900">
                    {formatMontant(f.total)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {((f.total / totalGeneral) * 100).toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-slate-600">
                    {f.count}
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