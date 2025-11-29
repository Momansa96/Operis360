import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function SimpleCompact({ document, type, config, client }) {
  const isDevis = type === 'devis';
  const numero = document.numero;

  // Parse product lines
  let productLines = [];
  if (document.items) {
    try {
      productLines = typeof document.items === 'string' ? JSON.parse(document.items) : document.items;
    } catch (e) {
      console.error('Error parsing items:', e);
    }
  }
  if (productLines.length === 0 && document.lignes) {
    try {
      productLines = typeof document.lignes === 'string' ? JSON.parse(document.lignes) : document.lignes;
    } catch (e) {
      console.error('Error parsing lignes:', e);
    }
  }
  if (!Array.isArray(productLines)) productLines = [];

  return (
    <div className="bg-white p-6 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm', boxSizing: 'border-box' }}>
      {/* Header Compact */}
      <div className="flex justify-between items-start mb-6 pb-4 border-b-2 border-slate-900">
        <div className="flex items-start gap-4">
          {config?.logo_url && (
            <img src={config.logo_url} alt="Logo" className="h-10" />
          )}
          <div className="text-xs leading-tight">
            {config?.nom_entreprise && <p className="font-bold text-sm text-slate-900 mb-1">{config.nom_entreprise}</p>}
            {config?.adresse && <p className="text-slate-600">{config.adresse}</p>}
            <p className="text-slate-600">
              {config?.telephone && <span>{config.telephone}</span>}
              {config?.email && <span className="ml-2">{config.email}</span>}
            </p>
          </div>
        </div>
        <div className="text-right">
          <h1 className="text-2xl font-bold text-slate-900">{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
          <p className="text-sm font-mono text-slate-600">{numero}</p>
          <p className="text-xs text-slate-500 mt-1">{format(new Date(document.date_emission), 'dd/MM/yyyy')}</p>
        </div>
      </div>

      {/* Info Compact */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-xs">
        <div className="bg-slate-50 p-3 rounded border border-slate-200">
          <p className="font-bold text-slate-900 mb-1">{client?.nom || document.client_nom}</p>
          {client?.adresse && <p className="text-slate-600">{client.adresse}</p>}
          {client?.telephone && <p className="text-slate-600">{client.telephone}</p>}
        </div>
        <div className="bg-slate-50 p-3 rounded border border-slate-200">
          <div className="flex justify-between mb-1">
            <span className="text-slate-600">Émission:</span>
            <span className="font-semibold">{format(new Date(document.date_emission), 'dd/MM/yyyy')}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-600">{isDevis ? 'Validité:' : 'Échéance:'}</span>
            <span className="font-semibold">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy')}</span>
          </div>
          {document.statut && (
            <div className="flex justify-between">
              <span className="text-slate-600">Statut:</span>
              <span className="font-semibold">{document.statut}</span>
            </div>
          )}
        </div>
      </div>

      {/* Table Compacte */}
      <div className="mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="text-left p-2 font-semibold text-xs">DESCRIPTION</th>
              <th className="text-right p-2 font-semibold text-xs w-16">QTÉ</th>
              <th className="text-right p-2 font-semibold text-xs w-24">P.U.</th>
              <th className="text-right p-2 font-semibold text-xs w-16">TVA</th>
              <th className="text-right p-2 font-semibold text-xs w-28">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {productLines.map((ligne, index) => (
              <tr key={index} className="border-b border-slate-200">
                <td className="p-2 text-slate-900">{ligne.produit_nom || ligne.designation}</td>
                <td className="text-right p-2 text-slate-700">{ligne.quantite}</td>
                <td className="text-right p-2 text-slate-700">{formatCurrency(ligne.prix_unitaire_ht || ligne.prix_unitaire, config)}</td>
                <td className="text-right p-2 text-slate-700">{ligne.tva}%</td>
                <td className="text-right p-2 font-semibold text-slate-900">{formatCurrency(ligne.total_ht, config)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totaux Compacts */}
      <div className="flex justify-end mb-6">
        <div className="w-72 bg-slate-900 text-white p-4 rounded">
          <div className="flex justify-between text-sm mb-2">
            <span>Total HT:</span>
            <span className="font-semibold">{formatCurrency(document.montant_ht || document.montant_total / 1.18, config)}</span>
          </div>
          <div className="flex justify-between text-sm mb-3 pb-3 border-b border-slate-700">
            <span>TVA:</span>
            <span className="font-semibold">{formatCurrency(document.montant_tva || (document.montant_total - document.montant_total / 1.18), config)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-lg">TOTAL TTC:</span>
            <span className="font-bold text-2xl">{formatCurrency(document.montant_total, config)}</span>
          </div>
        </div>
      </div>

      {/* Notes Compactes */}
      {document.notes && (
        <div className="mb-6 p-3 bg-slate-50 rounded border border-slate-200">
          <p className="text-xs font-bold text-slate-700 mb-1">NOTES</p>
          <p className="text-xs text-slate-600 leading-relaxed">{document.notes}</p>
        </div>
      )}

      {/* Footer Compact */}
      <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-200">
        <p>{config?.nom_entreprise} | {config?.telephone} | {config?.email}</p>
      </div>
    </div>
  );
}
