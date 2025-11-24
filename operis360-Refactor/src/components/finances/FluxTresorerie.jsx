import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency } from "../utils/CurrencyFormatter";

export default function FluxTresorerie({ paiementsClients, paiementsFournisseurs, config }) {
  const flux = useMemo(() => {
    const recettes = paiementsClients.map(p => ({
      ...p,
      type: 'Recette',
      date: p.date_paiement
    }));
    
    const depenses = paiementsFournisseurs.map(p => ({
      ...p,
      type: 'Dépense',
      date: p.date_paiement
    }));

    return [...recettes, ...depenses]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 20);
  }, [paiementsClients, paiementsFournisseurs]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="text-slate-900">
          Flux de trésorerie récents
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="font-semibold">Type</TableHead>
                <TableHead className="font-semibold">Référence</TableHead>
                <TableHead className="font-semibold">Description</TableHead>
                <TableHead className="font-semibold">Montant</TableHead>
                <TableHead className="font-semibold">Mode</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flux.map((f, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50">
                  <TableCell>{format(parseISO(f.date), 'dd MMM yyyy', { locale: fr })}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={f.type === 'Recette' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                        : 'bg-orange-50 text-orange-800 border-orange-200'
                      }
                    >
                      {f.type === 'Recette' ? (
                        <TrendingUp className="w-3 h-3 mr-1" />
                      ) : (
                        <TrendingDown className="w-3 h-3 mr-1" />
                      )}
                      {f.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{f.numero_facture}</TableCell>
                  <TableCell>{f.client_nom || f.fournisseur_nom}</TableCell>
                  <TableCell className={`font-semibold ${
                    f.type === 'Recette' ? 'text-emerald-700' : 'text-orange-700'
                  }`}>
                    {f.type === 'Recette' ? '+' : '-'} {formatCurrency(f.montant, config)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{f.mode_paiement}</Badge>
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