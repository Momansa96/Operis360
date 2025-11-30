# Operis360 - Solution de Gestion d'Entreprise

Application ERP complète pour la gestion d'entreprise développée avec Next.js 16, Prisma et PostgreSQL.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- PostgreSQL
- Compte Supabase (pour stockage fichiers)
- Compte Resend (pour emails)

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
- **Stockage fichiers**: Supabase Storage
- **Emails**: Resend
- **PDF**: jsPDF + html2canvas
- **UI**: Radix UI, Shadcn/ui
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
- **Gestion Clients** : CRUD complet, recherche, historique
- **Gestion Produits** : Catalogue, stock, mouvements
- **Gestion Fournisseurs** : CRUD, achats
- **Facturation** : Création factures/devis, 5 templates PDF professionnels
- **Paiements** : Suivi paiements clients et fournisseurs
- **Dépenses** : Suivi et catégorisation
- **Emprunts** : Gestion emprunts avec échéancier
- **Stock** : Mouvements, alertes seuil
- **Configuration** : Paramètres entreprise, logo, TVA
- **Upload fichiers** : Supabase Storage intégré
- **Emails transactionnels** :
  - Email de bienvenue
  - Vérification email
  - Réinitialisation mot de passe
  - Notification activation compte
- **Authentification** : Inscription, connexion, gestion utilisateurs
- **Tableau de bord** : Statistiques et graphiques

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

Modèles principaux :
- `User` : Utilisateurs et authentification
- `Client` : Clients
- `Produit` : Produits et services
- `Fournisseur` : Fournisseurs
- `Facture` : Factures clients
- `Devis` : Devis
- `Paiement` : Paiements clients
- `Depense` : Dépenses
- `AchatFournisseur` : Achats fournisseurs
- `MouvementStock` : Mouvements de stock
- `Emprunt` : Emprunts
- `Configuration` : Configuration entreprise

## 🔐 Variables d'environnement

```bash
# Base de données
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Resend (Emails)
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=noreply@votredomaine.com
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

**Version actuelle** : 0.0.0
**Dernière mise à jour** : Novembre 2024