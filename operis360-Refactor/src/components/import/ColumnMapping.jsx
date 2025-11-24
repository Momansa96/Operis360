import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const expectedColumns = [
  { key: 'date', label: 'Date' },
  { key: 'fournisseur', label: 'Fournisseur' },
  { key: 'montant', label: 'Montant' },
  { key: 'categorie', label: 'Catégorie' },
  { key: 'moyen_paiement', label: 'Moyen de paiement' },
  { key: 'departement', label: 'Département' },
  { key: 'reference', label: 'Référence' }
];

export default function ColumnMapping({ fileColumns, mapping, setMapping }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 mb-4">
        Associez les colonnes de votre fichier avec les champs attendus :
      </p>
      
      {expectedColumns.map(col => (
        <div key={col.key} className="flex items-center gap-4">
          <div className="w-40">
            <label className="text-sm font-medium text-slate-700">{col.label}</label>
          </div>
          <Select 
            value={mapping[col.key] || ''} 
            onValueChange={(value) => setMapping({ ...mapping, [col.key]: value })}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Sélectionner une colonne" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>-- Ignorer --</SelectItem>
              {fileColumns.map(fcol => (
                <SelectItem key={fcol} value={fcol}>{fcol}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
}