import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModernePro({ document, type, config, client, colors = { primary: '#1e40af', secondary: '#3b82f6' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-white mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      <div style={{ backgroundColor: colors.primary }} className="p-8 text-white">
        {config?.logo_url && (
          <img src={config.logo_url} alt="Logo" className="h-20 mx-auto mb-4 bg-white p-3 rounded-lg" />
        )}
        {config?.nom_commerce && <h2 className="text-2xl font-bold text-center mb-2">{config.nom_commerce}</h2>}
        <div className="text-sm text-center opacity-90 mb-4">
          {config?.adresse && <p>{config.adresse}</p>}
          <p>{config?.telephone && <span>Tél: {config.telephone}</span>}{config?.email && config?.telephone && <span> • </span>}{config?.email && <span>{config.email}</span>}</p>
        </div>
        <h1 className="text-4xl font-bold text-center mb-2">{isDevis ? 'DEVIS' : 'FACTURE'}</h1>
        <p className="text-2xl text-center">{numero}</p>
      </div>

      <div className="p-8">
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div style={{ borderColor: colors.secondary }} className="border-l-4 pl-4">
            <h3 className="font-bold text-sm uppercase mb-2" style={{ color: colors.primary }}>Client</h3>
            <p className="font-semibold text-lg">{client?.nom || document.client_nom}</p>
            {client?.telephone && <p className="text-sm text-slate-600">{client.telephone}</p>}
            {client?.ville && <p className="text-sm text-slate-600">{client.ville}</p>}
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-600">Date: {format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
            <p className="text-sm text-slate-600">{isDevis ? 'Validité' : 'Échéance'}: {format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
        </div>

        <table className="w-full mb-8">
          <thead>
            <tr style={{ backgroundColor: colors.primary }} className="text-white">
              <th className="text-left p-3">Désignation</th>
              <th className="text-center p-3">Qté</th>
              <th className="text-right p-3">Prix unit. HT</th>
              <th className="text-right p-3">Total HT</th>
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
          <div className="w-96 border-2 rounded-lg overflow-hidden" style={{ borderColor: colors.secondary }}>
            <div className="bg-slate-50 p-4 space-y-2">
              <div className="flex justify-between"><span>Sous-total HT:</span><span>{formatCurrency(document.montant_ht, config)}</span></div>
              <div className="flex justify-between"><span>TVA:</span><span>{formatCurrency(document.montant_tva, config)}</span></div>
            </div>
            <div style={{ backgroundColor: colors.primary }} className="text-white p-4">
              <div className="flex justify-between text-xl font-bold"><span>TOTAL TTC:</span><span>{formatCurrency(document.montant_ttc, config)}</span></div>
            </div>
          </div>
        </div>

        {document.notes && (
          <div className="bg-slate-50 p-6 rounded-lg mb-12 text-center">
            <h3 className="font-bold mb-2" style={{ color: colors.primary }}>Notes</h3>
            <p className="text-sm">{document.notes}</p>
          </div>
        )}
      </div>

      <div style={{ backgroundColor: colors.primary }} className="text-white p-6 text-center text-sm">
        {(config?.rccm || config?.ifu) && (<div className="mb-2">{config.rccm && <span>RCCM: {config.rccm} </span>}{config.ifu && <span>• IFU: {config.ifu}</span>}</div>)}
        {config?.nom_commerce && <p className="font-semibold">{config.nom_commerce}</p>}
        <p>{config?.adresse && <span>{config.adresse} • </span>}{config?.telephone && <span>Tél: {config.telephone}</span>}{config?.email && <span> • {config.email}</span>}</p>
      </div>
    </div>
  );
}