import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Calendar, Building2, Tag, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const CLASSIFICATION_COLORS = {
  A: { bg: 'bg-red-100', text: 'text-red-800', label: 'Priorité A' },
  B: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Priorité B' },
  C: { bg: 'bg-green-100', text: 'text-green-800', label: 'Priorité C' }
};

export default function DepensesList({ depenses, onDelete, isDeleting }) {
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
                <th className="text-right p-4 text-sm font-semibold text-slate-700">Quantité</th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">Prix Unit.</th>
                <th className="text-right p-4 text-sm font-semibold text-slate-700">Montant</th>
                <th className="text-center p-4 text-sm font-semibold text-slate-700">Catégorie</th>
                <th className="text-center p-4 text-sm font-semibold text-slate-700">Classe</th>
                <th className="text-center p-4 text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {depenses.map((depense) => {
                const classifInfo = CLASSIFICATION_COLORS[depense.classification_abc] || CLASSIFICATION_COLORS.C;
                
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
                      {depense.reference && (
                        <p className="text-xs text-slate-500">Réf: {depense.reference}</p>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        {depense.fournisseur}
                      </div>
                    </td>
                    <td className="p-4 text-right text-slate-900 font-medium">
                      {depense.quantite}
                    </td>
                    <td className="p-4 text-right text-slate-700">
                      {depense.prix_unitaire.toLocaleString('fr-FR')} FCFA
                    </td>
                    <td className="p-4 text-right">
                      <p className="font-bold text-slate-900">
                        {depense.montant.toLocaleString('fr-FR')} FCFA
                      </p>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="text-xs">
                        {depense.categorie}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">
                      <Badge className={`${classifInfo.bg} ${classifInfo.text}`}>
                        {classifInfo.label}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(depense)}
                        disabled={isDeleting}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}