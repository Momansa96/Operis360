import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Trash2, Calendar, Building2, Tag, DollarSign, CheckCircle, AlertCircle, Settings } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import PaiementsDepense from "./PaiementsDepense";

const CLASSIFICATION_COLORS = {
  A: { bg: 'bg-red-100', text: 'text-red-800', label: 'Priorité A' },
  B: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Priorité B' },
  C: { bg: 'bg-green-100', text: 'text-green-800', label: 'Priorité C' }
};

export default function DepensesList({ depenses, onDelete, isDeleting, config }) {
  const [selectedDepense, setSelectedDepense] = useState(null);
  const [paiementsModalOpen, setPaiementsModalOpen] = useState(false);

  const formatMontant = (montant) => {
    return montant.toLocaleString('fr-FR') + ' ' + (config?.symbole_devise || 'FCFA');
  };

  const getStatutBadge = (statut) => {
    const variants = {
      "Payé": { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: CheckCircle },
      "Partiellement payé": { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-200", icon: AlertCircle },
      "Non payé": { bg: "bg-slate-100", text: "text-slate-800", border: "border-slate-200", icon: AlertCircle },
      "En retard": { bg: "bg-red-100", text: "text-red-800", border: "border-red-200", icon: AlertCircle },
    };

    const variant = variants[statut] || variants["Non payé"];
    const Icon = variant.icon;

    return (
      <Badge className={`${variant.bg} ${variant.text} ${variant.border} text-xs`}>
        <Icon className="w-3 h-3 mr-1" />
        {statut}
      </Badge>
    );
  };

  const openPaiementsModal = (depense) => {
    setSelectedDepense(depense);
    setPaiementsModalOpen(true);
  };
  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tag className="w-5 h-5" />
          Dépenses enregistrées ({depenses.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-slate-700">Date</th>
                <th className="text-left p-4 text-sm font-semibold text-slate-700">Désignation</th>
                <th className="text-left p-4 text-sm font-semibold text-slate-700">Fournisseur</th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">Montant</th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">Payé</th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">Reste</th>
                <th className="text-center p-4 text-sm font-semibold text-slate-700">Statut</th>
                <th className="text-center p-4 text-sm font-semibold text-slate-700">Catégorie</th>
                <th className="text-center p-4 text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {depenses.map((depense) => {
                const montantPaye = depense.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
                const resteAPayer = depense.montant - montantPaye;

                return (
                  <tr key={depense.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(depense.date), 'dd/MM/yyyy', { locale: fr })}
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-slate-900">{depense.designation}</p>
                      {depense.notes && (
                        <p className="text-xs text-slate-500">{depense.notes.substring(0, 50)}</p>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        {depense.fournisseur}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <p className="font-bold text-slate-900">
                        {formatMontant(depense.montant)}
                      </p>
                    </td>
                    <td className="p-4 text-right">
                      <p className="font-semibold text-emerald-700">
                        {formatMontant(montantPaye)}
                      </p>
                    </td>
                    <td className="p-4 text-right">
                      <p className={`font-semibold ${resteAPayer > 0 ? 'text-orange-700' : 'text-slate-500'}`}>
                        {formatMontant(resteAPayer)}
                      </p>
                    </td>
                    <td className="p-4 text-center">
                      {getStatutBadge(depense.statut_paiement || "Non payé")}
                    </td>
                    <td className="p-4 text-center">
                      {depense.categorie ? (
                        <Badge variant="outline" className="text-xs">
                          {depense.categorie}
                        </Badge>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 px-3 border-slate-300 hover:bg-slate-100"
                            >
                              <Settings className="h-4 w-4 text-slate-700" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => openPaiementsModal(depense)}
                              className="cursor-pointer"
                            >
                              <DollarSign className="mr-2 h-4 w-4 text-blue-900" />
                              <span>Gérer les paiements</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onDelete(depense)}
                              disabled={isDeleting}
                              className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              <span>Supprimer</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>

      {selectedDepense && (
        <PaiementsDepense
          depense={selectedDepense}
          open={paiementsModalOpen}
          onClose={() => {
            setPaiementsModalOpen(false);
            setSelectedDepense(null);
          }}
          formatMontant={formatMontant}
        />
      )}
    </Card>
  );
}