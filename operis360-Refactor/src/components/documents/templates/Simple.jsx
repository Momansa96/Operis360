import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function Simple({ document, type, config, client, colors = { primary: '#64748b', secondary: '#94a3b8' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-white p-12 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      <div className="text-center mb-10 pb-6 border-b">
        {config?.logo_url && <img src={config.logo_url} alt="Logo" className="h-16 mx-auto mb-4" />}
        {config?.nom_commerce && <h2 className="text-2xl font-semibold mb-2" style={{ color: colors.primary }}>{config.nom_commerce}</h2>}
        <div className="text-sm text-slate-600">
          {config?.adresse && <p>{config.adresse}</p>}
          <p>{config?.telephone && <span>{config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
        </div>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl font-light mb-2" style={{ color: colors.primary }}>{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
        <p className="text-xl" style={{ color: colors.secondary }}>{numero}</p>
      </div>

      <div className="mb-10">
        <div className="text-center bg-slate-50 p-5 rounded mb-4">
          <p className="text-xs uppercase text-slate-500 mb-1">Client</p>
          <p className="font-semibold text-lg">{client?.nom || document.client_nom}</p>
          {client?.telephone && <p className="text-sm text-slate-600">{client.telephone}</p>}
          {client?.ville && <p className="text-sm text-slate-600">{client.ville}</p>}
        </div>
        <div className="flex justify-center gap-8 text-sm">
          <div><span className="text-slate-500">Date:</span> <span className="font-semibold">{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</span></div>
          <div><span className="text-slate-500">{isDevis ? 'Validité' : 'Échéance'}:</span> <span className="font-semibold">{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</span></div>
        </div>
      </div>

      <table className="w-full mb-10">
        <thead>
          <tr className="border-b-2" style={{ borderColor: colors.primary }}>
            <th className="text-left py-3 text-sm font-medium" style={{ color: colors.primary }}>Désignation</th>
            <th className="text-center py-3 text-sm font-medium" style={{ color: colors.primary }}>Qté</th>
            <th className="text-right py-3 text-sm font-medium" style={{ color: colors.primary }}>Prix unit.</th>
            <th className="text-right py-3 text-sm font-medium" style={{ color: colors.primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {document.lignes?.map((ligne, index) => (
            <tr key={index} className="border-b">
              <td className="py-3">{ligne.produit_nom}</td>
              <td className="text-center py-3">{ligne.quantite}</td>
              <td className="text-right py-3">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
              <td className="text-right py-3 font-semibold">{formatCurrency(ligne.total_ht, config)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-center mb-12">
        <div className="w-80">
          <div className="flex justify-between py-2 text-slate-600"><span>Sous-total:</span><span>{formatCurrency(document.montant_ht, config)}</span></div>
          <div className="flex justify-between py-2 text-slate-600"><span>TVA:</span><span>{formatCurrency(document.montant_tva, config)}</span></div>
          <div className="flex justify-between py-3 text-xl font-semibold border-t-2" style={{ borderColor: colors.primary, color: colors.primary }}><span>Total:</span><span>{formatCurrency(document.montant_ttc, config)}</span></div>
        </div>
      </div>

      {document.notes && (
        <div className="text-center mb-12">
          <div className="bg-slate-50 p-5 rounded inline-block max-w-xl">
            <p className="text-sm font-semibold mb-2" style={{ color: colors.primary }}>Notes:</p>
            <p className="text-sm text-slate-600">{document.notes}</p>
          </div>
        </div>
      )}

      <div className="text-xs text-center text-slate-400 pt-6 border-t">
        {(config?.rccm || config?.ifu) && (<div className="mb-1">{config.rccm && <span>RCCM: {config.rccm} </span>}{config.ifu && <span>• IFU: {config.ifu}</span>}</div>)}
        {config?.nom_commerce && <p className="font-semibold text-slate-600">{config.nom_commerce}</p>}
        <p>{config?.adresse && <span>{config.adresse} • </span>}{config?.telephone && <span>Tél: {config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
      </div>
    </div>
  );
}