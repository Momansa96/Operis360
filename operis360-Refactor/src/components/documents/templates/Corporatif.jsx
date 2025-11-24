import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function Corporatif({ document, type, config, client, colors = { primary: '#0f172a', secondary: '#475569' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-white p-12 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      <div className="flex justify-between items-start mb-8 pb-6 border-b-2" style={{ borderColor: colors.primary }}>
        <div>
          {config?.logo_url && <img src={config.logo_url} alt="Logo" className="h-16 mb-3" />}
          {config?.nom_commerce && <h2 className="text-xl font-bold" style={{ color: colors.primary }}>{config.nom_commerce}</h2>}
          <div className="text-xs mt-2 text-slate-600">
            {config?.adresse && <p>{config.adresse}</p>}
            <p>{config?.telephone && <span>{config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
          </div>
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.primary }}>{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
          <div className="text-white px-4 py-2 inline-block" style={{ backgroundColor: colors.primary }}>
            <span className="font-semibold">{numero}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="bg-slate-50 p-4 rounded">
          <h3 className="text-xs uppercase font-semibold mb-2" style={{ color: colors.secondary }}>Facturé à</h3>
          <p className="font-bold text-lg">{client?.nom || document.client_nom}</p>
          {client?.telephone && <p className="text-sm">{client.telephone}</p>}
          {client?.ville && <p className="text-sm">{client.ville}</p>}
        </div>
        <div className="bg-slate-50 p-4 rounded">
          <p className="text-sm"><span className="font-semibold">Date:</span> {format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
          <p className="text-sm"><span className="font-semibold">{isDevis ? 'Validité' : 'Échéance'}:</span> {format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
        </div>
      </div>

      <table className="w-full mb-8">
        <thead>
          <tr className="text-white" style={{ backgroundColor: colors.primary }}>
            <th className="text-left p-3 font-semibold">Désignation</th>
            <th className="text-center p-3 font-semibold">Qté</th>
            <th className="text-right p-3 font-semibold">Prix unit. HT</th>
            <th className="text-right p-3 font-semibold">Total HT</th>
          </tr>
        </thead>
        <tbody>
          {document.lignes?.map((ligne, index) => (
            <tr key={index} className="border-b">
              <td className="p-3">{ligne.produit_nom}</td>
              <td className="text-center p-3">{ligne.quantite}</td>
              <td className="text-right p-3">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
              <td className="text-right p-3 font-semibold">{formatCurrency(ligne.total_ht, config)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mb-12">
        <div className="w-96">
          <div className="flex justify-between py-2"><span>Sous-total HT:</span><span>{formatCurrency(document.montant_ht, config)}</span></div>
          <div className="flex justify-between py-2"><span>TVA:</span><span>{formatCurrency(document.montant_tva, config)}</span></div>
          <div className="flex justify-between py-3 text-xl font-bold border-t-2" style={{ borderColor: colors.primary, color: colors.primary }}><span>TOTAL TTC:</span><span>{formatCurrency(document.montant_ttc, config)}</span></div>
        </div>
      </div>

      {document.notes && (
        <div className="bg-slate-50 p-4 rounded mb-12">
          <p className="text-sm font-semibold mb-2" style={{ color: colors.primary }}>Notes:</p>
          <p className="text-sm">{document.notes}</p>
        </div>
      )}

      <div className="text-xs text-center text-slate-500 pt-6 border-t">
        {(config?.rccm || config?.ifu) && (<div className="mb-1">{config.rccm && <span>RCCM: {config.rccm} </span>}{config.ifu && <span>• IFU: {config.ifu}</span>}</div>)}
        {config?.nom_commerce && <p className="font-semibold">{config.nom_commerce}</p>}
        <p>{config?.adresse && <span>{config.adresse} • </span>}{config?.telephone && <span>Tél: {config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
      </div>
    </div>
  );
}