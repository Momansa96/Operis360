// Real API client - utilise Prisma + Next.js API Routes
import apiClient from './api-client';

// Extend the client with upload capability
const extendedClient = {
    ...apiClient,
    integrations: {
        ...apiClient.integrations,
        Core: {
            ...apiClient.integrations?.Core,
            UploadFile: async ({ file }) => {
                const formData = new FormData();
                formData.append('file', file);

                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error('Upload failed');
                }

                return response.json();
            }
        }
    }
};

export const base44 = extendedClient;
