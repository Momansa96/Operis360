// Types pour l'API et les réponses

import type {
  Client,
  Produit,
  Fournisseur,
  Facture,
  Devis,
  Paiement,
  Depense,
  AchatFournisseur,
  PaiementFournisseur,
  Configuration,
  ConfigurationForm,
  Emprunt,
  MouvementStock,
} from './models';

// ==================== Réponses API ====================

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  details?: string;
}

export interface ApiError {
  error: string;
  details?: string;
  status?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// ==================== CRUD Client Interface ====================

export interface CrudClient<T, TCreate = Partial<T>, TUpdate = Partial<T>> {
  list: () => Promise<T[]>;
  filter: (query: Record<string, string>) => Promise<T[]>;
  create: (data: TCreate) => Promise<T>;
  update: (id: string, data: TUpdate) => Promise<T>;
  delete: (id: string) => Promise<{ message: string }>;
}

// ==================== Entity Clients ====================

export type ClientEntity = CrudClient<Client>;
export type ProduitEntity = CrudClient<Produit>;
export type FournisseurEntity = CrudClient<Fournisseur>;
export type FactureEntity = CrudClient<Facture>;
export type DevisEntity = CrudClient<Devis>;
export type PaiementEntity = CrudClient<Paiement>;
export type DepenseEntity = CrudClient<Depense>;
export type AchatFournisseurEntity = CrudClient<AchatFournisseur>;
export type PaiementFournisseurEntity = CrudClient<PaiementFournisseur>;
export type ConfigurationEntity = CrudClient<ConfigurationForm>;
export type EmpruntEntity = CrudClient<Emprunt>;
export type MouvementStockEntity = CrudClient<MouvementStock>;

// ==================== API Client Structure ====================

export interface ApiEntities {
  Configuration: ConfigurationEntity;
  Client: ClientEntity;
  Produit: ProduitEntity;
  Fournisseur: FournisseurEntity;
  Facture: FactureEntity;
  Devis: DevisEntity;
  Paiement: PaiementEntity;
  Depense: DepenseEntity;
  AchatFournisseur: AchatFournisseurEntity;
  PaiementFournisseur: PaiementFournisseurEntity;
  Emprunt: EmpruntEntity;
  MouvementStock: MouvementStockEntity;
}

export interface UploadResponse {
  file_url: string;
  filename?: string;
}

export interface CoreIntegrations {
  UploadFile: (params: { file: File }) => Promise<UploadResponse>;
}

export interface ApiIntegrations {
  Core: CoreIntegrations;
}

export interface ApiClient {
  entities: ApiEntities;
  integrations: ApiIntegrations;
}

// ==================== Query Parameters ====================

export interface FilterParams {
  created_by?: string;
  statut?: string;
  client_id?: string;
  fournisseur_id?: string;
  produit_id?: string;
  facture_id?: string;
  achat_id?: string;
  date_debut?: string;
  date_fin?: string;
  categorie?: string;
  actif?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends FilterParams, PaginationParams {
  q?: string;
}

// ==================== Mutations ====================

export interface MutationResult<T> {
  data?: T;
  error?: Error;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
}

export interface UseMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData) => void;
  onError?: (error: Error) => void;
  onSettled?: () => void;
}

// ==================== Upload ====================

export interface UploadOptions {
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  onProgress?: (progress: number) => void;
}

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

