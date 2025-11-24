import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModeleClassique({ document, type, config, client, colors = { primary: '#1e293b', secondary: '#334155' } }) {
  const isDevis = type === 'devis';
  const numero = document.numero;

  // Parse lignes/items if it's a JSON string
  let productLines = [];

  // Try to get lines from 'items' field first (most common in DB)
  if (document.items) {
    try {
      productLines = typeof document.items === 'string'
        ? JSON.parse(document.items)
        : document.items;
    } catch (e) {
      console.error('Error parsing items:', e);
    }
  }

  // If no items, try 'lignes' field
  if (productLines.length === 0 && document.lignes) {
    try {
      productLines = typeof document.lignes === 'string'
        ? JSON.parse(document.lignes)
        : document.lignes;
    } catch (e) {
      console.error('Error parsing lignes:', e);
    }
  }

  // Ensure productLines is an array
  if (!Array.isArray(productLines)) {
    productLines = [];
  }

  return (
    <div className="bg-white p-12 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      {/* Header */}
      <div className="text-center pb-6 mb-8 border-b-2" style={{ borderColor: colors.primary }}>
        {config?.logo_url && (
          <img src={config.logo_url} alt="Logo" className="h-20 mx-auto mb-4" />
        )}
        {config?.nom_commerce && <h2 className="text-2xl font-bold mb-2" style={{ color: colors.secondary }}>{config.nom_commerce}</h2>}
        <div className="text-sm text-slate-600 mb-4">
          {config?.adresse && <p>{config.adresse}</p>}
          {config?.telephone && <p>Tél: {config.telephone}</p>}
          {config?.email && <p>Email: {config.email}</p>}
        </div>
        <h1 className="text-4xl font-bold mt-4 mb-2" style={{ color: colors.primary }}>
          {isDevis ? 'DEVIS' : 'FACTURE'}
        </h1>
        <p className="text-xl" style={{ color: colors.secondary }}>{numero}</p>
      </div>

      {/* Info */}
      <div className="mb-8">
        <div className="p-6 rounded-lg mb-4" style={{ backgroundColor: `${colors.primary}10` }}>
          <h3 className="font-bold mb-3 text-center" style={{ color: colors.primary }}>INFORMATIONS CLIENT</h3>
          <div className="text-center">
            <p className="font-semibold text-lg">{client?.nom || document.client_nom}</p>
            {client?.telephone && <p className="text-sm text-slate-600">{client.telephone}</p>}
            {client?.ville && <p className="text-sm text-slate-600">{client.ville}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="p-4 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
            <p className="text-xs uppercase mb-1" style={{ color: colors.secondary }}>Date d'émission</p>
            <p className="font-semibold">{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
          <div className="p-4 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
            <p className="text-xs uppercase mb-1" style={{ color: colors.secondary }}>{isDevis ? 'Date de validité' : "Date d'échéance"}</p>
            <p className="font-semibold">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <table className="w-full mb-8">
        <thead>
          <tr className="text-white" style={{ backgroundColor: colors.primary }}>
            <th className="text-left p-3">Désignation</th>
            <th className="text-center p-3">Quantité</th>
            <th className="text-right p-3">Prix unitaire HT</th>
            <th className="text-right p-3">Total HT</th>
          </tr>
        </thead>
        <tbody>
          {productLines.map((ligne, index) => (
            <tr key={index} className="border-b">
              <td className="p-3">{ligne.produit_nom || ligne.description}</td>
              <td className="text-center p-3">{ligne.quantite}</td>
              <td className="text-right p-3">{formatCurrency(ligne.prix_unitaire_ht || ligne.prix_unitaire, config)}</td>
              <td className="text-right p-3">{formatCurrency(ligne.total_ht || ligne.total, config)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-12">
        <div className="w-80 space-y-2 p-4 rounded" style={{ backgroundColor: `${colors.primary}10` }}>
          <div className="flex justify-between">
            <span>Total HT:</span>
            <span className="font-semibold">{formatCurrency(document.montant_ht, config)}</span>
          </div>
          <div className="flex justify-between">
            <span>TVA:</span>
            <span className="font-semibold">{formatCurrency(document.montant_tva, config)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold pt-2 border-t-2" style={{ borderColor: colors.primary, color: colors.primary }}>
            <span>Total TTC:</span>
            <span>{formatCurrency(document.montant_total || document.montant_ttc, config)}</span>
          </div>
        </div>
      </div>

      {document.notes && (
        <div className="mb-12 p-4 rounded text-center" style={{ backgroundColor: `${colors.primary}10` }}>
          <h3 className="font-bold mb-2" style={{ color: colors.primary }}>Notes</h3>
          <p className="text-sm">{document.notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="pt-4 text-center text-xs text-slate-600 border-t-2" style={{ borderColor: colors.secondary }}>
        <div className="mb-2">
          {config?.rccm && <span>RCCM: {config.rccm} </span>}
          {config?.ifu && <span>• IFU: {config.ifu}</span>}
        </div>
        {config?.nom_commerce && (
          <p className="font-semibold">{config.nom_commerce}</p>
        )}
        {config?.adresse && <p>{config.adresse}</p>}
        {config?.telephone && <p>Tél: {config.telephone} {config?.email && `• Email: ${config.email}`}</p>}
      </div>
    </div>
  );
}