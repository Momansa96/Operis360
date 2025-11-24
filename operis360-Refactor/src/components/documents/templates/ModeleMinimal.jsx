import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency } from "../../utils/CurrencyFormatter";

export default function ModeleMinimal({ document, type, config, client, colors = { primary: '#0d9488', secondary: '#14b8a6' } }) {
  const isDevis = type === 'devis';
  const numero = isDevis ? document.numero_devis : document.numero_facture;

  return (
    <div className="bg-white p-12 mx-auto" style={{ minHeight: '297mm', width: '210mm', maxWidth: '210mm' }}>
      {/* Header */}
      <div className="text-center mb-12 pb-6 border-b" style={{ borderColor: `${colors.secondary}40` }}>
        {config?.logo_url && (
          <img src={config.logo_url} alt="Logo" className="h-16 mx-auto mb-4" />
        )}
        {config?.nom_commerce && <h2 className="text-2xl font-light mb-2" style={{ color: colors.primary }}>{config.nom_commerce}</h2>}
        <div className="text-sm mb-6" style={{ color: `${colors.primary}90` }}>
          {config?.adresse && <p>{config.adresse}</p>}
          <p>
            {config?.telephone && <span>{config.telephone}</span>}
            {config?.email && config?.telephone && <span> • </span>}
            {config?.email && <span>{config.email}</span>}
          </p>
        </div>
        <h1 className="text-5xl font-extralight mb-2" style={{ color: colors.primary }}>
          {isDevis ? 'DEVIS' : 'FACTURE'}
        </h1>
        <p className="text-lg" style={{ color: colors.secondary }}>{numero}</p>
      </div>

      {/* Info */}
      <div className="mb-12 text-center">
        <div className="p-6 rounded-lg mb-4 inline-block min-w-96" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)` }}>
          <p className="text-xs uppercase mb-2" style={{ color: colors.secondary }}>Facturé à</p>
          <p className="font-semibold text-lg" style={{ color: colors.primary }}>{client?.nom || document.client_nom}</p>
          {client?.telephone && <p className="text-sm" style={{ color: `${colors.primary}90` }}>{client.telephone}</p>}
          {client?.ville && <p className="text-sm" style={{ color: `${colors.primary}90` }}>{client.ville}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-96 mx-auto">
          <div className="p-4 rounded-lg border" style={{ backgroundColor: `${colors.primary}10`, borderColor: colors.secondary }}>
            <p className="text-xs uppercase mb-1" style={{ color: colors.secondary }}>Date</p>
            <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(document.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
          <div className="p-4 rounded-lg border" style={{ backgroundColor: `${colors.primary}10`, borderColor: colors.secondary }}>
            <p className="text-xs uppercase mb-1" style={{ color: colors.secondary }}>{isDevis ? 'Validité' : 'Échéance'}</p>
            <p className="font-semibold" style={{ color: colors.primary }}>{format(new Date(isDevis ? document.date_validite : document.date_echeance), 'dd/MM/yyyy', { locale: fr })}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <table className="w-full mb-12">
        <thead>
          <tr className="border-b-2" style={{ borderColor: colors.primary }}>
            <th className="text-left py-3 font-normal" style={{ color: colors.primary }}>Désignation</th>
            <th className="text-center py-3 font-normal" style={{ color: colors.primary }}>Qté</th>
            <th className="text-right py-3 font-normal" style={{ color: colors.primary }}>Prix unit.</th>
            <th className="text-right py-3 font-normal" style={{ color: colors.primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {document.lignes?.map((ligne, index) => (
            <tr key={index} className="border-b" style={{ borderColor: `${colors.secondary}20` }}>
              <td className="py-4 text-slate-800">{ligne.produit_nom}</td>
              <td className="text-center py-4 text-slate-800">{ligne.quantite}</td>
              <td className="text-right py-4 text-slate-800">{formatCurrency(ligne.prix_unitaire_ht, config)}</td>
              <td className="text-right py-4 font-medium" style={{ color: colors.primary }}>{formatCurrency(ligne.total_ht, config)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-center mb-12">
        <div className="w-96">
          <div className="flex justify-between py-2" style={{ color: `${colors.primary}90` }}>
            <span>Sous-total:</span>
            <span>{formatCurrency(document.montant_ht, config)}</span>
          </div>
          <div className="flex justify-between py-2" style={{ color: `${colors.primary}90` }}>
            <span>TVA:</span>
            <span>{formatCurrency(document.montant_tva, config)}</span>
          </div>
          <div className="flex justify-between py-4 text-xl font-semibold border-t-2" style={{ borderColor: colors.primary, color: colors.primary }}>
            <span>Total:</span>
            <span>{formatCurrency(document.montant_ttc, config)}</span>
          </div>
        </div>
      </div>

      {document.notes && (
        <div className="mb-12 text-center">
          <div className="p-6 rounded-lg inline-block max-w-2xl border" style={{ backgroundColor: `${colors.primary}10`, borderColor: colors.secondary }}>
            <p className="font-semibold mb-2" style={{ color: colors.primary }}>Notes:</p>
            <p className="text-sm" style={{ color: `${colors.primary}90` }}>{document.notes}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-xs text-center pt-6 border-t" style={{ color: `${colors.primary}70`, borderColor: colors.secondary }}>
        {(config?.rccm || config?.ifu) && (
          <div className="mb-2">
            {config.rccm && <span>RCCM: {config.rccm} </span>}
            {config.ifu && <span>• IFU: {config.ifu}</span>}
          </div>
        )}
        {config?.nom_commerce && <p className="font-semibold" style={{ color: colors.primary }}>{config.nom_commerce}</p>}
        <p style={{ color: colors.secondary }}>
          {config?.adresse && <span>{config.adresse} • </span>}
          {config?.telephone && <span>Tél: {config.telephone}</span>}
          {config?.email && <span> • {config.email}</span>}
        </p>
      </div>
    </div>
  );
}