// Real API client implementation

const createCrudClient = (endpoint) => ({
    list: async () => {
        const res = await fetch(`/api/${endpoint}`);
        if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
        return res.json();
    },
    filter: async (query) => {
        const params = new URLSearchParams(query);
        const res = await fetch(`/api/${endpoint}?${params}`);
        if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
        return res.json();
    },
    create: async (data) => {
        const res = await fetch(`/api/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`Failed to create ${endpoint}`);
        return res.json();
    },
    update: async (id, data) => {
        const res = await fetch(`/api/${endpoint}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`Failed to update ${endpoint}`);
        return res.json();
    },
    delete: async (id) => {
        const res = await fetch(`/api/${endpoint}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error(`Failed to delete ${endpoint}`);
        return res.json();
    }
});

const apiClient = {
    entities: {
        Configuration: createCrudClient('configuration'),
        Client: createCrudClient('clients'),
        Produit: createCrudClient('produits'),
        Fournisseur: createCrudClient('fournisseurs'),
        Facture: createCrudClient('factures'),
        Devis: createCrudClient('devis'),
        Paiement: createCrudClient('paiements'),
        Depense: createCrudClient('depenses'),
        AchatFournisseur: createCrudClient('achats-fournisseur'),
        PaiementFournisseur: createCrudClient('paiements-fournisseur'),
        Emprunt: createCrudClient('emprunts'),
        MouvementStock: createCrudClient('mouvements-stock')
    },
    integrations: {
        Core: {}
    }
};

export default apiClient;
