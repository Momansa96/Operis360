// Basic API client implementation
const apiClient = {
    entities: {
        // Placeholder for entities to prevent crashes
        Configuration: {
            list: async () => [],
            filter: async () => [],
            create: async () => ({}),
            update: async () => ({})
        },
        Client: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Produit: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Fournisseur: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Facture: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Devis: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Paiement: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Depense: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        AchatFournisseur: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        PaiementFournisseur: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        Emprunt: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) },
        MouvementStock: { list: async () => [], filter: async () => [], create: async () => ({}), update: async () => ({}), delete: async () => ({}) }
    },
    integrations: {
        Core: {}
    }
};

export default apiClient;
