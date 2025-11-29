import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModerneMinimal({ document, type, config, client }) {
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
      {/* Header Minimaliste avec séparation */}
      <div className="flex justify-between items-start mb-16 pb-8 border-b-2 border-slate-200">
        <div>
          {config?.logo_url && (
            <img src={config.logo_url} alt="Logo" className="h-12 mb-6" />
          )}
          {config?.nom_entreprise && (
            <h2 className="text-xl font-light text-slate-900 mb-4">{config.nom_entreprise}</h2>
          )}
        </div>
        <div className="text-right">
          <div className="inline-block">
            <h1 className="text-5xl font-extralight text-slate-900 mb-2">
              {isDevis ? 'Devis' : 'Facture'}
            </h1>
            <p className="text-sm font-mono text-slate-500">{numero}</p>
          </div>
        </div>
      </div>

      {/* Info Grid avec séparations verticales */}
      <div className="grid grid-cols-3 gap-8 mb-16 pb-8 border-b border-slate-200">
        <div className="pr-8 border-r border-slate-200">
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">Facturé à</p>
          <p className="font-semibold text-slate-900">{client?.nom || document.client_nom}</p>
          {client?.adresse && <p className="text-sm text-slate-600 mt-1">{client.adresse}</p>}
        </div>
        <div className="pr-8 border-r border-slate-200">
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">Date d'émission</p>
          <p className="font-semibold text-slate-900">{format(new Date(document.date_emission), 'dd MMM yyyy', { locale: fr })}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">{isDevis ? 'Validité' : 'Échéance'}</p>
          <p className="font-semibold text-slate-900">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd MMM yyyy', { locale: fr })}</p>
        </div>
      </div>

      {/* Table Ultra Minimaliste */}
      <div className="mb-12">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-900">
              <th className="text-left py-4 font-medium text-sm uppercase tracking-wider text-slate-700">Description</th>
              <th className="text-right py-4 font-medium text-sm uppercase tracking-wider text-slate-700 w-20">Qté</th>
              <th className="text-right py-4 font-medium text-sm uppercase tracking-wider text-slate-700 w-32">Prix</th>
              <th className="text-right py-4 font-medium text-sm uppercase tracking-wider text-slate-700 w-32">Total</th>
            </tr>
          </thead>
          <tbody>
            {productLines.map((ligne, index) => (
              <tr key={index} className="border-b border-slate-100">
                <td className="py-4 text-slate-900">{ligne.produit_nom || ligne.designation}</td>
                <td className="text-right py-4 text-slate-600">{ligne.quantite}</td>
                <td className="text-right py-4 text-slate-600">{formatCurrency(ligne.prix_unitaire_ht || ligne.prix_unitaire, config)}</td>
                <td className="text-right py-4 font-medium text-slate-900">{formatCurrency(ligne.total_ht, config)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totaux avec séparations */}
      <div className="flex justify-end mb-12">
        <div className="w-96 space-y-3 pt-6 border-t border-slate-200">
          <div className="flex justify-between text-slate-600 pb-2">
            <span>Sous-total</span>
            <span className="font-medium">{formatCurrency(document.montant_ht || document.montant_total / 1.18, config)}</span>
          </div>
          <div className="flex justify-between text-slate-600 pb-3 border-b border-slate-200">
            <span>TVA</span>
            <span className="font-medium">{formatCurrency(document.montant_tva || (document.montant_total - document.montant_total / 1.18), config)}</span>
          </div>
          <div className="flex justify-between pt-3 border-t-2 border-slate-900">
            <span className="font-semibold text-lg text-slate-900">Total</span>
            <span className="font-semibold text-2xl text-slate-900">{formatCurrency(document.montant_total, config)}</span>
          </div>
        </div>
      </div>

      {/* Notes Minimalistes */}
      {document.notes && (
        <div className="mb-12 pt-8 border-t border-slate-200">
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-3">Notes</p>
          <p className="text-sm text-slate-600 leading-relaxed">{document.notes}</p>
        </div>
      )}

      {/* Footer Discret */}
      <div className="absolute bottom-12 left-16 right-16 text-xs text-slate-400">
        <div className="flex justify-between items-center">
          <div>
            {config?.nom_entreprise && <span>{config.nom_entreprise}</span>}
          </div>
          <div className="text-right">
            {config?.telephone && <span>Tél: {config.telephone}</span>}
            {config?.email && <span className="ml-4">{config.email}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
