/**
 * Client API pour remplacer mock-base44
 * Utilise les vraies API routes Next.js avec Prisma
 */

// Utilitaire pour les appels API
async function apiCall(endpoint: string, options?: RequestInit) {
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Interface compatible avec mock-base44
export interface EntityAPI<T> {
  filter(where: any, orderBy?: string): Promise<T[]>;
  list(): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<T | null>;
}

// Fonction générique pour créer un client d'entité
function createEntityClient<T>(entityName: string): EntityAPI<T> {
  const baseUrl = `/api/${entityName}`;

  return {
    async filter(where: any, orderBy?: string): Promise<T[]> {
      const params = new URLSearchParams();

      // Ajouter created_by si présent
      if (where.created_by) {
        params.append('created_by', where.created_by);
      }

      // Ajouter search si présent
      if (where.search) {
        params.append('search', where.search);
      }

      const url = params.toString() ? `${baseUrl}?${params}` : baseUrl;
      const data = await apiCall(url);

      // Simuler le tri si orderBy est fourni
      if (orderBy) {
        const isDesc = orderBy.startsWith('-');
        const field = isDesc ? orderBy.substring(1) : orderBy;
        data.sort((a: any, b: any) => {
          const aVal = a[field];
          const bVal = b[field];
          const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
          return isDesc ? -comparison : comparison;
        });
      }

      return data;
    },

    async list(): Promise<T[]> {
      return apiCall(baseUrl);
    },

    async create(data: Partial<T>): Promise<T> {
      return apiCall(baseUrl, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    async update(id: string, data: Partial<T>): Promise<T> {
      return apiCall(`${baseUrl}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    async delete(id: string): Promise<void> {
      await apiCall(`${baseUrl}/${id}`, {
        method: 'DELETE',
      });
    },

    async findById(id: string): Promise<T | null> {
      try {
        return await apiCall(`${baseUrl}/${id}`);
      } catch (error) {
        return null;
      }
    },
  };
}

// Export des clients pour chaque entité (compatible avec mock-base44)
export const entities = {
  Client: createEntityClient('clients'),
  Produit: createEntityClient('produits'),
  Fournisseur: createEntityClient('fournisseurs'),
  Facture: createEntityClient('factures'),
  Devis: createEntityClient('devis'),
  Paiement: createEntityClient('paiements'),
  Depense: createEntityClient('depenses'),
  AchatFournisseur: createEntityClient('achats-fournisseur'),
  PaiementFournisseur: createEntityClient('paiements-fournisseur'),
  Configuration: createEntityClient('configuration'),
  Emprunt: createEntityClient('emprunts'),
  MouvementStock: createEntityClient('mouvements-stock'),
};

// Export par défaut compatible avec la syntaxe base44
export default {
  entities,
};