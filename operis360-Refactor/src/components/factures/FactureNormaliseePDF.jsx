'use client';

import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, X, CheckCircle2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../utils/CurrencyFormatter';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Composant pour afficher et télécharger une facture normalisée MeCef
 * Affiche toutes les informations + QR code
 */
export default function FactureNormaliseePDF({ facture, client, normalisation, config_entreprise, onClose }) {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);
  const factureRef = useRef(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  // Parser les items
  const items = React.useMemo(() => {
    try {
      return typeof facture.items === 'string' 
        ? JSON.parse(facture.items) 
        : facture.items || [];
    } catch {
      return [];
    }
  }, [facture.items]);

  // Parser les paiements
  const paiements = facture.paiements || [];

  // QR Code URL
  const qrCodeUrl = normalisation.qrCode 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(normalisation.qrCode)}`
    : null;

  // Générer le PDF
  const handleDownloadPDF = async () => {
    if (!factureRef.current) return;
    
    setIsGenerating(true);
    toast.info('Génération du PDF en cours...');
    
    try {
      // Capturer le contenu HTML en canvas
      const canvas = await html2canvas(factureRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      // Créer le PDF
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
      
      // Télécharger
      pdf.save(`Facture_Normalisee_${facture.numero}_${normalisation.nim || 'MeCef'}.pdf`);
      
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
            <CheckCircle2 className="w-6 h-6 text-green-600" />
            Facture Normalisée MeCef
          </DialogTitle>
        </DialogHeader>

        {/* Contenu de la facture (pour PDF) */}
        <div 
          ref={factureRef} 
          className="bg-white p-8 space-y-6"
          style={{ minHeight: '1000px' }}
        >
          {/* En-tête avec logo et QR code */}
          <div className="flex justify-between items-start border-b-2 border-slate-200 pb-6">
            {/* Informations entreprise */}
            <div className="space-y-1">
              {config_entreprise?.logo_url && (
                <img 
                  src={config_entreprise.logo_url} 
                  alt="Logo" 
                  className="h-16 mb-3"
                />
              )}
              <h1 className="text-2xl font-bold text-slate-900">
                {config_entreprise?.nom_commerce || config_entreprise?.nom_entreprise || 'ENTREPRISE'}
              </h1>
              {config_entreprise?.ifu && (
                <p className="text-sm text-slate-600">IFU: {config_entreprise.ifu}</p>
              )}
              {config_entreprise?.adresse && (
                <p className="text-sm text-slate-600">{config_entreprise.adresse}</p>
              )}
              {config_entreprise?.telephone && (
                <p className="text-sm text-slate-600">Tél: {config_entreprise.telephone}</p>
              )}
              {config_entreprise?.email && (
                <p className="text-sm text-slate-600">Email: {config_entreprise.email}</p>
              )}
            </div>
            
            {/* QR Code */}
            {qrCodeUrl && (
              <div className="text-center">
                <img 
                  src={qrCodeUrl} 
                  alt="QR Code MeCef" 
                  className="w-[150px] h-[150px] border-2 border-green-600 rounded"
                  crossOrigin="anonymous"
                />
                <p className="text-xs text-green-700 font-semibold mt-1">QR Code MeCef</p>
              </div>
            )}
          </div>

          {/* Titre et informations MeCef */}
          <div className="bg-green-50 border-2 border-green-600 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-6 h-6 text-green-700" />
              <h2 className="text-xl font-bold text-green-900">
                FACTURE NORMALISÉE MECEF
              </h2>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-semibold text-slate-700">N° Facture:</span>
                <p className="text-slate-900 font-bold">{facture.numero}</p>
              </div>
              <div>
                <span className="font-semibold text-slate-700">NIM:</span>
                <p className="text-green-700 font-mono font-bold">
                  {normalisation.nim || 'N/A'}
                </p>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Date/Heure:</span>
                <p className="text-slate-900">{normalisation.dateTime || 'N/A'}</p>
              </div>
              <div className="col-span-2">
                <span className="font-semibold text-slate-700">Code MECeF DGI:</span>
                <p className="text-green-700 font-mono text-xs">
                  {normalisation.codeMECeFDGI || 'N/A'}
                </p>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Compteur:</span>
                <p className="text-slate-900">{normalisation.counters || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Informations client */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              👤 CLIENT
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="font-semibold text-slate-600">Nom:</span>
                <p className="text-slate-900">{client?.nom || 'Client'}</p>
              </div>
              {client?.ifu && (
                <div>
                  <span className="font-semibold text-slate-600">IFU:</span>
                  <p className="text-slate-900">{client.ifu}</p>
                </div>
              )}
              {client?.telephone && (
                <div>
                  <span className="font-semibold text-slate-600">Contact:</span>
                  <p className="text-slate-900">{client.telephone}</p>
                </div>
              )}
              {client?.adresse && (
                <div>
                  <span className="font-semibold text-slate-600">Adresse:</span>
                  <p className="text-slate-900">{client.adresse}</p>
                </div>
              )}
            </div>
          </div>

          {/* Tableau des articles */}
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-700 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Article</th>
                  <th className="px-3 py-2 text-right">P.U.</th>
                  <th className="px-3 py-2 text-center">Qté</th>
                  <th className="px-3 py-2 text-center">Taxe</th>
                  <th className="px-3 py-2 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {items.map((item, index) => {
                  const prix = parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || 0);
                  const qte = parseFloat(item.quantite || item.quantity || 1);
                  const total = prix * qte;
                  const taxGroup = item.tax_group || 'B';
                  
                  return (
                    <tr key={index} className="border-b border-slate-200">
                      <td className="px-3 py-2">{item.produit_nom || item.nom || 'Article'}</td>
                      <td className="px-3 py-2 text-right">{formatMontant(prix)}</td>
                      <td className="px-3 py-2 text-center">{qte}</td>
                      <td className="px-3 py-2 text-center">
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                          {taxGroup}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-semibold">{formatMontant(total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totaux */}
          <div className="flex justify-end">
            <div className="w-80 space-y-2 text-sm">
              <div className="flex justify-between pb-2 border-b border-slate-300">
                <span className="text-slate-600">Sous-total HT:</span>
                <span className="font-semibold text-slate-900">
                  {formatMontant(facture.montant_total)}
                </span>
              </div>
              {normalisation.vab > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">TVA ({normalisation.tb}%):</span>
                  <span className="font-semibold text-slate-900">
                    {formatMontant(normalisation.vab)}
                  </span>
                </div>
              )}
              {normalisation.aib > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">AIB:</span>
                  <span className="font-semibold text-slate-900">
                    {formatMontant(normalisation.aib)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t-2 border-slate-400">
                <span className="text-lg font-bold text-slate-900">TOTAL:</span>
                <span className="text-xl font-bold text-green-700">
                  {formatMontant(normalisation.total || facture.montant_total)}
                </span>
              </div>
            </div>
          </div>

          {/* Modes de paiement */}
          {paiements.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-base font-semibold text-slate-900 mb-2 flex items-center gap-2">
                💳 PAIEMENT
              </h3>
              <div className="space-y-1 text-sm">
                {paiements.map((p, index) => (
                  <div key={index} className="flex justify-between">
                    <span className="text-slate-700">• {p.mode_paiement}:</span>
                    <span className="font-semibold text-slate-900">{formatMontant(p.montant)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Informations MeCef détaillées */}
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
            <h3 className="text-base font-semibold text-slate-900 mb-3">
              ℹ️ INFORMATIONS MECEF
            </h3>
            <div className="grid grid-cols-3 gap-3 text-xs">
              {normalisation.taa > 0 && (
                <div>
                  <span className="text-slate-600">Base imposable A:</span>
                  <p className="font-semibold">{formatMontant(normalisation.taa)}</p>
                </div>
              )}
              {normalisation.tab > 0 && (
                <div>
                  <span className="text-slate-600">Base imposable B:</span>
                  <p className="font-semibold">{formatMontant(normalisation.tab)}</p>
                </div>
              )}
              {normalisation.hab > 0 && (
                <div>
                  <span className="text-slate-600">Montant hors AIB:</span>
                  <p className="font-semibold">{formatMontant(normalisation.hab)}</p>
                </div>
              )}
              {normalisation.vab > 0 && (
                <div>
                  <span className="text-slate-600">Montant TVA B:</span>
                  <p className="font-semibold">{formatMontant(normalisation.vab)}</p>
                </div>
              )}
            </div>
            
            {normalisation.qrCode && (
              <div className="mt-3 pt-3 border-t border-gray-300">
                <span className="text-xs text-slate-600">QR Code:</span>
                <p className="text-xs font-mono text-slate-800 break-all">
                  {normalisation.qrCode}
                </p>
              </div>
            )}
          </div>

          {/* Pied de page */}
          <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-200">
            <p>Facture normalisée par la Direction Générale des Impôts du Bénin (MeCef)</p>
            <p className="mt-1">
              Date d'émission: {format(new Date(facture.date_emission), 'dd/MM/yyyy', { locale: fr })}
            </p>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={onClose}
          >
            <X className="w-4 h-4 mr-2" />
            Fermer
          </Button>
          <Button
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Génération...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Télécharger PDF
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
