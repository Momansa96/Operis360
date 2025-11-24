import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModeleColore({ document, type, config, client, colors = { primary: '#f43f5e', secondary: '#fb7185' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-white mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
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
            {config?.email && <span>{config.email}</span>}
          </p>
        </div>
        <h1 className="text-4xl font-bold mb-2">{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
        <p className="text-2xl opacity-90">{numero}</p>
      </div>

      <div className="p-8">
        {/* Client Info */}
        <div className="text-center mb-8">
          <div className="p-6 rounded-lg inline-block min-w-96 mb-4 border" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: `${colors.secondary}40` }}>
            <h3 className="text-sm font-semibold mb-2 uppercase" style={{ color: colors.primary }}>Client</h3>
            <p className="text-xl font-bold" style={{ color: `${colors.primary}E0` }}>{client?.nom || document.client_nom}</p>
            {client?.telephone && <p style={{ color: `${colors.primary}C0` }}>{client.telephone}</p>}
            {client?.ville && <p style={{ color: `${colors.primary}C0` }}>{client.ville}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-96 mx-auto">
            <div className="p-4 rounded-lg border" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: `${colors.secondary}40` }}>
              <p className="text-xs uppercase mb-1" style={{ color: `${colors.primary}C0` }}>Date</p>
              <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
            </div>
            <div className="p-4 rounded-lg border" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: `${colors.secondary}40` }}>
              <p className="text-xs uppercase mb-1" style={{ color: `${colors.primary}C0` }}>{isDevis ? 'Validité' : 'Échéance'}</p>
              <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mb-8 overflow-hidden rounded-lg shadow-lg border" style={{ borderColor: `${colors.secondary}40` }}>
          <table className="w-full">
            <thead>
              <tr className="text-white" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
                <th className="text-left p-4">Désignation</th>
                <th className="text-center p-4">Quantité</th>
                <th className="text-right p-4">Prix unitaire HT</th>
                <th className="text-right p-4">Total HT</th>
              </tr>
            </thead>
            <tbody>
              {document.lignes?.map((ligne, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : ''} style={index % 2 === 0 ? {} : { backgroundColor: `${colors.primary}08` }}>
                  <td className="p-4 font-medium text-slate-800">{ligne.produit_nom}</td>
                  <td className="text-center p-4 text-slate-800">{ligne.quantite}</td>
                  <td className="text-right p-4 text-slate-800">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
                  <td className="text-right p-4 font-bold" style={{ color: colors.primary }}>{formatCurrency(ligne.total_ht, config)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-center mb-12">
          <div className="w-96 p-6 rounded-lg space-y-3 border" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: `${colors.secondary}40` }}>
            <div className="flex justify-between text-lg">
              <span style={{ color: `${colors.primary}D0` }}>Sous-total HT:</span>
              <span className="font-semibold" style={{ color: colors.primary }}>{formatCurrency(document.montant_ht, config)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span style={{ color: `${colors.primary}D0` }}>TVA:</span>
              <span className="font-semibold" style={{ color: colors.primary }}>{formatCurrency(document.montant_tva, config)}</span>
            </div>
            <div className="flex justify-between text-2xl font-bold pt-3 border-t-2" style={{ borderColor: colors.secondary, color: colors.primary }}>
              <span>TOTAL TTC:</span>
              <span>{formatCurrency(document.montant_ttc, config)}</span>
            </div>
          </div>
        </div>

        {document.notes && (
          <div className="text-center mb-12">
            <div className="p-6 rounded-lg border-l-4 inline-block max-w-2xl" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: colors.secondary }}>
              <h3 className="font-bold mb-2" style={{ color: colors.primary }}>📝 Notes</h3>
              <p style={{ color: `${colors.primary}C0` }}>{document.notes}</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-white p-6 text-center text-sm" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
        {(config?.rccm || config?.ifu) && (
          <div className="mb-2">
            {config.rccm && <span>RCCM: {config.rccm} </span>}
            {config.ifu && <span>• IFU: {config.ifu}</span>}
          </div>
        )}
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