/**
 * Catégorisation des modes de paiement pour le module Trésorerie
 * Basé sur le feedback client du 04/12/2025
 */

// Modes de paiement disponibles (standardisés)
export const MODES_PAIEMENT = {
  // Banque
  VIREMENT: 'Virement',
  CHEQUE: 'Chèque',
  PRELEVEMENT: 'Prélèvement',
  CARTE_BANCAIRE: 'Carte bancaire',

  // Caisse
  ESPECES: 'Espèces',

  // Mobile Money
  MOBILE_MONEY: 'Mobile Money',
  MTN_MONEY: 'MTN Money',
  MOOV_MONEY: 'Moov Money',
  CELTIIS: 'Celtiis',
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',

  // Autres
  AUTRE: 'Autre',
};

// Liste ordonnée pour les selects
export const MODES_PAIEMENT_LIST = [
  // Banque
  MODES_PAIEMENT.VIREMENT,
  MODES_PAIEMENT.CHEQUE,
  MODES_PAIEMENT.CARTE_BANCAIRE,
  MODES_PAIEMENT.PRELEVEMENT,

  // Caisse
  MODES_PAIEMENT.ESPECES,

  // Mobile Money
  MODES_PAIEMENT.MOBILE_MONEY,
  MODES_PAIEMENT.MTN_MONEY,
  MODES_PAIEMENT.MOOV_MONEY,
  MODES_PAIEMENT.ORANGE_MONEY,
  MODES_PAIEMENT.WAVE,
  MODES_PAIEMENT.CELTIIS,

  // Autres
  MODES_PAIEMENT.AUTRE,
];

// Catégories de trésorerie
export const CATEGORIES_TRESORERIE = {
  BANQUE: 'Banque',
  CAISSE: 'Caisse',
  MOBILE_MONEY: 'Mobile Money',
  AUTRE: 'Autre',
};

/**
 * Catégoriser un mode de paiement
 * @param {string} modePaiement - Le mode de paiement à catégoriser
 * @returns {string} La catégorie (BANQUE, CAISSE, MOBILE_MONEY, AUTRE)
 */
export function categoriserModePaiement(modePaiement) {
  if (!modePaiement) return CATEGORIES_TRESORERIE.AUTRE;

  const mode = modePaiement.toLowerCase().trim();

  // Banque
  if (
    mode.includes('virement') ||
    mode.includes('chèque') ||
    mode.includes('cheque') ||
    mode.includes('prélèvement') ||
    mode.includes('prelevement') ||
    mode.includes('carte bancaire') ||
    mode.includes('carte')
  ) {
    return CATEGORIES_TRESORERIE.BANQUE;
  }

  // Caisse
  if (mode.includes('espèce') || mode.includes('espece') || mode === 'cash') {
    return CATEGORIES_TRESORERIE.CAISSE;
  }

  // Mobile Money
  if (
    mode.includes('mobile') ||
    mode.includes('mtn') ||
    mode.includes('moov') ||
    mode.includes('celtiis') ||
    mode.includes('celtis') ||
    mode.includes('wave') ||
    mode.includes('orange')
  ) {
    return CATEGORIES_TRESORERIE.MOBILE_MONEY;
  }

  return CATEGORIES_TRESORERIE.AUTRE;
}

/**
 * Calculer les soldes par catégorie à partir des paiements
 * @param {Array} paiements - Liste des paiements (clients ou fournisseurs)
 * @param {boolean} isEntree - true pour recettes, false pour dépenses
 * @returns {Object} Soldes par catégorie
 */
export function calculerSoldesParCategorie(paiements, isEntree = true) {
  const soldes = {
    [CATEGORIES_TRESORERIE.BANQUE]: 0,
    [CATEGORIES_TRESORERIE.CAISSE]: 0,
    [CATEGORIES_TRESORERIE.MOBILE_MONEY]: 0,
    [CATEGORIES_TRESORERIE.AUTRE]: 0,
    total: 0,
  };

  paiements.forEach((paiement) => {
    const montant = paiement.montant || 0;
    const categorie = categoriserModePaiement(paiement.mode_paiement);

    const valeur = isEntree ? montant : -montant;
    soldes[categorie] += valeur;
    soldes.total += valeur;
  });

  return soldes;
}

/**
 * Calculer le solde net de trésorerie par catégorie
 * @param {Array} recettes - Paiements reçus (clients)
 * @param {Array} depenses - Paiements effectués (fournisseurs + dépenses)
 * @returns {Object} Soldes nets par catégorie
 */
export function calculerSoldeNetParCategorie(recettes, depenses) {
  const soldesRecettes = calculerSoldesParCategorie(recettes, true);
  const soldesDepenses = calculerSoldesParCategorie(depenses, false);

  return {
    banque: soldesRecettes[CATEGORIES_TRESORERIE.BANQUE] + soldesDepenses[CATEGORIES_TRESORERIE.BANQUE],
    caisse: soldesRecettes[CATEGORIES_TRESORERIE.CAISSE] + soldesDepenses[CATEGORIES_TRESORERIE.CAISSE],
    mobileMoney: soldesRecettes[CATEGORIES_TRESORERIE.MOBILE_MONEY] + soldesDepenses[CATEGORIES_TRESORERIE.MOBILE_MONEY],
    autre: soldesRecettes[CATEGORIES_TRESORERIE.AUTRE] + soldesDepenses[CATEGORIES_TRESORERIE.AUTRE],
    total: soldesRecettes.total + soldesDepenses.total,
  };
}

/**
 * Types d'entrées en trésorerie
 */
export const TYPES_ENTREES = {
  VENTE: 'Vente',
  EMPRUNT: 'Emprunt',
  DEPOT_CHEQUE: 'Dépôt chèque',
  DEPOT_MOBILE_MONEY: 'Dépôt Mobile Money',
  DEPOT_VIREMENT: 'Dépôt virement',
  APPORT_CAPITAL: 'Apport capital',
  AUTRE: 'Autre',
};

/**
 * Types de sorties en trésorerie
 */
export const TYPES_SORTIES = {
  ACHAT: 'Achat',
  DEPENSE: 'Dépense',
  SALAIRE: 'Salaire',
  IMPOT: 'Impôt',
  REMBOURSEMENT_EMPRUNT: 'Remboursement emprunt',
  INTERET: 'Intérêt',
  AUTRE: 'Autre',
};

/**
 * Icônes pour les catégories de trésorerie
 */
export const ICONES_CATEGORIES = {
  [CATEGORIES_TRESORERIE.BANQUE]: 'Building2',
  [CATEGORIES_TRESORERIE.CAISSE]: 'Wallet',
  [CATEGORIES_TRESORERIE.MOBILE_MONEY]: 'Smartphone',
  [CATEGORIES_TRESORERIE.AUTRE]: 'HelpCircle',
};

/**
 * Couleurs pour les catégories de trésorerie
 */
export const COULEURS_CATEGORIES = {
  [CATEGORIES_TRESORERIE.BANQUE]: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
  },
  [CATEGORIES_TRESORERIE.CAISSE]: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
  },
  [CATEGORIES_TRESORERIE.MOBILE_MONEY]: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-200',
  },
  [CATEGORIES_TRESORERIE.AUTRE]: {
    bg: 'bg-slate-100',
    text: 'text-slate-800',
    border: 'border-slate-200',
  },
};