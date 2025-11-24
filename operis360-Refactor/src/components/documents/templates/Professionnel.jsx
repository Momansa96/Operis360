import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function Professionnel({ document, type, config, client, colors = { primary: '#059669', secondary: '#10b981' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-white p-10 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      <div className="mb-8 pb-6 border-b-4" style={{ borderColor: colors.primary }}>
        <div className="flex justify-between items-start">
          <div>
            {config?.logo_url && <img src={config.logo_url} alt="Logo" className="h-16 mb-3" />}
            {config?.nom_commerce && <h2 className="text-xl font-bold" style={{ color: colors.primary }}>{config.nom_commerce}</h2>}
            <div className="text-xs mt-2 text-slate-600">
              {config?.adresse && <p>{config.adresse}</p>}
              <p>{config?.telephone && <span>{config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="mb-2">
              <h1 className="text-2xl font-bold" style={{ color: colors.primary }}>{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
              <p className="text-lg font-semibold" style={{ color: colors.secondary }}>{numero}</p>
            </div>
            <div className="text-sm text-slate-600">
              <p>Date: {format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
              <p>{isDevis ? 'Validité' : 'Échéance'}: {format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-8 p-5 rounded-lg border-2" style={{ borderColor: colors.secondary, backgroundColor: `${colors.primary}05` }}>
        <h3 className="text-sm font-bold uppercase mb-2" style={{ color: colors.primary }}>Facturé à</h3>
        <p className="font-bold text-lg">{client?.nom || document.client_nom}</p>
        {client?.telephone && <p className="text-sm text-slate-600">{client.telephone}</p>}
        {client?.ville && <p className="text-sm text-slate-600">{client.ville}</p>}
      </div>

      <table className="w-full mb-8 border" style={{ borderColor: colors.secondary }}>
        <thead>
          <tr className="text-white" style={{ backgroundColor: colors.primary }}>
            <th className="text-left p-3">Désignation</th>
            <th className="text-center p-3">Qté</th>
            <th className="text-right p-3">Prix unit. HT</th>
            <th className="text-right p-3">Total HT</th>
          </tr>
        </thead>
        <tbody>
          {document.lignes?.map((ligne, index) => (
            <tr key={index} className="border-b" style={{ borderColor: `${colors.secondary}30` }}>
              <td className="p-3">{ligne.produit_nom}</td>
              <td className="text-center p-3">{ligne.quantite}</td>
              <td className="text-right p-3">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
              <td className="text-right p-3 font-semibold" style={{ color: colors.primary }}>{formatCurrency(ligne.total_ht, config)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mb-12">
        <div className="w-96 border-2 rounded-lg" style={{ borderColor: colors.secondary }}>
          <div className="p-4 space-y-2" style={{ backgroundColor: `${colors.primary}05` }}>
            <div className="flex justify-between text-sm"><span>Sous-total HT:</span><span className="font-semibold">{formatCurrency(document.montant_ht, config)}</span></div>
            <div className="flex justify-between text-sm"><span>TVA:</span><span className="font-semibold">{formatCurrency(document.montant_tva, config)}</span></div>
          </div>
          <div className="p-4 text-white" style={{ backgroundColor: colors.primary }}>
            <div className="flex justify-between text-xl font-bold"><span>TOTAL TTC:</span><span>{formatCurrency(document.montant_ttc, config)}</span></div>
          </div>
        </div>
      </div>

      {document.notes && (
        <div className="mb-12 p-5 rounded-lg border" style={{ borderColor: colors.secondary, backgroundColor: `${colors.primary}05` }}>
          <h3 className="font-bold mb-2" style={{ color: colors.primary }}>Notes</h3>
          <p className="text-sm text-slate-700">{document.notes}</p>
        </div>
      )}

      <div className="text-xs text-center text-slate-500 pt-6 border-t-2" style={{ borderColor: colors.secondary }}>
        {(config?.rccm || config?.ifu) && (<div className="mb-1">{config.rccm && <span>RCCM: {config.rccm} </span>}{config.ifu && <span>• IFU: {config.ifu}</span>}</div>)}
        {config?.nom_commerce && <p className="font-semibold text-slate-700">{config.nom_commerce}</p>}
        <p>{config?.adresse && <span>{config.adresse} • </span>}{config?.telephone && <span>Tél: {config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
      </div>
    </div>
  );
}