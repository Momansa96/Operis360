import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Génère un PDF à partir d'un élément HTML
 * @param {HTMLElement} element - L'élément DOM à convertir en PDF
 * @param {string} filename - Le nom du fichier PDF (sans extension)
 * @param {Object} options - Options de génération
 * @param {number} options.scale - Échelle de résolution (défaut: 2)
 * @param {string} options.orientation - Orientation du PDF ('portrait' ou 'landscape', défaut: 'portrait')
 * @param {number} options.quality - Qualité JPEG (0-1, défaut: 0.95)
 * @returns {Promise<void>}
 */
export async function generatePDF(element, filename, options = {}) {
  const {
    scale = 2,
    orientation = 'portrait',
    quality = 0.95,
  } = options;

  try {
    // Étape 1 : Capture de l'élément HTML en canvas
    const canvas = await html2canvas(element, {
      scale: scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    // Étape 2 : Conversion du canvas en image
    const imgData = canvas.toDataURL('image/jpeg', quality);

    // Étape 3 : Dimensions du PDF (A4)
    const pdfWidth = orientation === 'portrait' ? 210 : 297;
    const pdfHeight = orientation === 'portrait' ? 297 : 210;

    // Calculer les dimensions de l'image dans le PDF
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    // Étape 4 : Créer le PDF avec marges réduites
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    // Marges réduites (5mm de chaque côté)
    const margin = 5;
    const pdfContentWidth = pdfWidth - (margin * 2);
    const pdfContentHeight = pdfHeight - (margin * 2);

    // Recalculer les dimensions avec marges
    const scaledWidth = pdfContentWidth;
    const scaledHeight = (canvas.height * pdfContentWidth) / canvas.width;

    let heightLeft = scaledHeight;
    let position = margin;

    // Ajouter la première page
    pdf.addImage(imgData, 'JPEG', margin, position, scaledWidth, scaledHeight, undefined, 'FAST');
    heightLeft -= pdfContentHeight;

    // Ajouter des pages supplémentaires si nécessaire
    while (heightLeft > 0) {
      position = heightLeft - scaledHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', margin, position, scaledWidth, scaledHeight, undefined, 'FAST');
      heightLeft -= pdfContentHeight;
    }

    // Étape 5 : Télécharger le PDF
    pdf.save(`${filename}.pdf`);

    return { success: true };
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    throw new Error('Impossible de générer le PDF. Veuillez réessayer.');
  }
}

/**
 * Génère un PDF optimisé pour les documents (factures, devis)
 * @param {HTMLElement} element - L'élément DOM à convertir
 * @param {string} filename - Le nom du fichier
 * @param {string} documentType - Type de document ('facture' ou 'devis')
 * @returns {Promise<void>}
 */
export async function generateDocumentPDF(element, filename, documentType = 'document') {
  return generatePDF(element, filename, {
    scale: 2.5, // Haute résolution pour les documents
    orientation: 'portrait',
    quality: 0.98, // Qualité maximale pour le texte
  });
}
