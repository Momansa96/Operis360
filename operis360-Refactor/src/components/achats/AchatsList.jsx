import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AchatsList({ achats, onEdit }) {
  const getStatutColor = (statut) => {
    switch (statut) {
      case 'Non payé':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Partiel':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Payé':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'En retard':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  if (achats.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="py-20 text-center">
          <p className="text-slate-600">Aucune facture fournisseur enregistrée</p>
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
                <TableHead className="font-semibold">N° Facture</TableHead>
                <TableHead className="font-semibold">Fournisseur</TableHead>
                <TableHead className="font-semibold">Catégorie</TableHead>
                <TableHead className="font-semibold">Date</TableHead>
                <TableHead className="font-semibold">Échéance</TableHead>
                <TableHead className="font-semibold">Montant TTC</TableHead>
                <TableHead className="font-semibold">Payé</TableHead>
                <TableHead className="font-semibold">Statut</TableHead>
                <TableHead className="font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {achats.map((a) => (
                <TableRow key={a.id} className="hover:bg-slate-50">
                  <TableCell className="font-medium font-mono">{a.numero_facture}</TableCell>
                  <TableCell>{a.fournisseur_nom}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{a.categorie}</Badge>
                  </TableCell>
                  <TableCell>{format(parseISO(a.date_achat), 'dd MMM yyyy', { locale: fr })}</TableCell>
                  <TableCell>{format(parseISO(a.date_echeance), 'dd MMM yyyy', { locale: fr })}</TableCell>
                  <TableCell className="font-semibold">{a.montant_ttc?.toLocaleString('fr-FR')} €</TableCell>
                  <TableCell>{(a.montant_paye || 0).toLocaleString('fr-FR')} €</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`border ${getStatutColor(a.statut_paiement)}`}>
                      {a.statut_paiement}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(a)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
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