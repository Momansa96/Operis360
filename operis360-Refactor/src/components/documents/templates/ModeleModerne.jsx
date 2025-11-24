import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModeleModerne({ document, type, config, client, colors = { primary: '#1e40af', secondary: '#3b82f6' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-gradient-to-br from-slate-50 to-white mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      {/* Header */}
      <div className="text-white p-8 text-center" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
        {config?.logo_url && (
          <img src={config.logo_url} alt="Logo" className="h-20 mx-auto mb-4 bg-white p-3 rounded-lg" />
        )}
        {config?.nom_commerce && <h2 className="text-2xl font-bold mb-2">{config.nom_commerce}</h2>}
        <div className="text-sm opacity-90 mb-4">
          {config?.adresse && <p>{config.adresse}</p>}
          <p>
            {config?.telephone && <span>Tél: {config.telephone}</span>}
            {config?.email && config?.telephone && <span> • </span>}
            {config?.email && <span>Email: {config.email}</span>}
          </p>
        </div>
        <h1 className="text-4xl font-bold mb-2">{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
        <p className="text-2xl">{numero}</p>
      </div>

      <div className="p-8">
        {/* Info Cards */}
        <div className="mb-8">
          <div className="bg-white p-6 rounded-lg shadow text-center mb-4">
            <h3 className="font-bold text-sm uppercase mb-3" style={{ color: colors.primary }}>Client</h3>
            <p className="text-xl font-bold text-slate-900">{client?.nom || document.client_nom}</p>
            {client?.telephone && <p className="text-sm text-slate-600 mt-1">{client.telephone}</p>}
            {client?.ville && <p className="text-sm text-slate-600">{client.ville}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg shadow text-center">
              <p className="text-xs text-slate-500 uppercase mb-1">Date d'émission</p>
              <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow text-center">
              <p className="text-xs text-slate-500 uppercase mb-1">{isDevis ? 'Validité' : 'Échéance'}</p>
              <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <table className="w-full">
            <thead>
              <tr className="text-white" style={{ backgroundColor: colors.primary }}>
                <th className="text-left p-4">Désignation</th>
                <th className="text-center p-4">Qté</th>
                <th className="text-right p-4">Prix unit. HT</th>
                <th className="text-right p-4">Total HT</th>
              </tr>
            </thead>
            <tbody>
              {document.lignes?.map((ligne, index) => (
                <tr key={index} className="border-b hover:bg-slate-50">
                  <td className="p-4">{ligne.produit_nom}</td>
                  <td className="text-center p-4">{ligne.quantite}</td>
                  <td className="text-right p-4">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
                  <td className="text-right p-4 font-semibold">{formatCurrency(ligne.total_ht, config)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-center mb-12">
          <div className="w-96 bg-white rounded-lg shadow p-6 space-y-3">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total HT:</span>
              <span className="font-semibold">{formatCurrency(document.montant_ht, config)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>TVA:</span>
              <span className="font-semibold">{formatCurrency(document.montant_tva, config)}</span>
            </div>
            <div className="flex justify-between text-2xl font-bold pt-3 border-t-2" style={{ color: colors.primary }}>
              <span>Total TTC:</span>
              <span>{formatCurrency(document.montant_ttc, config)}</span>
            </div>
          </div>
        </div>

        {document.notes && (
          <div className="border-l-4 p-6 rounded mb-12 text-center" style={{ borderColor: colors.primary, backgroundColor: `${colors.primary}10` }}>
            <h3 className="font-bold mb-2" style={{ color: colors.primary }}>Remarques</h3>
            <p className="text-sm">{document.notes}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-white p-6 text-center text-sm" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
        <div className="mb-2">
          {config?.rccm && <span>RCCM: {config.rccm} </span>}
          {config?.ifu && <span>• IFU: {config.ifu}</span>}
        </div>
        {config?.nom_commerce && <p className="font-semibold">{config.nom_commerce}</p>}
        <p>
          {config?.adresse && <span>{config.adresse} • </span>}
          {config?.telephone && <span>Tél: {config.telephone}</span>}
          {config?.email && <span> • {config.email}</span>}
        </p>
      </div>
    </div>
  );
}