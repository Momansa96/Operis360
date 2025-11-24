import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModeleElegant({ document, type, config, client, colors = { primary: '#7c3aed', secondary: '#a78bfa' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50 p-12 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      {/* Header */}
      <div className="p-8 mb-8 text-center rounded-lg border-4" style={{ borderColor: colors.secondary }}>
        {config?.logo_url && (
          <img src={config.logo_url} alt="Logo" className="h-20 mx-auto mb-4" />
        )}
        {config?.nom_commerce && (
          <h2 className="text-2xl font-serif mb-2" style={{ color: colors.primary }}>{config.nom_commerce}</h2>
        )}
        <div className="text-sm mb-4" style={{ color: `${colors.primary}C0` }}>
          {config?.adresse && <p>{config.adresse}</p>}
          <p>
            {config?.telephone && <span>Tél: {config.telephone}</span>}
            {config?.email && config?.telephone && <span> • </span>}
            {config?.email && <span>{config.email}</span>}
          </p>
        </div>
        <h1 className="text-4xl font-serif mb-2" style={{ color: colors.primary }}>
          {isDevis ? 'DEVIS' : 'FACTURE'}
        </h1>
        <div className="text-white px-6 py-2 inline-block mt-2 rounded" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
          <span className="text-lg font-semibold">{numero}</span>
        </div>
      </div>

      {/* Info Section */}
      <div className="mb-8 text-center">
        <div className="border-l-4 pl-4 p-6 rounded-lg inline-block min-w-96 mb-4" style={{ borderColor: colors.secondary, background: `linear-gradient(135deg, ${colors.primary}08 0%, ${colors.secondary}08 100%)` }}>
          <h3 className="font-serif font-bold mb-3 uppercase" style={{ color: colors.primary }}>Client</h3>
          <p className="font-semibold text-xl" style={{ color: `${colors.primary}E0` }}>{client?.nom || document.client_nom}</p>
          {client?.telephone && <p className="text-sm" style={{ color: `${colors.primary}B0` }}>{client.telephone}</p>}
          {client?.ville && <p className="text-sm" style={{ color: `${colors.primary}B0` }}>{client.ville}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-96 mx-auto">
          <div className="p-4 rounded border-l-4" style={{ background: `linear-gradient(135deg, ${colors.primary}08 0%, ${colors.secondary}08 100%)`, borderColor: colors.secondary }}>
            <span className="text-sm" style={{ color: colors.secondary }}>Émission</span>
            <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
          <div className="p-4 rounded border-l-4" style={{ background: `linear-gradient(135deg, ${colors.primary}08 0%, ${colors.secondary}08 100%)`, borderColor: colors.secondary }}>
            <span className="text-sm" style={{ color: colors.secondary }}>{isDevis ? 'Validité' : 'Échéance'}</span>
            <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mb-8 rounded-lg overflow-hidden border-2" style={{ borderColor: colors.secondary }}>
        <table className="w-full">
          <thead>
            <tr className="text-white" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
              <th className="text-left p-4 font-serif">Désignation</th>
              <th className="text-center p-4 font-serif">Qté</th>
              <th className="text-right p-4 font-serif">Prix unitaire HT</th>
              <th className="text-right p-4 font-serif">Total HT</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {document.lignes?.map((ligne, index) => (
              <tr key={index} className="border-b" style={{ borderColor: `${colors.secondary}40` }}>
                <td className="p-4 text-slate-800">{ligne.produit_nom}</td>
                <td className="text-center p-4 text-slate-800">{ligne.quantite}</td>
                <td className="text-right p-4 text-slate-800">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
                <td className="text-right p-4 font-semibold" style={{ color: colors.primary }}>{formatCurrency(ligne.total_ht, config)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-center mb-12">
        <div className="w-96 rounded-lg overflow-hidden border-2" style={{ borderColor: colors.secondary }}>
          <div className="p-4 space-y-2" style={{ background: `linear-gradient(135deg, ${colors.primary}08 0%, ${colors.secondary}08 100%)` }}>
            <div className="flex justify-between">
              <span style={{ color: `${colors.primary}C0` }}>Total HT:</span>
              <span className="font-semibold" style={{ color: colors.primary }}>{formatCurrency(document.montant_ht, config)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: `${colors.primary}C0` }}>TVA:</span>
              <span className="font-semibold" style={{ color: colors.primary }}>{formatCurrency(document.montant_tva, config)}</span>
            </div>
          </div>
          <div className="text-white p-4" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
            <div className="flex justify-between text-xl font-bold">
              <span>TOTAL TTC:</span>
              <span>{formatCurrency(document.montant_ttc, config)}</span>
            </div>
          </div>
        </div>
      </div>

      {document.notes && (
        <div className="text-center mb-12">
          <div className="border-2 p-6 inline-block max-w-2xl rounded-lg" style={{ borderColor: colors.secondary, background: `linear-gradient(135deg, ${colors.primary}08 0%, ${colors.secondary}08 100%)` }}>
            <h3 className="font-serif font-bold mb-2" style={{ color: colors.primary }}>Observations</h3>
            <p className="text-sm" style={{ color: `${colors.primary}B0` }}>{document.notes}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-xs pt-6 border-t-2" style={{ color: `${colors.primary}B0`, borderColor: colors.secondary }}>
        {(config?.rccm || config?.ifu) && (
          <div className="mb-2">
            {config.rccm && <span>RCCM: {config.rccm} </span>}
            {config.ifu && <span>• IFU: {config.ifu}</span>}
          </div>
        )}
        {config?.nom_commerce && <p className="font-bold text-base" style={{ color: colors.primary }}>{config.nom_commerce}</p>}
        <p>
          {config?.adresse && <span>{config.adresse} • </span>}
          {config?.telephone && <span>Tél: {config.telephone}</span>}
          {config?.email && <span> • {config.email}</span>}
        </p>
      </div>
    </div>
  );
}