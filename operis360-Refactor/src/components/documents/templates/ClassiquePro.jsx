import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ClassiquePro({ document, type, config, client }) {
  console.log('🎨 ClassiquePro - config reçue:', config);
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
      {/* Header avec bandeau bleu marine */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white p-6 -mx-6 -mt-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            {config?.logo_url && (
              <img src={config.logo_url} alt="Logo" className="h-16 mb-4 brightness-0 invert" />
            )}
            {config?.nom_entreprise && <h2 className="text-2xl font-bold mb-2">{config.nom_entreprise}</h2>}
            <div className="text-sm opacity-90">
              {config?.adresse && <p>{config.adresse}</p>}
              {config?.telephone && <p>Tél: {config.telephone}</p>}
              {config?.email && <p>{config.email}</p>}
            </div>
          </div>
          <div className="text-right">
            <h1 className="text-4xl font-bold mb-2">
              {isDevis ? 'DEVIS' : 'FACTURE'}
            </h1>
            <p className="text-xl font-mono">{numero}</p>
            <p className="text-sm mt-2 opacity-75">
              {format(new Date(document.date_emission), 'dd MMMM yyyy', { locale: fr })}
            </p>
          </div>
        </div>
      </div>

      {/* Info Client et Dates */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-sm font-bold uppercase text-slate-600 mb-3 pb-2 border-b-2 border-slate-800">Client</h3>
          <p className="font-bold text-lg text-slate-900 mb-1">{client?.nom || document.client_nom}</p>
          {client?.adresse && <p className="text-sm text-slate-600">{client.adresse}</p>}
          {client?.telephone && <p className="text-sm text-slate-600">{client.telephone}</p>}
          {client?.email && <p className="text-sm text-slate-600">{client.email}</p>}
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase text-slate-600 mb-3 pb-2 border-b-2 border-slate-800">Informations</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Date d'émission:</span>
              <span className="font-semibold">{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">{isDevis ? 'Date de validité:' : "Date d'échéance:"}</span>
              <span className="font-semibold">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</span>
            </div>
            {document.statut && (
              <div className="flex justify-between">
                <span className="text-slate-600">Statut:</span>
                <span className="font-semibold text-slate-800">{document.statut}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table des produits */}
      <div className="mb-8">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-800 text-white">
              <th className="text-left p-3 font-semibold">Description</th>
              <th className="text-right p-3 font-semibold w-20">Qté</th>
              <th className="text-right p-3 font-semibold w-28">P.U. HT</th>
              <th className="text-right p-3 font-semibold w-20">TVA</th>
              <th className="text-right p-3 font-semibold w-32">Total HT</th>
            </tr>
          </thead>
          <tbody>
            {productLines.map((ligne, index) => (
              <tr key={index} className="border-b border-slate-200 hover:bg-slate-50">
                <td className="p-3 text-slate-900">{ligne.produit_nom || ligne.designation}</td>
                <td className="text-right p-3 text-slate-700">{ligne.quantite}</td>
                <td className="text-right p-3 text-slate-700">{formatCurrency(ligne.prix_unitaire_ht || ligne.prix_unitaire, config)}</td>
                <td className="text-right p-3 text-slate-700">{ligne.tva}%</td>
                <td className="text-right p-3 font-semibold text-slate-900">{formatCurrency(ligne.total_ht, config)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totaux */}
      <div className="flex justify-end mb-8">
        <div className="w-80">
          <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
            <div className="flex justify-between mb-3 pb-3 border-b border-slate-300">
              <span className="text-slate-600">Total HT:</span>
              <span className="font-semibold text-lg">{formatCurrency(document.montant_ht || document.montant_total / 1.18, config)}</span>
            </div>
            <div className="flex justify-between mb-3 pb-3 border-b border-slate-300">
              <span className="text-slate-600">TVA:</span>
              <span className="font-semibold text-lg">{formatCurrency(document.montant_tva || (document.montant_total - document.montant_total / 1.18), config)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-800 font-bold text-lg">Total TTC:</span>
              <span className="font-bold text-2xl text-slate-800">{formatCurrency(document.montant_total, config)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {document.notes && (
        <div className="mb-8">
          <h3 className="text-sm font-bold uppercase text-slate-600 mb-3 pb-2 border-b-2 border-slate-800">Notes</h3>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{document.notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-xs text-slate-500 pt-8 border-t border-slate-200">
        <p className="font-semibold mb-1">{config?.nom_entreprise}</p>
        <p>{config?.adresse} | Tél: {config?.telephone} | {config?.email}</p>
      </div>
    </div>
  );
}
