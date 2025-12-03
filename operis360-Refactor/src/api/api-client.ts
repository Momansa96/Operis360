// Real API client implementation - TypeScript version

import { fetchWithCsrf } from '@/lib/fetch-with-csrf';
import type { CrudClient, ApiClient, ApiEntities, ApiIntegrations } from '@/types/api';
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
  ConfigurationForm,
  Emprunt,
  MouvementStock,
} from '@/types/models';

/**
 * Crée un client CRUD générique pour une entité
 * @param endpoint - Le endpoint de l'API (ex: 'clients', 'produits')
 * @returns Un objet avec les méthodes list, filter, create, update, delete
 */
function createCrudClient<T>(endpoint: string): CrudClient<T> {
  return {
    list: async (): Promise<T[]> => {
      const res = await fetchWithCsrf(`/api/${endpoint}`);
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || error.message || `Failed to fetch ${endpoint}`);
      }
      return res.json();
    },

    filter: async (query: Record<string, string>): Promise<T[]> => {
      const params = new URLSearchParams(query);
      const res = await fetchWithCsrf(`/api/${endpoint}?${params}`);
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || error.message || `Failed to fetch ${endpoint}`);
      }
      return res.json();
    },

    create: async (data: Partial<T>): Promise<T> => {
      const res = await fetchWithCsrf(`/api/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || error.message || `Failed to create ${endpoint}`);
      }
      return res.json();
    },

    update: async (id: string, data: Partial<T>): Promise<T> => {
      const res = await fetchWithCsrf(`/api/${endpoint}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || error.message || `Failed to update ${endpoint}`);
      }
      return res.json();
    },

    delete: async (id: string): Promise<{ message: string }> => {
      const res = await fetchWithCsrf(`/api/${endpoint}/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || error.message || `Failed to delete ${endpoint}`);
      }
      return res.json();
    },
  };
}

/**
 * Définition des entités avec leurs types spécifiques
 */
const entities: ApiEntities = {
  Configuration: createCrudClient<ConfigurationForm>('configuration'),
  Client: createCrudClient<Client>('clients'),
  Produit: createCrudClient<Produit>('produits'),
  Fournisseur: createCrudClient<Fournisseur>('fournisseurs'),
  Facture: createCrudClient<Facture>('factures'),
  Devis: createCrudClient<Devis>('devis'),
  Paiement: createCrudClient<Paiement>('paiements'),
  Depense: createCrudClient<Depense>('depenses'),
  AchatFournisseur: createCrudClient<AchatFournisseur>('achats-fournisseur'),
  PaiementFournisseur: createCrudClient<PaiementFournisseur>('paiements-fournisseur'),
  Emprunt: createCrudClient<Emprunt>('emprunts'),
  MouvementStock: createCrudClient<MouvementStock>('mouvements-stock'),
};

/**
 * Integrations (Core est étendu dans base44Client)
 */
const integrations: ApiIntegrations = {
  Core: {
    UploadFile: async () => {
      throw new Error('UploadFile not implemented in base client');
    },
  },
};

/**
 * Client API principal
 */
const apiClient: ApiClient = {
  entities,
  integrations,
};

export default apiClient;

// Export des types pour réutilisation
export type { CrudClient, ApiClient, ApiEntities };

