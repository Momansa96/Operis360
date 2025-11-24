import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function Creatif({ document, type, config, client, colors = { primary: '#ec4899', secondary: '#f472b6' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-gradient-to-br from-slate-50 to-white p-10 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      <div className="relative mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10" style={{ backgroundColor: colors.primary }}></div>
        <div className="relative z-10 text-center">
          {config?.logo_url && <img src={config.logo_url} alt="Logo" className="h-20 mx-auto mb-4" />}
          {config?.nom_commerce && <h2 className="text-2xl font-bold mb-2" style={{ color: colors.primary }}>{config.nom_commerce}</h2>}
          <div className="text-sm text-slate-600 mb-6">
            {config?.adresse && <p>{config.adresse}</p>}
            <p>{config?.telephone && <span>{config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
          </div>
          <div className="inline-block rounded-full px-8 py-3 text-white mb-2" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
            <h1 className="text-3xl font-bold">{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
          </div>
          <p className="text-xl font-semibold" style={{ color: colors.primary }}>{numero}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="rounded-lg p-5 shadow-md" style={{ background: `linear-gradient(135deg, ${colors.primary}15 0%, ${colors.secondary}10 100%)` }}>
          <h3 className="text-xs uppercase font-bold mb-2" style={{ color: colors.primary }}>Client</h3>
          <p className="font-bold text-lg">{client?.nom || document.client_nom}</p>
          {client?.telephone && <p className="text-sm text-slate-600">{client.telephone}</p>}
          {client?.ville && <p className="text-sm text-slate-600">{client.ville}</p>}
        </div>
        <div className="rounded-lg p-5 shadow-md" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}15 100%)` }}>
          <p className="text-sm mb-1"><span className="font-semibold" style={{ color: colors.primary }}>Date:</span> {format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
          <p className="text-sm"><span className="font-semibold" style={{ color: colors.primary }}>{isDevis ? 'Validité' : 'Échéance'}:</span> {format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
        </div>
      </div>

      <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
        <table className="w-full">
          <thead>
            <tr className="text-white" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
              <th className="text-left p-4">Désignation</th>
              <th className="text-center p-4">Qté</th>
              <th className="text-right p-4">Prix unit. HT</th>
              <th className="text-right p-4">Total HT</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {document.lignes?.map((ligne, index) => (
              <tr key={index} className="border-b">
                <td className="p-4">{ligne.produit_nom}</td>
                <td className="text-center p-4">{ligne.quantite}</td>
                <td className="text-right p-4">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
                <td className="text-right p-4 font-bold" style={{ color: colors.primary }}>{formatCurrency(ligne.total_ht, config)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mb-12">
        <div className="w-96 rounded-lg overflow-hidden shadow-lg">
          <div className="p-5 space-y-2" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}15 100%)` }}>
            <div className="flex justify-between"><span>Sous-total HT:</span><span className="font-semibold">{formatCurrency(document.montant_ht, config)}</span></div>
            <div className="flex justify-between"><span>TVA:</span><span className="font-semibold">{formatCurrency(document.montant_tva, config)}</span></div>
          </div>
          <div className="text-white p-5" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}>
            <div className="flex justify-between text-2xl font-bold"><span>TOTAL TTC:</span><span>{formatCurrency(document.montant_ttc, config)}</span></div>
          </div>
        </div>
      </div>

      {document.notes && (
        <div className="rounded-lg p-5 mb-12 text-center shadow-md" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)` }}>
          <h3 className="font-bold mb-2" style={{ color: colors.primary }}>💬 Notes</h3>
          <p className="text-sm">{document.notes}</p>
        </div>
      )}

      <div className="text-xs text-center text-slate-500 pt-6 border-t">
        {(config?.rccm || config?.ifu) && (<div className="mb-1">{config.rccm && <span>RCCM: {config.rccm} </span>}{config.ifu && <span>• IFU: {config.ifu}</span>}</div>)}
        {config?.nom_commerce && <p className="font-semibold text-slate-700">{config.nom_commerce}</p>}
        <p>{config?.adresse && <span>{config.adresse} • </span>}{config?.telephone && <span>Tél: {config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
      </div>
    </div>
  );
}