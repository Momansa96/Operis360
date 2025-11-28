// Types des modèles basés sur le schéma Prisma

// ==================== User & Auth ====================

export interface User {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  image: string | null;
  password: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  subscriptionStatus: string;
  subscriptionPlan: string | null;
  subscriptionDate: Date | null;
  subscriptionExpiry: Date | null;
}

export interface Session {
  sessionToken: string;
  userId: string;
  expires: Date;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
}

// ==================== Client ====================

export interface Client {
  id: string;
  nom: string;
  email: string | null;
  telephone: string | null;
  adresse: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  devis?: Devis[];
  factures?: Facture[];
}

export interface ClientFormData {
  nom: string;
  email?: string;
  telephone?: string;
  adresse?: string;
}

// ==================== Produit ====================

export interface Produit {
  id: string;
  nom: string;
  description: string | null;
  prix_vente: number | null;
  prix_achat: number | null;
  categorie: string | null;
  unite: string | null;
  stock_actuel: number | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  actif: boolean;
  stock_initial: number | null;
  stock_minimum: number | null;
  prix_vente_ht: number | null;
  tva: number | null;
  stock: number | null;
  mouvements?: MouvementStock[];
}

export interface ProduitFormData {
  nom: string;
  description?: string;
  prix_vente?: number;
  prix_achat?: number;
  categorie?: string;
  unite?: string;
  stock_actuel?: number;
  stock_minimum?: number;
  tva?: number;
  actif?: boolean;
}

// ==================== Fournisseur ====================

export interface Fournisseur {
  id: string;
  nom: string;
  email: string | null;
  telephone: string | null;
  adresse: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  achats?: AchatFournisseur[];
}

export interface FournisseurFormData {
  nom: string;
  email?: string;
  telephone?: string;
  adresse?: string;
}

// ==================== Facture ====================

export interface Facture {
  id: string;
  numero: string;
  client_id: string;
  date_emission: Date;
  date_echeance: Date | null;
  montant_total: number;
  montant_paye: number | null;
  statut: string;
  notes: string | null;
  items: string;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  client?: Client;
  paiements?: Paiement[];
}

export interface FactureItem {
  produit_id?: string;
  designation: string;
  quantite: number;
  prix_unitaire: number;
  tva?: number;
  montant_ht: number;
  montant_ttc: number;
}

export interface FactureFormData {
  client_id: string;
  date_emission: Date | string;
  date_echeance?: Date | string;
  montant_total: number;
  statut: string;
  notes?: string;
  items: FactureItem[];
}

// ==================== Devis ====================

export interface Devis {
  id: string;
  numero: string;
  client_id: string;
  date_emission: Date;
  date_validite: Date | null;
  montant_total: number;
  statut: string;
  notes: string | null;
  items: string;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  client?: Client;
}

export interface DevisFormData {
  client_id: string;
  date_emission: Date | string;
  date_validite?: Date | string;
  montant_total: number;
  statut: string;
  notes?: string;
  items: FactureItem[];
}

// ==================== Paiement ====================

export interface Paiement {
  id: string;
  facture_id: string;
  montant: number;
  date_paiement: Date;
  mode_paiement: string;
  reference: string | null;
  notes: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  facture?: Facture;
}

export interface PaiementFormData {
  facture_id: string;
  montant: number;
  date_paiement: Date | string;
  mode_paiement: string;
  reference?: string;
  notes?: string;
}

// ==================== Dépense ====================

export interface Depense {
  id: string;
  designation: string;
  fournisseur: string;
  quantite: number;
  prix_unitaire: number;
  montant: number;
  categorie: string | null;
  classification_abc: string | null;
  date: Date;
  mode_paiement: string | null;
  notes: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
}

export interface DepenseFormData {
  designation: string;
  fournisseur: string;
  quantite: number;
  prix_unitaire: number;
  montant: number;
  categorie?: string;
  date: Date | string;
  mode_paiement?: string;
  notes?: string;
}

// ==================== Achat Fournisseur ====================

export interface AchatFournisseur {
  id: string;
  fournisseur_id: string;
  numero: string;
  date_achat: Date;
  montant_total: number;
  statut: string;
  items: string;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  fournisseur?: Fournisseur;
  paiements?: PaiementFournisseur[];
}

export interface AchatFournisseurFormData {
  fournisseur_id: string;
  date_achat: Date | string;
  montant_total: number;
  statut: string;
  items: FactureItem[];
}

// ==================== Paiement Fournisseur ====================

export interface PaiementFournisseur {
  id: string;
  achat_id: string;
  montant: number;
  date_paiement: Date;
  mode_paiement: string;
  reference: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  achat?: AchatFournisseur;
}

export interface PaiementFournisseurFormData {
  achat_id: string;
  montant: number;
  date_paiement: Date | string;
  mode_paiement: string;
  reference?: string;
}

// ==================== Configuration ====================

export interface Configuration {
  id: string;
  cle: string;
  nom_entreprise: string | null;
  email: string | null;
  telephone: string | null;
  adresse: string | null;
  pays: string | null;
  logo_url: string | null;
  devise: string | null;
  tva: number | null;
  rccm: string | null;
  ifu: string | null;
  seuil_alerte_stock: number | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
}

// Type étendu avec les champs du formulaire (mapping)
export interface ConfigurationForm extends Configuration {
  nom_commerce: string | null;
  symbole_devise: string | null;
  taux_tva_defaut: number | null;
}

export interface ConfigurationFormData {
  nom_commerce: string;
  devise: string;
  symbole_devise: string;
  taux_tva_defaut: number;
  pays: string;
  adresse: string;
  telephone: string;
  email: string;
  rccm: string;
  ifu: string;
  seuil_alerte_stock: number;
  logo_url: string;
}

// ==================== Emprunt ====================

export interface Emprunt {
  id: string;
  libelle: string;
  montant_initial: number;
  montant_restant: number;
  taux_interet: number | null;
  duree_mois: number | null;
  date_debut: Date;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  montant_rembourse: number | null;
  statut: string | null;
  paiements: string | null;
}

export interface EmpruntFormData {
  libelle: string;
  montant_initial: number;
  taux_interet?: number;
  duree_mois?: number;
  date_debut: Date | string;
}

export interface EmpruntPaiement {
  date: string;
  montant: number;
  reference?: string;
}

// ==================== Mouvement Stock ====================

export interface MouvementStock {
  id: string;
  produit_id: string;
  type: string;
  quantite: number;
  date: Date;
  motif: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
  produit_nom: string | null;
  type_mouvement: string | null;
  date_mouvement: Date | null;
  origine: string | null;
  prix_unitaire: number | null;
  valeur_totale: number | null;
  stock_apres: number | null;
  notes: string | null;
  produit?: Produit;
}

export interface MouvementStockFormData {
  produit_id: string;
  type: 'entree' | 'sortie' | 'ajustement';
  quantite: number;
  date: Date | string;
  motif?: string;
  prix_unitaire?: number;
  notes?: string;
}

// ==================== Statuts ====================

export type FactureStatut = 'Brouillon' | 'Envoyée' | 'Payée' | 'Partiellement payée' | 'En retard' | 'Annulée';
export type DevisStatut = 'Brouillon' | 'Envoyé' | 'Accepté' | 'Refusé' | 'Expiré' | 'Converti';
export type AchatStatut = 'En attente' | 'Payé' | 'Partiellement payé' | 'Annulé';
export type EmpruntStatut = 'En cours' | 'Remboursé' | 'En retard';
export type MouvementType = 'entree' | 'sortie' | 'ajustement';

// ==================== Modes de paiement ====================

export type ModePaiement = 
  | 'Espèces' 
  | 'Carte bancaire' 
  | 'Virement' 
  | 'Chèque' 
  | 'Mobile Money' 
  | 'Autre';

