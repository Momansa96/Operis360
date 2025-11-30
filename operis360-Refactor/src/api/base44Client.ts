// Real API client - utilise Prisma + Next.js API Routes
// TypeScript version

import apiClient from './api-client';
import { fetchWithCsrf } from '@/lib/fetch-with-csrf';
import type { ApiClient, UploadResponse } from '@/types/api';

/**
 * Client étendu avec la capacité d'upload
 */
const extendedClient: ApiClient = {
  ...apiClient,
  integrations: {
    ...apiClient.integrations,
    Core: {
      ...apiClient.integrations?.Core,
      /**
       * Upload un fichier vers le serveur
       * @param params - Objet contenant le fichier à uploader
       * @returns Promise avec l'URL du fichier uploadé
       */
      UploadFile: async ({ file }: { file: File }): Promise<UploadResponse> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetchWithCsrf('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({}));
          throw new Error(error.message || 'Upload failed');
        }

        return response.json();
      },
    },
  },
};

/**
 * Export du client API principal
 * Utilisé dans toute l'application pour les opérations CRUD
 * 
 * @example
 * // Lister les clients
 * const clients = await base44.entities.Client.list();
 * 
 * // Créer un produit
 * const produit = await base44.entities.Produit.create({ nom: 'Nouveau produit' });
 * 
 * // Upload un fichier
 * const { file_url } = await base44.integrations.Core.UploadFile({ file });
 */
export const base44 = extendedClient;

// Export par défaut pour compatibilité
export default extendedClient;

// Export des types utiles
export type { ApiClient, UploadResponse };

