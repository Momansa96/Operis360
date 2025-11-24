import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle } from 'lucide-react';

const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function StockList({ produits }) {
  if (produits.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="py-20 text-center">
          <p className="text-slate-600">Aucun produit trouvé</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">Produit</TableHead>
                <TableHead className="font-semibold">Stock Initial</TableHead>
                <TableHead className="font-semibold">Stock Actuel</TableHead>
                <TableHead className="font-semibold">Stock Min</TableHead>
                <TableHead className="font-semibold">Valeur</TableHead>
                <TableHead className="font-semibold">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {produits.map((p) => {
                const stockActuel = p.stock || 0;
                const stockInitial = p.stock_initial || 0;
                const enAlerte = stockActuel <= p.stock_minimum;
                const enRupture = stockActuel === 0;
                const valeur = stockActuel * (p.prix_achat || p.prix_vente_ht);
                
                return (
                  <TableRow key={p.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium">{p.nom}</TableCell>
                    <TableCell className="text-slate-600">
                      {stockInitial} {p.unite}
                    </TableCell>
                    <TableCell className={`font-semibold ${
                      enRupture ? 'text-red-700' : enAlerte ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      {stockActuel} {p.unite}
                    </TableCell>
                    <TableCell className="text-slate-600">{p.stock_minimum} {p.unite}</TableCell>
                    <TableCell className="font-medium">{formatMontant(valeur)}</TableCell>
                    <TableCell>
                      {enRupture ? (
                        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Rupture
                        </Badge>
                      ) : enAlerte ? (
                        <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Alerte
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          OK
                        </Badge>
                      )}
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