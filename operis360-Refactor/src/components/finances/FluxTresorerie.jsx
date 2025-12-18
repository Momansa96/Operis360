import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency } from "../utils/CurrencyFormatter";

export default function FluxTresorerie({ paiementsClients, paiementsFournisseurs, depenses = [], emprunts = [], transactionsBancaires = [], config }) {
  const flux = useMemo(() => {
    const recettes = paiementsClients.map(p => ({
      ...p,
      type: 'Recette',
      date: p.date_paiement
    }));
    
    const depensesFournisseurs = paiementsFournisseurs.map(p => ({
      ...p,
      type: 'Dépense',
      date: p.date_paiement
    }));

    // Ajouter les dépenses enregistrées
    const depensesDirectes = depenses.map(d => ({
      ...d,
      type: 'Dépense',
      date: d.date,
      numero_facture: `DEP-${d.id.slice(0, 8)}`, // Générer une référence
      fournisseur_nom: d.fournisseur,
      client_nom: null,
      mode_paiement: d.mode_paiement || 'Non spécifié'
    }));

    // Ajouter les emprunts comme entrées de trésorerie (montants empruntés)
    const entreeEmprunts = emprunts.map(e => ({
      ...e,
      type: 'Recette',
      date: e.date_debut,
      numero_facture: `EMP-${e.id.slice(0, 8)}`, // Référence d'emprunt
      client_nom: null,
      fournisseur_nom: null,
      designation: e.libelle,
      preteur: e.preteur,
      montant: e.montant_initial,
      mode_paiement: 'Emprunt'
    }));

    // Extraire tous les remboursements d'emprunts comme sorties de trésorerie
    const remboursementsEmprunts = emprunts.flatMap(emprunt => {
      // Parser les paiements depuis le JSON
      let paiements = [];
      if (emprunt.paiements) {
        if (typeof emprunt.paiements === 'string') {
          try {
            paiements = JSON.parse(emprunt.paiements);
          } catch (e) {
            console.error('Erreur parsing paiements emprunt:', e);
            paiements = [];
          }
        } else if (Array.isArray(emprunt.paiements)) {
          paiements = emprunt.paiements;
        }
      }

      // Filtrer les paiements valides et les mapper en sorties de trésorerie
      return paiements
        .filter(p => p.montant && p.montant > 0 && (p.date || p.date_paiement))
        .map(p => ({
          type: 'Dépense',
          date: p.date || p.date_paiement,
          numero_facture: `REM-${emprunt.id.slice(0, 8)}`, // Référence remboursement
          client_nom: null,
          fournisseur_nom: null,
          designation: `Remboursement: ${emprunt.libelle}`,
          preteur: emprunt.preteur,
          montant: p.montant,
          mode_paiement: p.mode_paiement || 'Non spécifié',
          reference: p.reference
        }));
    });

    // Ajouter les transactions bancaires directes (crédits et débits)
    const transactionsBancairesFormatees = transactionsBancaires.map(t => {
      // Extraire le mode de paiement depuis les notes si présent (format: "Mode: XXX | notes...")
      let modePaiement = 'Transaction bancaire';
      if (t.notes && t.notes.startsWith('Mode: ')) {
        const match = t.notes.match(/^Mode: ([^|]+)/);
        if (match) {
          modePaiement = match[1].trim();
        }
      }

      return {
        ...t,
        type: t.type === 'Crédit' ? 'Recette' : 'Dépense',
        date: t.date_operation,
        numero_facture: t.reference || `TRX-${t.id.slice(0, 8)}`,
        client_nom: null,
        fournisseur_nom: null,
        designation: t.libelle,
        categorie: t.categorie,
        mode_paiement: modePaiement
      };
    });

    return [...recettes, ...depensesFournisseurs, ...depensesDirectes, ...entreeEmprunts, ...remboursementsEmprunts, ...transactionsBancairesFormatees]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 20);
  }, [paiementsClients, paiementsFournisseurs, depenses, emprunts, transactionsBancaires]);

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
                  <TableCell>
                    {f.designation ? (
                      <div className="flex flex-col">
                        <span className="font-medium">{f.designation}</span>
                        {(f.preteur || f.fournisseur_nom) && (
                          <span className="text-xs text-slate-500">
                            {f.preteur ? `Prêteur: ${f.preteur}` : f.fournisseur_nom}
                          </span>
                        )}
                        {f.reference && (
                          <span className="text-xs text-slate-400 font-mono">
                            Réf: {f.reference}
                          </span>
                        )}
                      </div>
                    ) : (
                      f.client_nom || f.fournisseur_nom
                    )}
                  </TableCell>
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