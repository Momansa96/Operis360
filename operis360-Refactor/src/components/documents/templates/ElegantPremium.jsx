import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ElegantPremium({ document, type, config, client }) {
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
    <div className="bg-white p-6 mx-auto relative" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm', boxSizing: 'border-box' }}>
      {/* Accent doré latéral subtil */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400 opacity-60"></div>

      {/* Header Élégant */}
      <div className="mb-12 pb-8 border-b-2 border-amber-300">
        <div className="flex justify-between items-start">
          <div>
            {config?.logo_url && (
              <img src={config.logo_url} alt="Logo" className="h-16 mb-4" />
            )}
            {config?.nom_entreprise && (
              <h2 className="text-2xl font-serif text-slate-900 mb-2">{config.nom_entreprise}</h2>
            )}
            <div className="text-sm text-slate-600 space-y-1">
              {config?.adresse && <p>{config.adresse}</p>}
              {config?.telephone && <p>{config.telephone}</p>}
              {config?.email && <p>{config.email}</p>}
            </div>
          </div>
          <div className="text-right">
            <div className="px-6 py-4 bg-amber-50 border-2 border-amber-300 rounded-lg" style={{ minWidth: '200px' }}>
              <h1 className="text-3xl font-serif text-slate-800 mb-2" style={{ lineHeight: '1.2' }}>
                {isDevis ? 'Devis' : 'Facture'}
              </h1>
              <p className="text-base font-mono text-slate-600 font-semibold" style={{ letterSpacing: '0.5px' }}>{numero}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Client et Dates - Layout Élégant */}
      <div className="mb-10">
        <div className="bg-gradient-to-br from-slate-50 to-amber-50/30 rounded-xl p-6 border border-amber-200">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-3">Client</p>
              <p className="font-serif text-lg font-semibold text-slate-900 mb-2">{client?.nom || document.client_nom}</p>
              <div className="text-sm text-slate-600 space-y-1">
                {client?.adresse && <p>{client.adresse}</p>}
                {client?.telephone && <p>{client.telephone}</p>}
                {client?.email && <p>{client.email}</p>}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-amber-200">
                <span className="text-sm text-amber-700 font-medium">Date d'émission</span>
                <span className="font-semibold text-slate-900">{format(new Date(document.date_emission), 'dd MMMM yyyy', { locale: fr })}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-amber-200">
                <span className="text-sm text-amber-700 font-medium">{isDevis ? 'Validité' : 'Échéance'}</span>
                <span className="font-semibold text-slate-900">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd MMMM yyyy', { locale: fr })}</span>
              </div>
              {document.statut && (
                <div className="flex justify-between py-2">
                  <span className="text-sm text-amber-700 font-medium">Statut</span>
                  <span className="font-semibold text-slate-900">{document.statut}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Table Élégante */}
      <div className="mb-10">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-slate-700 to-slate-600 text-white">
              <th className="text-left p-4 font-serif">Article</th>
              <th className="text-center p-4 font-serif w-20">Qté</th>
              <th className="text-right p-4 font-serif w-28">P.U. HT</th>
              <th className="text-right p-4 font-serif w-20">TVA</th>
              <th className="text-right p-4 font-serif w-32">Total HT</th>
            </tr>
          </thead>
          <tbody>
            {productLines.map((ligne, index) => (
              <tr key={index} className={`border-b ${index % 2 === 0 ? 'bg-white' : 'bg-amber-50/30'}`}>
                <td className="p-4 text-slate-900">{ligne.produit_nom || ligne.designation}</td>
                <td className="text-center p-4 text-slate-700">{ligne.quantite}</td>
                <td className="text-right p-4 text-slate-700">{formatCurrency(ligne.prix_unitaire_ht || ligne.prix_unitaire, config)}</td>
                <td className="text-right p-4 text-slate-700">{ligne.tva}%</td>
                <td className="text-right p-4 font-semibold text-slate-900">{formatCurrency(ligne.total_ht, config)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totaux Premium */}
      <div className="flex justify-end mb-10">
        <div className="w-96">
          <div className="bg-gradient-to-br from-slate-50 to-amber-50/30 rounded-xl p-6 border-2 border-amber-300">
            <div className="space-y-3">
              <div className="flex justify-between py-2">
                <span className="text-slate-700">Sous-total HT</span>
                <span className="font-semibold text-lg">{formatCurrency(document.montant_ht || document.montant_total / 1.18, config)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-amber-300">
                <span className="text-slate-700">TVA</span>
                <span className="font-semibold text-lg">{formatCurrency(document.montant_tva || (document.montant_total - document.montant_total / 1.18), config)}</span>
              </div>
              <div className="flex justify-between py-3 bg-gradient-to-r from-slate-700 to-slate-600 -mx-6 -mb-6 px-6 rounded-b-xl text-white">
                <span className="font-serif text-xl">Total TTC</span>
                <span className="font-serif text-3xl">{formatCurrency(document.montant_total, config)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Élégantes */}
      {document.notes && (
        <div className="mb-8 p-6 bg-amber-50/30 rounded-lg border border-amber-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-2">Notes</p>
          <p className="text-sm text-slate-700 leading-relaxed">{document.notes}</p>
        </div>
      )}

      {/* Footer Élégant */}
      <div className="text-center text-xs text-slate-500 pt-8 border-t border-amber-300">
        <p className="font-serif text-sm text-slate-700 mb-1">{config?.nom_entreprise}</p>
        <p>{config?.adresse} • {config?.telephone} • {config?.email}</p>
      </div>
    </div>
  );
}
