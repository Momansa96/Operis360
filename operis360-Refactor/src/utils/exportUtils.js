/**
 * Utilitaires d'export pour CSV et XLSX
 */

// ============================================
// EXPORT CSV
// ============================================

/**
 * Convertit un tableau de données en CSV
 * @param {Array} data - Tableau d'objets à convertir
 * @param {Array} columns - Configuration des colonnes [{key, label}]
 * @param {Object} options - Options d'export
 * @returns {string} Contenu CSV
 */
export function dataToCSV(data, columns, options = {}) {
  const { delimiter = ',', includeHeaders = true } = options;
  
  const headers = columns.map(col => `"${col.label}"`).join(delimiter);
  
  const rows = data.map(item => {
    return columns.map(col => {
      let value = item[col.key];
      
      // Formatage selon le type
      if (col.type === 'date' && value) {
        value = new Date(value).toLocaleDateString('fr-FR');
      } else if (col.type === 'number' && value !== undefined) {
        value = Number(value).toLocaleString('fr-FR');
      } else if (col.type === 'currency' && value !== undefined) {
        value = `${Number(value).toLocaleString('fr-FR')} FCFA`;
      } else if (value === null || value === undefined) {
        value = '';
      }
      
      // Échapper les guillemets et encadrer
      return `"${String(value).replace(/"/g, '""')}"`;
    }).join(delimiter);
  });
  
  return includeHeaders ? [headers, ...rows].join('\n') : rows.join('\n');
}

/**
 * Télécharge un fichier CSV
 * @param {string} csvContent - Contenu CSV
 * @param {string} filename - Nom du fichier
 */
export function downloadCSV(csvContent, filename) {
  const BOM = '\uFEFF'; // Pour l'encodage UTF-8 avec Excel
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${formatDateForFilename()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ============================================
// EXPORT XLSX (utilise SheetJS si disponible)
// ============================================

/**
 * Convertit un tableau de données en XLSX et télécharge
 * @param {Array} data - Tableau d'objets à convertir
 * @param {Array} columns - Configuration des colonnes
 * @param {string} filename - Nom du fichier
 * @param {Object} options - Options d'export
 */
export async function exportToXLSX(data, columns, filename, options = {}) {
  const { sheetName = 'Données' } = options;
  
  // Vérifier si XLSX est disponible
  if (typeof window !== 'undefined' && window.XLSX) {
    const XLSX = window.XLSX;
    
    // Préparer les données
    const headers = columns.map(col => col.label);
    const rows = data.map(item => {
      return columns.map(col => {
        let value = item[col.key];
        
        if (col.type === 'date' && value) {
          return new Date(value);
        } else if (col.type === 'number' || col.type === 'currency') {
          return Number(value) || 0;
        }
        
        return value ?? '';
      });
    });
    
    const wsData = [headers, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // Ajuster la largeur des colonnes
    ws['!cols'] = columns.map(col => ({ wch: col.width || 15 }));
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    
    XLSX.writeFile(wb, `${filename}_${formatDateForFilename()}.xlsx`);
  } else {
    // Fallback: télécharger en CSV si XLSX n'est pas disponible
    console.warn('XLSX library not available, falling back to CSV');
    const csvContent = dataToCSV(data, columns);
    downloadCSV(csvContent, filename);
  }
}

// ============================================
// CONFIGURATIONS D'EXPORT PAR ENTITÉ
// ============================================

export const EXPORT_CONFIGS = {
  produits: {
    filename: 'produits',
    sheetName: 'Produits',
    columns: [
      { key: 'nom', label: 'Nom', width: 25 },
      { key: 'sku', label: 'SKU', width: 15 },
      { key: 'code_barres', label: 'Code-barres', width: 15 },
      { key: 'categorie', label: 'Catégorie', width: 15 },
      { key: 'prix_achat', label: 'Prix achat', type: 'currency', width: 12 },
      { key: 'prix_vente', label: 'Prix vente', type: 'currency', width: 12 },
      { key: 'stock', label: 'Stock', type: 'number', width: 10 },
      { key: 'stock_minimum', label: 'Stock min', type: 'number', width: 10 },
      { key: 'unite', label: 'Unité', width: 10 },
      { key: 'actif', label: 'Actif', width: 8 },
    ],
  },
  
  clients: {
    filename: 'clients',
    sheetName: 'Clients',
    columns: [
      { key: 'nom', label: 'Nom', width: 25 },
      { key: 'email', label: 'Email', width: 25 },
      { key: 'telephone', label: 'Téléphone', width: 15 },
      { key: 'adresse', label: 'Adresse', width: 30 },
      { key: 'created_date', label: 'Date création', type: 'date', width: 12 },
    ],
  },
  
  fournisseurs: {
    filename: 'fournisseurs',
    sheetName: 'Fournisseurs',
    columns: [
      { key: 'nom', label: 'Nom', width: 25 },
      { key: 'email', label: 'Email', width: 25 },
      { key: 'telephone', label: 'Téléphone', width: 15 },
      { key: 'ville', label: 'Ville', width: 15 },
      { key: 'pays', label: 'Pays', width: 12 },
      { key: 'rccm', label: 'RCCM', width: 20 },
      { key: 'ifu', label: 'IFU', width: 15 },
    ],
  },
  
  factures: {
    filename: 'factures',
    sheetName: 'Factures',
    columns: [
      { key: 'numero', label: 'Numéro', width: 15 },
      { key: 'client_nom', label: 'Client', width: 25 },
      { key: 'date_emission', label: 'Date émission', type: 'date', width: 12 },
      { key: 'date_echeance', label: 'Échéance', type: 'date', width: 12 },
      { key: 'montant_total', label: 'Montant TTC', type: 'currency', width: 15 },
      { key: 'montant_paye', label: 'Montant payé', type: 'currency', width: 15 },
      { key: 'statut', label: 'Statut', width: 12 },
    ],
  },
  
  depenses: {
    filename: 'depenses',
    sheetName: 'Dépenses',
    columns: [
      { key: 'date', label: 'Date', type: 'date', width: 12 },
      { key: 'designation', label: 'Désignation', width: 30 },
      { key: 'fournisseur', label: 'Fournisseur', width: 20 },
      { key: 'categorie', label: 'Catégorie', width: 20 },
      { key: 'quantite', label: 'Quantité', type: 'number', width: 10 },
      { key: 'prix_unitaire', label: 'Prix unitaire', type: 'currency', width: 12 },
      { key: 'montant', label: 'Montant', type: 'currency', width: 15 },
      { key: 'classification_abc', label: 'Class. ABC', width: 10 },
    ],
  },
  
  mouvements_stock: {
    filename: 'mouvements_stock',
    sheetName: 'Mouvements Stock',
    columns: [
      { key: 'date', label: 'Date', type: 'date', width: 12 },
      { key: 'produit_nom', label: 'Produit', width: 25 },
      { key: 'type', label: 'Type', width: 10 },
      { key: 'quantite', label: 'Quantité', type: 'number', width: 10 },
      { key: 'motif', label: 'Motif', width: 25 },
      { key: 'stock_apres', label: 'Stock après', type: 'number', width: 12 },
    ],
  },
  
  paiements: {
    filename: 'paiements',
    sheetName: 'Paiements',
    columns: [
      { key: 'date_paiement', label: 'Date', type: 'date', width: 12 },
      { key: 'numero_facture', label: 'N° Facture', width: 15 },
      { key: 'client_nom', label: 'Client', width: 25 },
      { key: 'montant', label: 'Montant', type: 'currency', width: 15 },
      { key: 'mode_paiement', label: 'Mode', width: 12 },
      { key: 'reference', label: 'Référence', width: 15 },
    ],
  },
};

// ============================================
// UTILITAIRES
// ============================================

function formatDateForFilename() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Exporte des données selon une configuration prédéfinie
 * @param {string} entityType - Type d'entité (produits, clients, etc.)
 * @param {Array} data - Données à exporter
 * @param {string} format - Format d'export ('csv' ou 'xlsx')
 */
export async function exportEntity(entityType, data, format = 'csv') {
  const config = EXPORT_CONFIGS[entityType];
  
  if (!config) {
    console.error(`Unknown entity type: ${entityType}`);
    return;
  }
  
  if (format === 'xlsx') {
    await exportToXLSX(data, config.columns, config.filename, { sheetName: config.sheetName });
  } else {
    const csvContent = dataToCSV(data, config.columns);
    downloadCSV(csvContent, config.filename);
  }
}

/**
 * Exporte un rapport personnalisé
 * @param {Array} data - Données à exporter
 * @param {Array} columns - Configuration des colonnes
 * @param {string} filename - Nom du fichier
 * @param {string} format - Format d'export
 */
export async function exportCustomReport(data, columns, filename, format = 'csv') {
  if (format === 'xlsx') {
    await exportToXLSX(data, columns, filename);
  } else {
    const csvContent = dataToCSV(data, columns);
    downloadCSV(csvContent, filename);
  }
}

