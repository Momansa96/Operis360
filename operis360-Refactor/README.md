# Operis360 - Solution de Gestion d'Entreprise

Application ERP complète pour la gestion d'entreprise développée avec Next.js 16, Prisma et PostgreSQL.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- PostgreSQL
- Compte Supabase (pour stockage fichiers)
- Compte Resend (pour emails)
- Compte Upstash Redis (pour rate limiting)
- (Optionnel) WhatsApp Business API (pour notifications)

### Installation

```bash
# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos clés

# Générer le client Prisma et synchroniser la DB
npx prisma generate
npx prisma db push

# Lancer en développement
npm run dev
```

## 📋 Commandes disponibles

```bash
npm run dev          # Serveur de développement (port 3000)
npm run build        # Build production (avec Prisma generate)
npm run start        # Serveur production (port 4000)
npm run lint         # ESLint
npm run lint:fix     # Fix automatique ESLint
npm run typecheck    # Vérification TypeScript
```

## 🏗️ Architecture

### Stack technique
- **Frontend**: Next.js 16 (App Router), React 19, TailwindCSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Base de données**: PostgreSQL (Supabase)
- **Authentification**: NextAuth v5
- **Sécurité**: CSRF Protection, Rate Limiting (Upstash Redis)
- **Stockage fichiers**: Supabase Storage
- **Emails**: Resend
- **Notifications**: WhatsApp Business API
- **PDF**: jsPDF + html2canvas
- **UI**: Radix UI, Shadcn/ui, Lucide Icons
- **État**: Zustand, TanStack Query

### Structure du projet
```
├── app/                    # Pages et API routes (Next.js App Router)
│   ├── api/               # Routes API
│   ├── (auth)/           # Pages authentification
│   └── (dashboard)/      # Pages application
├── prisma/                # Schéma et migrations Prisma
├── src/
│   ├── api/              # Client API (base44Client)
│   ├── components/       # Composants React
│   ├── hooks/            # Custom hooks
│   ├── lib/              # Utilitaires (auth, email, prisma)
│   ├── types/            # Types TypeScript
│   ├── utils/            # Fonctions utilitaires
│   └── views/            # Vues principales
```

## 📦 Fonctionnalités

### ✅ Implémentées

#### 🔐 Sécurité
- **Protection CSRF** : Tokens CSRF sur toutes les routes sensibles
- **Rate Limiting** :
  - Limitation par IP sur routes d'authentification
  - Page d'erreur avec compteur temps réel
  - Protection contre attaques brute force
  - Configuration : 5 req/min (login), 3 req/10min (signup), 3 req/5min (forgot password)

#### 👥 Gestion Clients & Fournisseurs
- **Gestion Clients** : CRUD complet, recherche, historique
- **Gestion Fournisseurs** : CRUD, achats, comparaison prix
- **Comparaison Prix Fournisseurs** : Tableau comparatif avec meilleur prix, délais de livraison

#### 📦 Gestion Produits & Stock
- **Catalogue Produits** : CRUD, catégories, codes-barres, SKU
- **Variantes Produits** : Gestion attributs (taille, couleur, etc.)
- **Gestion Stock Avancée** :
  - Multi-entrepôts
  - Transferts de stock inter-entrepôts
  - Mouvements détaillés (entrée/sortie/ajustement)
  - Alertes seuils de stock
  - Emplacements physiques (ex: A-12-3)

#### 💰 Facturation & Paiements
- **Facturation** : Création factures/devis, 5 templates PDF professionnels
- **Paiements** : Suivi paiements clients et fournisseurs
- **Dépenses** : Suivi et catégorisation

#### 🏦 Trésorerie
- **Comptes Bancaires** : Multi-comptes, soldes, devise
- **Transactions Bancaires** : Import relevés, rapprochement
- **Alertes Échéances** : Notifications factures/emprunts à échéance
- **Emprunts** : Gestion emprunts avec échéancier

#### 📊 Import/Export
- **Export Données** : CSV, Excel, PDF
- **Import Données** : CSV avec validation et prévisualisation

#### 💬 Intégrations
- **WhatsApp Business** :
  - Envoi notifications factures/devis
  - Mode test avec template hello_world
  - Liens directs vers documents

#### 🔧 Configuration & Administration
- **Configuration Entreprise** : Paramètres, logo, TVA, mentions légales
- **Upload Fichiers** : Supabase Storage intégré
- **Gestion Utilisateurs** : Inscription, activation, rôles

#### 📧 Emails Transactionnels
- Email de bienvenue
- Vérification email
- Réinitialisation mot de passe
- Notification activation compte

#### 📈 Tableaux de Bord
- **Dashboard Général** : KPIs, graphiques, activité récente
- **Dashboard Ventes** : Statistiques ventes, top produits
- **Dashboard Achats** : Suivi dépenses et fournisseurs

### 🟡 En cours
- Migration TypeScript (54% complété - 67 fichiers TS, 152 fichiers JS)
- Tests E2E
- Multi-tenancy (organizations)

### 🔴 À faire
- Module Production
- Module Analyse avancée
- Module Affiliation
- Génération PDF côté serveur

## 🗄️ Schéma de base de données

### Modèles Core
- `User` : Utilisateurs et authentification
- `Configuration` : Configuration entreprise

### Gestion Clients & Ventes
- `Client` : Clients
- `Facture` : Factures clients
- `Devis` : Devis
- `Paiement` : Paiements clients

### Gestion Produits & Stock
- `Produit` : Produits et services
- `VarianteProduit` : Variantes produits (taille, couleur, etc.)
- `MouvementStock` : Mouvements de stock
- `Entrepot` : Entrepôts
- `StockEntrepot` : Stock par entrepôt
- `TransfertStock` : Transferts inter-entrepôts

### Gestion Fournisseurs & Achats
- `Fournisseur` : Fournisseurs
- `AchatFournisseur` : Achats fournisseurs
- `PaiementFournisseur` : Paiements fournisseurs
- `PrixFournisseur` : Prix et conditions fournisseurs

### Gestion Financière
- `Depense` : Dépenses
- `Emprunt` : Emprunts
- `CompteBancaire` : Comptes bancaires
- `TransactionBancaire` : Transactions bancaires
- `ReleveBancaire` : Relevés bancaires
- `AlerteEcheance` : Alertes échéances

## 🔐 Variables d'environnement

```bash
# Base de données (PostgreSQL)
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...

# NextAuth
AUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000

# Supabase (Stockage)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Resend (Emails)
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=onboarding@resend.dev

# Upstash Redis (Rate Limiting) - OBLIGATOIRE
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here

# WhatsApp Business API (Optionnel)
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-access-token
WHATSAPP_TEST_MODE=true  # true = mode test avec template hello_world
```

## 🎨 Templates PDF

5 templates professionnels disponibles pour factures/devis :
1. **Classique Professionnel** : Style corporate traditionnel
2. **Moderne Minimaliste** : Design épuré
3. **Élégant Premium** : Touches dorées haut de gamme
4. **Créatif Coloré** : Design dynamique
5. **Simple Compact** : Condensé, maximum d'infos

## 📧 Système d'emails

Emails automatiques avec templates HTML professionnels :
- Bienvenue à l'inscription
- Vérification d'email
- Réinitialisation mot de passe
- Confirmation changement mot de passe
- Activation de compte

## 🔄 Workflow Git

```bash
# Branches principales
master    # Production stable
develop   # Développement principal
feature/* # Fonctionnalités en cours

# Workflow
git checkout develop
git checkout -b feature/ma-fonctionnalite
# ... développement ...
git checkout develop
git merge feature/ma-fonctionnalite
```

## 🚀 Déploiement

Le projet est configuré pour Vercel/Netlify :

```bash
# Build de production
npm run build

# Variables d'environnement à configurer sur la plateforme
# (voir section Variables d'environnement)
```

## 📝 Notes de migration TypeScript

Migration en cours : 54% complété
- 67 fichiers TypeScript (.ts/.tsx)
- 152 fichiers JavaScript (.js/.jsx)
- Types définis dans `src/types/`
- 49 composants UI migrés

## 👥 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push sur la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Propriétaire - Tous droits réservés

## 🆘 Support

Pour toute question ou problème, contactez l'équipe de développement.

---

**Version actuelle** : 1.0.0
**Dernière mise à jour** : Décembre 2024

## 🎯 Pages spéciales de sécurité

### Page Rate Limit Exceeded (`/rate-limit-exceeded`)
Page d'erreur personnalisée affichée quand un utilisateur dépasse les limites de requêtes :
- **Compteur en temps réel** : Décompte des secondes restantes
- **Barre de progression** : Visualisation du temps écoulé
- **Bouton réessayer** : Activé automatiquement à la fin du délai
- **Design moderne** : Gradients orange/rouge, icônes Lucide
- **Responsive** : Adapté mobile et desktop

### Pages d'authentification sécurisées
Toutes les pages d'authentification sont protégées :
- `/login` : 5 tentatives/minute
- `/signup` : 3 tentatives/10 minutes
- `/forgot-password` : 3 tentatives/5 minutes