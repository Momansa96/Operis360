/**
 * Utilitaires pour la gestion des factures
 * Calcul automatique des statuts en fonction des paiements et échéances
 */

export interface FactureStatutParams {
  montant_total: number;
  montant_paye: number;
  date_echeance?: Date | string | null;
}

/**
 * Calcule le statut d'une facture en fonction :
 * - Du montant payé vs montant total
 * - De la date d'échéance
 *
 * Statuts possibles :
 * - "Payée" : montant_paye >= montant_total
 * - "Payée partiellement" : 0 < montant_paye < montant_total
 * - "En retard" : Non payée et date_echeance dépassée
 * - "Non payée" : Aucun paiement et dans les délais
 */
export function calculateFactureStatut(params: FactureStatutParams): string {
  const { montant_total, montant_paye, date_echeance } = params;

  // Si payée complètement
  if (montant_paye >= montant_total) {
    return "Payée";
  }

  // Si payée partiellement
  if (montant_paye > 0 && montant_paye < montant_total) {
    return "Payée partiellement";
  }

  // Si non payée : vérifier si en retard
  if (date_echeance) {
    const echeance = typeof date_echeance === 'string'
      ? new Date(date_echeance)
      : date_echeance;

    const now = new Date();
    now.setHours(0, 0, 0, 0); // Reset heure pour comparaison de date seulement

    if (echeance < now) {
      return "En retard";
    }
  }

  // Par défaut : non payée
  return "Non payée";
}

/**
 * Calcule le montant restant à payer
 */
export function calculateMontantRestant(montant_total: number, montant_paye: number): number {
  const restant = montant_total - montant_paye;
  return Math.max(0, restant); // Jamais négatif
}

/**
 * Valide qu'un montant de paiement est acceptable
 * @returns {object} { valid: boolean, error?: string }
 */
export function validatePaiementMontant(
  montant_paiement: number,
  montant_total: number,
  montant_paye: number
): { valid: boolean; error?: string } {
  // Montant positif
  if (montant_paiement <= 0) {
    return { valid: false, error: "Le montant doit être positif" };
  }

  // Pas de paiement supérieur au reste à payer
  const restant = calculateMontantRestant(montant_total, montant_paye);
  if (montant_paiement > restant) {
    return {
      valid: false,
      error: `Le montant du paiement (${montant_paiement}) dépasse le reste à payer (${restant})`
    };
  }

  return { valid: true };
}

/**
 * Calcule le pourcentage payé
 */
export function calculatePourcentagePaye(montant_total: number, montant_paye: number): number {
  if (montant_total === 0) return 0;
  return Math.min(100, (montant_paye / montant_total) * 100);
}
