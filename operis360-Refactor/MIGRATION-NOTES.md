# Migration React (Vite) → Next.js 15

## ✅ Ce qui a été fait

### 1. **Infrastructure Next.js**
- ✅ Installation de Next.js 15 avec App Router
- ✅ Configuration Tailwind adaptée pour Next.js
- ✅ Migration de `package.json` scripts vers Next.js
- ✅ Création de `next.config.js` avec support ESM
- ✅ Support Turbopack pour builds rapides

### 2. **Structure de l'application**
- ✅ Création du dossier `/app` avec App Router
- ✅ Génération automatique de 21 routes (`/app/[page-name]/page.tsx`)
- ✅ Migration du Layout principal vers Next.js (`Link`, `useRouter`, `usePathname`)
- ✅ Renommage `/src/pages` → `/src/views` pour éviter conflit avec App Router
- ✅ Configuration de `@/` alias pour imports

### 3. **Gestion de l'état et des données**
- ✅ **AuthContext mock** (`src/lib/AuthContext.tsx`)
  - Remplace Base44 auth
  - Utilise localStorage pour persistance
  - User mock par défaut: `demo@operis360.com`

- ✅ **Zustand store** (`src/lib/mock-store.ts`)
  - 13 entités: Client, Produit, Fournisseur, Facture, Devis, Paiement, Depense, AchatFournisseur, PaiementFournisseur, Configuration, Emprunt, MouvementStock
  - Persistance automatique dans localStorage
  - CRUD complet pour chaque entité

- ✅ **Mock Base44 SDK** (`src/api/mock-base44.ts`)
  - API identique à Base44 SDK
  - Remplace tous les appels `base44.entities.*`
  - Simule les délais réseau (100ms)
  - Support des `filter()`, `list()`, `create()`, `update()`, `delete()`

### 4. **Backup**
- ✅ Backup complet créé: `operis360-Refactor-backup-20251120-140128/`

## 📦 Structure actuelle

```
operis360-Refactor/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── providers.tsx            # Query + Auth providers
│   ├── page.tsx                 # Home (Dashboard)
│   ├── clients/page.tsx
│   ├── produits/page.tsx
│   └── ... (21 routes au total)
│
├── src/
│   ├── views/                   # Composants pages (ex-pages/)
│   ├── components/              # UI components
│   ├── lib/
│   │   ├── AuthContext.tsx     # Mock auth
│   │   ├── mock-store.ts       # Zustand store
│   │   └── query-client.js     # React Query
│   ├── api/
│   │   ├── mock-base44.ts      # Mock SDK
│   │   └── base44Client.js     # Re-export mock
│   ├── hooks/
│   │   └── useMockData.ts      # Custom hooks
│   └── utils/
│
├── next.config.js               # Config Next.js
├── tailwind.config.js           # Tailwind
└── package.json
```

## 🚀 Comment lancer

```bash
# Installation (si besoin)
npm install --legacy-peer-deps

# Développement
npm run dev

# Ouvrir http://localhost:3000
```

## 📝 Données mock

Toutes les données sont stockées dans **localStorage** avec la clé `operis360-storage`.

### User mock par défaut
```js
{
  id: '1',
  email: 'demo@operis360.com',
  full_name: 'Demo User',
  role: 'admin',
  account_status: 'active'
}
```

Pour réinitialiser les données:
```js
localStorage.clear()
```

## 🔄 API Mock

L'API `base44.entities.*` est entièrement simulée:

```js
// Exemple d'utilisation (fonctionne exactement comme avant)
const clients = await base44.entities.Client.filter(
  { created_by: user.email },
  '-created_date'
);

await base44.entities.Client.create({
  nom: 'Nouveau client',
  email: 'client@example.com',
  created_by: user.email
});
```

## ⚠️ Ce qui reste à faire (Backend réel)

### Quand vous serez prêt à implémenter le vrai backend:

1. **Setup PostgreSQL + Prisma**
   ```bash
   npm install prisma @prisma/client
   npx prisma init
   ```

2. **Créer le schéma Prisma** (13 modèles)
   - Voir `src/lib/mock-store.ts` pour les types

3. **Setup Clerk Auth**
   ```bash
   npm install @clerk/nextjs
   ```

4. **Créer les API Routes**
   - `/app/api/clients/route.ts`
   - `/app/api/produits/route.ts`
   - etc.

5. **Remplacer mock-base44**
   - Créer `src/api/real-api.ts`
   - Remplacer les imports dans `base44Client.js`

## 📊 Routes disponibles

| Route | Page |
|-------|------|
| `/` | Dashboard |
| `/tableau-bord-general` | Vue d'ensemble |
| `/achats-depenses` | Achats & Dépenses |
| `/fournisseurs` | Fournisseurs |
| `/ventes-dashboard` | Dashboard Ventes |
| `/clients` | Clients |
| `/produits` | Produits |
| `/documents` | Devis & Factures |
| `/paiements` | Paiements clients |
| `/stock` | Gestion stock |
| `/tresorerie` | Trésorerie |
| `/emprunts` | Emprunts |
| `/configuration` | Configuration |
| `/gestion-utilisateurs` | Utilisateurs (Admin) |
| `/pricing` | Plans tarifaires |
| `/checkout` | Paiement |
| `/payment-success` | Succès paiement |
| `/abonnement` | Abonnement |
| `/pending-activation` | Activation en attente |
| `/import` | Import données |
| `/home-page` | Page d'accueil publique |

## 🎯 Prochaines étapes recommandées

1. **Tester l'application**
   - Vérifier toutes les routes
   - Tester les CRUD sur les entités
   - Valider l'UI/UX

2. **Corriger les erreurs TypeScript**
   ```bash
   npm run typecheck
   ```

3. **Ajouter des données de démo** (optionnel)
   - Créer un script `scripts/seed-mock-data.ts`
   - Pré-remplir le store avec des données réalistes

4. **Planifier la migration backend**
   - Choisir: Supabase, Railway, ou VPS
   - Setup PostgreSQL
   - Migrer progressivement (entité par entité)

---

## 📞 Support

- Next.js Docs: https://nextjs.org/docs
- Zustand Docs: https://zustand.docs.pmnd.rs/
- React Query Docs: https://tanstack.com/query/latest

**Note**: Toutes les dépendances Base44 sont toujours présentes mais non utilisées. Elles seront supprimées dans la prochaine étape.
