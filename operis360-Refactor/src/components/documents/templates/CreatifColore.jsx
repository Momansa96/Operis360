import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function CreatifColore({ document, type, config, client }) {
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
    <div className="bg-white p-6 mx-auto relative overflow-hidden" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm', boxSizing: 'border-box' }}>
      {/* Accents colorés subtils */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full blur-2xl opacity-10"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-200 to-blue-200 rounded-full blur-2xl opacity-10"></div>

      <div className="relative z-10">
        {/* Header sobre avec accent de couleur */}
        <div className="mb-10 pb-8 border-b-2 border-purple-200">
          <div className="flex justify-between items-start">
            <div>
              {config?.logo_url && (
                <img src={config.logo_url} alt="Logo" className="h-14 mb-4" />
              )}
              {config?.nom_entreprise && (
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  {config.nom_entreprise}
                </h2>
              )}
            </div>
            <div className="text-right">
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 rounded-lg shadow-lg" style={{ minWidth: '200px', display: 'inline-block' }}>
                <h1 className="text-2xl font-bold text-white mb-2" style={{ lineHeight: '1.2' }}>
                  {isDevis ? 'Devis' : 'Facture'}
                </h1>
                <p className="text-base font-mono text-white font-semibold" style={{ letterSpacing: '0.5px' }}>{numero}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Client et Dates - Layout sobre */}
        <div className="mb-8">
          <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-3">Client</p>
                <p className="text-lg font-bold text-slate-900 mb-2">{client?.nom || document.client_nom}</p>
                <div className="text-sm text-slate-600 space-y-1">
                  {client?.adresse && <p>{client.adresse}</p>}
                  {client?.telephone && <p>{client.telephone}</p>}
                  {client?.email && <p>{client.email}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between py-2 border-b border-purple-200">
                  <span className="text-sm text-purple-600 font-medium">Date d'émission</span>
                  <span className="font-semibold text-slate-900">{format(new Date(document.date_emission), 'dd MMM yyyy', { locale: fr })}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-purple-200">
                  <span className="text-sm text-purple-600 font-medium">{isDevis ? 'Validité' : 'Échéance'}</span>
                  <span className="font-semibold text-slate-900">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd MMM yyyy', { locale: fr })}</span>
                </div>
                {document.statut && (
                  <div className="flex justify-between py-2">
                    <span className="text-sm text-purple-600 font-medium">Statut</span>
                    <span className="font-semibold text-slate-900">{document.statut}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Table sobre avec accent */}
        <div className="mb-8 bg-white rounded-lg shadow-lg overflow-hidden border border-purple-200">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                <th className="text-left p-4 font-semibold">Article</th>
                <th className="text-center p-4 font-semibold w-20">Qté</th>
                <th className="text-right p-4 font-semibold w-28">Prix</th>
                <th className="text-right p-4 font-semibold w-32">Total</th>
              </tr>
            </thead>
            <tbody>
              {productLines.map((ligne, index) => (
                <tr key={index} className="border-b hover:bg-purple-50 transition-colors">
                  <td className="p-4 text-slate-900">{ligne.produit_nom || ligne.designation}</td>
                  <td className="text-center p-4 text-slate-700">{ligne.quantite}</td>
                  <td className="text-right p-4 text-slate-700">{formatCurrency(ligne.prix_unitaire_ht || ligne.prix_unitaire, config)}</td>
                  <td className="text-right p-4 font-semibold text-slate-900">{formatCurrency(ligne.total_ht, config)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totaux sobres */}
        <div className="flex justify-end mb-8">
          <div className="w-96 bg-purple-50 rounded-lg p-6 border border-purple-200">
            <div className="space-y-3">
              <div className="flex justify-between py-2">
                <span className="text-slate-700">Sous-total HT</span>
                <span className="font-semibold text-lg">{formatCurrency(document.montant_ht || document.montant_total / 1.18, config)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-purple-200">
                <span className="text-slate-700">TVA</span>
                <span className="font-semibold text-lg">{formatCurrency(document.montant_tva || (document.montant_total - document.montant_total / 1.18), config)}</span>
              </div>
              <div className="flex justify-between py-3 pt-4">
                <span className="font-bold text-xl text-slate-900">TOTAL TTC</span>
                <span className="font-bold text-3xl text-purple-600">{formatCurrency(document.montant_total, config)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes sobres */}
        {document.notes && (
          <div className="mb-8 bg-purple-50 rounded-lg p-6 border border-purple-200">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-2">Notes</p>
            <p className="text-sm text-slate-700 leading-relaxed">{document.notes}</p>
          </div>
        )}

        {/* Footer sobre */}
        <div className="text-center pt-8 border-t border-purple-200">
          <p className="font-bold text-slate-800 mb-2">{config?.nom_entreprise}</p>
          <p className="text-xs text-slate-600">
            {config?.telephone && <span>{config.telephone}</span>}
            {config?.email && <span className="ml-3">{config.email}</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
