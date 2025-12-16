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

  // Log pour déboguer les données MeCef
  React.useEffect(() => {
    console.log('📊 Données normalisation:', normalisation);
    console.log('   └─ TVA B (tb):', normalisation?.tb);
    console.log('   └─ HT B (tab):', normalisation?.tab);
    console.log('   └─ Total:', normalisation?.total);
  }, [normalisation]);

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
          className="bg-white p-6 space-y-4 text-slate-900"
          style={{ minHeight: '1000px' }}
        >
          {/* SECTION 1 : En-tête */}
          <div className="flex justify-between items-start pb-3 border-b border-slate-300">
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
            
            {/* Facture normalisée + Référence */}
            <div className="text-right">
              <h1 className="text-xl font-bold text-green-700 mb-1">
                FACTURE NORMALISÉE
              </h1>
              <div className="text-xs leading-tight">
                <p>
                  <span className="font-semibold text-slate-700">Référence:</span>{' '}
                  <span className="text-slate-900 font-bold">{facture.numero}</span>
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Date:</span>{' '}
                  <span className="text-slate-900">
                    {format(new Date(facture.date_emission), 'dd/MM/yyyy', { locale: fr })}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 2 : Informations des parties */}
          <div className="grid grid-cols-2 gap-4">
            {/* Vendeur (Entreprise) */}
            <div>
              <h2 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-300 pb-0.5 mb-1">
                Vendeur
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

          {/* SECTION 3 : Informations de sécurité MECeF */}
          <div className="p-3">
            <h2 className="text-xs font-bold text-slate-900 uppercase mb-2 pb-1 border-b border-slate-300">
              Éléments de sécurité de la facture normalisée
            </h2>
            
            <div className="grid grid-cols-[65%_35%] gap-4">
              {/* Informations à gauche */}
              <div className="space-y-1.5 text-xs">
                <div className="flex">
                  <span className="w-32 text-slate-600">Date et heure :</span>
                  <span className="font-medium text-slate-900">{normalisation.dateTime || 'N/A'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-600">Code MECeF :</span>
                  <span className="font-mono text-[10px] text-slate-900 break-all">
                    {normalisation.codeMECeFDGI || 'N/A'}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-600">QR Code :</span>
                  <span className="font-mono text-[10px] text-slate-900 break-all">
                    {normalisation.qrCode || 'N/A'}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-600">Compteurs :</span>
                  <span className="font-medium text-slate-900">{normalisation.counters || 'N/A'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-600">NIM :</span>
                  <span className="font-mono font-bold text-slate-900">
                    {normalisation.nim || 'N/A'}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-600">Mode paiement :</span>
                  <div>
                    {paiements.length > 0 ? (
                      paiements.map((p, index) => (
                        <div key={index} className="text-slate-900">
                          {p.mode_paiement} - {formatMontant(p.montant)}
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-900">Espèces</span>
                    )}
                  </div>
                </div>
              </div>

              {/* QR Code à droite */}
              <div className="flex items-start justify-end">
                {qrCodeUrl && (
                  <div className="text-center">
                    <img 
                      src={qrCodeUrl} 
                      alt="QR Code MeCef" 
                      className="w-[120px] h-[120px] border border-slate-400"
                      crossOrigin="anonymous"
                    />
                    <p className="text-[10px] text-slate-600 mt-0.5">QR Code MeCef</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 4 : Détails de la facture */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-300 pb-0.5">
              Détails de la facture
            </h2>

            {/* Tableau des articles */}
            <div className="border border-slate-300 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-700 text-white">
                  <tr>
                    <th className="px-2 py-1.5 text-left">Article</th>
                    <th className="px-2 py-1.5 text-right">P.U.</th>
                    <th className="px-2 py-1.5 text-center">Qté</th>
                    <th className="px-2 py-1.5 text-center">Taxe</th>
                    <th className="px-2 py-1.5 text-right">Montant</th>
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
                        <td className="px-2 py-1">{item.produit_nom || item.nom || 'Article'}</td>
                        <td className="px-2 py-1 text-right">{formatMontant(prix)}</td>
                        <td className="px-2 py-1 text-center">{qte}</td>
                        <td className="px-2 py-1 text-center">
                          <span className="px-1.5 py-0.5 bg-green-100 text-green-800 rounded text-[10px] font-semibold">
                            {taxGroup}
                          </span>
                        </td>
                        <td className="px-2 py-1 text-right font-semibold">{formatMontant(total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totaux */}
            <div className="flex justify-end mt-2">
              <div className="w-80 space-y-1 text-xs border-t border-slate-300 pt-2">
                {/* Sous-total HT - Calculé à partir des données MeCef */}
                {(() => {
                  const totalHT = (normalisation?.taa || 0) + (normalisation?.tab || 0) + 
                                  (normalisation?.tac || 0) + (normalisation?.tad || 0);
                  const totalTVA = (normalisation?.ta || 0) + (normalisation?.tb || 0) + 
                                   (normalisation?.tc || 0) + (normalisation?.td || 0);
                  
                  return (
                    <>
                      {totalHT > 0 && (
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">Sous-total HT:</span>
                          <span className="font-semibold text-slate-900">
                            {formatMontant(totalHT)}
                          </span>
                        </div>
                      )}
                      
                      {/* Afficher la TVA groupe A si > 0 */}
                      {(normalisation?.ta || 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">TVA Groupe A (0%):</span>
                          <span className="font-semibold text-slate-900">
                            {formatMontant(normalisation.ta)}
                          </span>
                        </div>
                      )}
                      
                      {/* Afficher la TVA groupe B si > 0 */}
                      {(normalisation?.tb || 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">TVA Groupe B (18%):</span>
                          <span className="font-semibold text-slate-900">
                            {formatMontant(normalisation.tb)}
                          </span>
                        </div>
                      )}
                      
                      {/* Afficher la TVA groupe C si > 0 */}
                      {(normalisation?.tc || 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">TVA Groupe C (0%):</span>
                          <span className="font-semibold text-slate-900">
                            {formatMontant(normalisation.tc)}
                          </span>
                        </div>
                      )}
                      
                      {/* Afficher la TVA groupe D si > 0 */}
                      {(normalisation?.td || 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">TVA Groupe D (18%):</span>
                          <span className="font-semibold text-slate-900">
                            {formatMontant(normalisation.td)}
                          </span>
                        </div>
                      )}
                      
                      {/* AIB */}
                      {(normalisation?.aib || 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">AIB:</span>
                          <span className="font-semibold text-slate-900">
                            {formatMontant(normalisation.aib)}
                          </span>
                        </div>
                      )}
                      
                      {/* Total TVA si > 0 */}
                      {totalTVA > 0 && (
                        <div className="flex justify-between font-semibold text-slate-700">
                          <span>Total TVA:</span>
                          <span>{formatMontant(totalTVA)}</span>
                        </div>
                      )}
                    </>
                  );
                })()}
                
                <div className="flex justify-between pt-1 border-t border-slate-400">
                  <span className="text-sm font-bold text-slate-900">TOTAL TTC:</span>
                  <span className="text-sm font-bold text-green-700">
                    {formatMontant(normalisation.total || facture.montant_total)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Pied de page */}
          <div className="text-center text-[10px] text-slate-500 pt-3 mt-3 border-t border-slate-200">
            <p>Facture normalisée par la Direction Générale des Impôts du Bénin (MeCef)</p>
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
