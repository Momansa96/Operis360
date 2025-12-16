'use client';

import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, X, FileX } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Composant pour afficher et télécharger un avoir
 */
export default function AvoirPDF({ avoir, facture, client, config_entreprise, onClose }) {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);
  const avoirRef = useRef(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  // Parser les items
  const items = React.useMemo(() => {
    try {
      return typeof avoir.items === 'string' 
        ? JSON.parse(avoir.items) 
        : avoir.items || [];
    } catch {
      return [];
    }
  }, [avoir.items]);

  // Parser la réponse MeCef si disponible
  const mecefData = React.useMemo(() => {
    if (!avoir.mecef_response_json) return null;
    try {
      return typeof avoir.mecef_response_json === 'string' 
        ? JSON.parse(avoir.mecef_response_json)
        : avoir.mecef_response_json;
    } catch {
      return null;
    }
  }, [avoir.mecef_response_json]);

  // Calculer les totaux (utiliser MeCef si disponible)
  const totaux = React.useMemo(() => {
    // Si l'avoir est normalisé, utiliser les données MeCef
    if (mecefData) {
      const totalHT = (mecefData.taa || 0) + (mecefData.tab || 0) + 
                      (mecefData.tac || 0) + (mecefData.tad || 0);
      const totalTVA = (mecefData.ta || 0) + (mecefData.tb || 0) + 
                       (mecefData.tc || 0) + (mecefData.td || 0);
      
      return {
        sousTotal: totalHT,
        totalTVA: totalTVA,
        totalTTC: mecefData.total || (totalHT + totalTVA),
        mecef: mecefData,
      };
    }
    
    // Sinon, calculer manuellement
    let sousTotal = 0;
    let totalTVA = 0;

    items.forEach(item => {
      const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
      const quantite = parseFloat(item.quantite || 0);
      const montantHT = prix * quantite;
      
      // Supposer un taux de TVA par défaut si non spécifié
      const tauxTVA = item.taux_tva || item.tva || 18;
      const montantTVA = item.appliquer_tva ? montantHT * (tauxTVA / 100) : 0;
      
      sousTotal += montantHT;
      totalTVA += montantTVA;
    });

    return {
      sousTotal,
      totalTVA,
      totalTTC: sousTotal + totalTVA,
      mecef: null,
    };
  }, [items, mecefData]);

  // Générer le PDF
  const handleDownloadPDF = async () => {
    if (!avoirRef.current) return;
    
    setIsGenerating(true);
    toast.info('Génération du PDF en cours...');
    
    try {
      const canvas = await html2canvas(avoirRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      
      pdf.save(`Avoir_${avoir.numero}.pdf`);
      
      toast.success('PDF téléchargé avec succès !');
    } catch (error) {
      console.error('Erreur génération PDF:', error);
      toast.error('Erreur lors de la génération du PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileX className="w-6 h-6 text-orange-600" />
            Avoir
          </DialogTitle>
        </DialogHeader>

        {/* Contenu de l'avoir (pour PDF) */}
        <div 
          ref={avoirRef} 
          className="bg-white p-6 space-y-4 text-slate-900"
          style={{ minHeight: '1000px' }}
        >
          {/* SECTION 1 : En-tête */}
          <div className="flex justify-between items-start pb-3 border-b border-orange-300">
            {/* Logo entreprise */}
            <div>
              {config_entreprise?.logo_url && (
                <img 
                  src={config_entreprise.logo_url} 
                  alt="Logo" 
                  className="h-14 object-contain"
                  crossOrigin="anonymous"
                />
              )}
            </div>
            
            {/* Avoir + Référence */}
            <div className="text-right">
              <h1 className="text-xl font-bold text-orange-600 mb-1">
                AVOIR
              </h1>
              <div className="text-xs leading-tight">
                <p>
                  <span className="font-semibold text-slate-700">Numéro:</span>{' '}
                  <span className="text-slate-900 font-bold">{avoir.numero}</span>
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Date:</span>{' '}
                  <span className="text-slate-900">
                    {format(new Date(avoir.created_date), 'dd/MM/yyyy', { locale: fr })}
                  </span>
                </p>
                <p className="mt-1 text-orange-600">
                  <span className="font-semibold">Facture:</span>{' '}
                  <span className="font-bold">{facture?.numero || 'N/A'}</span>
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 2 : Informations des parties */}
          <div className="grid grid-cols-2 gap-4">
            {/* Vendeur (Entreprise) */}
            <div>
              <h2 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-300 pb-0.5 mb-1">
                Émetteur
              </h2>
              <div className="text-xs leading-tight">
                <p className="font-semibold text-slate-900">
                  {config_entreprise?.nom_commerce || config_entreprise?.nom_entreprise || 'ENTREPRISE'}
                </p>
                {config_entreprise?.ifu && (
                  <p><span className="font-medium">IFU:</span> {config_entreprise.ifu}</p>
                )}
                {config_entreprise?.telephone && (
                  <p><span className="font-medium">Tél:</span> {config_entreprise.telephone}</p>
                )}
                {config_entreprise?.email && (
                  <p><span className="font-medium">Email:</span> {config_entreprise.email}</p>
                )}
                {config_entreprise?.adresse && (
                  <p><span className="font-medium">Adresse:</span> {config_entreprise.adresse}</p>
                )}
              </div>
            </div>

            {/* Client */}
            <div>
              <h2 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-300 pb-0.5 mb-1">
                Client
              </h2>
              <div className="text-xs leading-tight">
                <p className="font-semibold text-slate-900">
                  {client?.nom || 'Client'}
                </p>
                {client?.ifu && (
                  <p><span className="font-medium">IFU:</span> {client.ifu}</p>
                )}
                {client?.telephone && (
                  <p><span className="font-medium">Tél:</span> {client.telephone}</p>
                )}
                {client?.email && (
                  <p><span className="font-medium">Email:</span> {client.email}</p>
                )}
                {client?.adresse && (
                  <p><span className="font-medium">Adresse:</span> {client.adresse}</p>
                )}
              </div>
            </div>
          </div>

          {/* Motif de l'avoir */}
          {avoir.motif && (
            <div className="bg-orange-50 border border-orange-200 p-3 rounded">
              <h3 className="text-xs font-bold text-orange-900 mb-1">MOTIF DE L'AVOIR</h3>
              <p className="text-xs text-slate-900">{avoir.motif}</p>
            </div>
          )}

          {/* SECTION 3 : Informations de sécurité MECeF de l'avoir */}
          {avoir.mecef_nim && (
            <div className="p-3">
              <h2 className="text-xs font-bold text-slate-900 uppercase mb-2 pb-1 border-b border-orange-300">
                Éléments de sécurité de l'avoir normalisé
              </h2>
              
              <div className="grid grid-cols-[65%_35%] gap-4">
                {/* Informations à gauche */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex">
                    <span className="w-32 text-slate-600">Date et heure :</span>
                    <span className="font-medium text-slate-900">{avoir.mecef_date_time || 'N/A'}</span>
                  </div>
                  <div className="flex">
                    <span className="w-32 text-slate-600">Code MECeF :</span>
                    <span className="font-mono text-[10px] text-slate-900 break-all">
                      {avoir.mecef_code || 'N/A'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="w-32 text-slate-600">QR Code :</span>
                    <span className="font-mono text-[10px] text-slate-900 break-all">
                      {avoir.mecef_qr_code || 'N/A'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="w-32 text-slate-600">Compteurs :</span>
                    <span className="font-medium text-slate-900">{avoir.mecef_counters || 'N/A'}</span>
                  </div>
                  <div className="flex">
                    <span className="w-32 text-slate-600">NIM :</span>
                    <span className="font-mono font-bold text-orange-600">
                      {avoir.mecef_nim || 'N/A'}
                    </span>
                  </div>
                </div>

                {/* QR Code à droite */}
                <div className="flex items-start justify-end">
                  {avoir.mecef_qr_code && (
                    <div className="text-center">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(avoir.mecef_qr_code)}`}
                        alt="QR Code MeCef Avoir" 
                        className="w-[120px] h-[120px] border border-orange-400"
                        crossOrigin="anonymous"
                      />
                      <p className="text-[8px] text-slate-600 mt-0.5">QR Code MeCef</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4 : Détails des articles */}
          <div className="mt-3">
            <h2 className="text-xs font-bold text-slate-900 uppercase mb-2 pb-1 border-b border-slate-300">
              Articles crédités
            </h2>
            
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-300">
                  <th className="text-left py-1.5 px-2 font-semibold text-slate-700">Désignation</th>
                  <th className="text-center py-1.5 px-2 font-semibold text-slate-700">Qté</th>
                  <th className="text-right py-1.5 px-2 font-semibold text-slate-700">P.U. HT</th>
                  <th className="text-right py-1.5 px-2 font-semibold text-slate-700">Total HT</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || 0);
                  const quantite = parseFloat(item.quantite || 0);
                  const total = prix * quantite;

                  return (
                    <tr key={index} className="border-b border-slate-200">
                      <td className="py-1.5 px-2">
                        <div className="font-medium text-slate-900">{item.designation || item.nom || 'Article'}</div>
                        {item.description && (
                          <div className="text-[10px] text-slate-600">{item.description}</div>
                        )}
                      </td>
                      <td className="text-center py-1.5 px-2 text-slate-900">{quantite}</td>
                      <td className="text-right py-1.5 px-2 text-slate-900">{formatMontant(prix)}</td>
                      <td className="text-right py-1.5 px-2 font-semibold text-slate-900">{formatMontant(total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Totaux */}
            <div className="mt-3 flex justify-end">
              <div className="w-64 space-y-1 text-xs">
                {totaux.sousTotal > 0 && (
                  <div className="flex justify-between py-1">
                    <span className="text-slate-700">Sous-total HT :</span>
                    <span className="font-semibold text-slate-900">{formatMontant(totaux.sousTotal)}</span>
                  </div>
                )}
                
                {/* Afficher les TVA par groupe si données MeCef disponibles */}
                {totaux.mecef ? (
                  <>
                    {totaux.mecef.tb > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-slate-700">TVA Groupe B (18%) :</span>
                        <span className="font-semibold text-slate-900">{formatMontant(totaux.mecef.tb)}</span>
                      </div>
                    )}
                    {totaux.mecef.ta > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-slate-700">TVA Groupe A (0%) :</span>
                        <span className="font-semibold text-slate-900">{formatMontant(totaux.mecef.ta)}</span>
                      </div>
                    )}
                    {totaux.mecef.tc > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-slate-700">TVA Groupe C (0%) :</span>
                        <span className="font-semibold text-slate-900">{formatMontant(totaux.mecef.tc)}</span>
                      </div>
                    )}
                    {totaux.mecef.td > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-slate-700">TVA Groupe D (18%) :</span>
                        <span className="font-semibold text-slate-900">{formatMontant(totaux.mecef.td)}</span>
                      </div>
                    )}
                  </>
                ) : (
                  // Affichage simplifié si pas de données MeCef
                  totaux.totalTVA > 0 && (
                    <div className="flex justify-between py-1">
                      <span className="text-slate-700">TVA :</span>
                      <span className="font-semibold text-slate-900">{formatMontant(totaux.totalTVA)}</span>
                    </div>
                  )
                )}
                
                {totaux.totalTVA > 0 && (
                  <div className="flex justify-between py-1 font-semibold text-slate-700 border-t border-slate-300 mt-1">
                    <span>Total TVA :</span>
                    <span>{formatMontant(totaux.totalTVA)}</span>
                  </div>
                )}
                
                <div className="flex justify-between py-1.5 border-t-2 border-orange-600 mt-1">
                  <span className="font-bold text-orange-900 text-sm">TOTAL TTC :</span>
                  <span className="font-bold text-orange-600 text-sm">{formatMontant(totaux.totalTTC)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes additionnelles */}
          {avoir.notes && (
            <div className="mt-3 pt-3 border-t border-slate-300">
              <h3 className="text-xs font-bold text-slate-900 mb-1">Notes</h3>
              <p className="text-xs text-slate-700 whitespace-pre-wrap">{avoir.notes}</p>
            </div>
          )}

          {/* Pied de page */}
          <div className="mt-6 pt-3 border-t border-slate-300 text-center text-[10px] text-slate-500">
            <p>Ce document annule et remplace la facture {facture?.numero || 'N/A'} pour le montant de {formatMontant(avoir.montant_total)}</p>
            <p className="mt-1">Statut : {avoir.statut}</p>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={isGenerating}>
            <X className="w-4 h-4 mr-2" />
            Fermer
          </Button>
          <Button 
            onClick={handleDownloadPDF} 
            disabled={isGenerating}
            className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600"
          >
            <Download className="w-4 h-4 mr-2" />
            {isGenerating ? 'Génération...' : 'Télécharger PDF'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
