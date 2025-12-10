# 🔐 Configuration Google OAuth - Operis360

**Date** : 1er décembre 2024  
**Branche** : `fix/security-api-filters`

---

## 📋 RÉSUMÉ

Guide complet pour configurer l'authentification Google OAuth dans Operis360.

---

## 🎯 PRÉREQUIS

- Compte Google
- Accès à la [Google Cloud Console](https://console.cloud.google.com/)
- NextAuth v5 installé ✅

---

## 📝 ÉTAPES DE CONFIGURATION

### 1. Créer un projet Google Cloud

1. Aller sur [Google Cloud Console](https://console.cloud.google.com/)
2. Cliquer sur **"Sélectionner un projet"** en haut
3. Cliquer sur **"Nouveau projet"**
4. Nom du projet : `Operis360` (ou autre)
5. Cliquer sur **"Créer"**

---

### 2. Activer l'API Google+

1. Dans le menu latéral, aller sur **"API et services"** > **"Bibliothèque"**
2. Rechercher **"Google+ API"**
3. Cliquer sur **"Activer"**

---

### 3. Configurer l'écran de consentement OAuth

1. Dans le menu latéral, aller sur **"API et services"** > **"Écran de consentement OAuth"**
2. Sélectionner le type d'utilisateur :
   - **Externe** : Pour permettre à tout utilisateur Google de se connecter
   - **Interne** : Si vous avez un Google Workspace (uniquement pour votre organisation)
3. Cliquer sur **"Créer"**

#### Configuration de l'écran de consentement

**Informations sur l'application** :
- Nom de l'application : `Operis360`
- E-mail d'assistance utilisateur : Votre email
- Logo de l'application : (optionnel)

**Domaine de l'application** :
- Domaine de la page d'accueil de l'application : `https://operis360.com` (ou votre domaine)
- Lien de la politique de confidentialité : `https://operis360.com/privacy` (créer cette page)
- Lien des conditions d'utilisation : `https://operis360.com/terms` (créer cette page)

**Coordonnées du développeur** :
- Adresses e-mail : Votre email

4. Cliquer sur **"Enregistrer et continuer"**

**Champs d'application (Scopes)** :
- Ajouter les scopes suivants :
  - `.../auth/userinfo.email`
  - `.../auth/userinfo.profile`
  - `openid`

5. Cliquer sur **"Enregistrer et continuer"**

**Utilisateurs test** (en mode développement) :
- Ajouter votre email Google pour tester
- Ajouter d'autres emails si nécessaire

6. Cliquer sur **"Enregistrer et continuer"**
7. Cliquer sur **"Retour au tableau de bord"**

---

### 4. Créer les identifiants OAuth 2.0

1. Dans le menu latéral, aller sur **"API et services"** > **"Identifiants"**
2. Cliquer sur **"+ Créer des identifiants"**
3. Sélectionner **"ID client OAuth"**

#### Configuration de l'ID client

**Type d'application** :
- Sélectionner **"Application Web"**

**Nom** :
- `Operis360 Web Client`

**Origines JavaScript autorisées** :
Ajouter les URLs suivantes :
- `http://localhost:3000` (développement local)
- `https://operis360.com` (production - remplacer par votre domaine)
- `https://www.operis360.com` (production avec www)

**URI de redirection autorisés** :
Ajouter les URLs suivantes :
- `http://localhost:3000/api/auth/callback/google` (développement)
- `https://operis360.com/api/auth/callback/google` (production)
- `https://www.operis360.com/api/auth/callback/google` (production avec www)

4. Cliquer sur **"Créer"**

#### Récupérer les identifiants

Une popup s'affiche avec :
- **ID client** : Copier cette valeur
- **Code secret du client** : Copier cette valeur

⚠️ **IMPORTANT** : Conserver ces valeurs en sécurité !

---

## 🔧 CONFIGURATION DANS OPERIS360

### 1. Ajouter les variables d'environnement

Créer/Modifier le fichier `.env.local` à la racine du projet :

```bash
# Configuration NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=votre-secret-nextauth-genere

# Google OAuth
GOOGLE_CLIENT_ID=votre-client-id-ici.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=votre-client-secret-ici
```

#### Générer NEXTAUTH_SECRET

Exécuter cette commande pour générer un secret aléatoire :

```bash
openssl rand -base64 32
```

Ou utiliser ce site : https://generate-secret.vercel.app/32

---

### 2. Configuration pour la production

Dans votre plateforme de déploiement (Vercel, Railway, etc.), ajouter les mêmes variables d'environnement :

```bash
NEXTAUTH_URL=https://operis360.com
NEXTAUTH_SECRET=votre-secret-production
GOOGLE_CLIENT_ID=votre-client-id
GOOGLE_CLIENT_SECRET=votre-client-secret
```

---

## 🧪 TESTER L'AUTHENTIFICATION GOOGLE

### 1. Démarrer le serveur de développement

```bash
npm run dev
```

### 2. Aller sur la page de connexion

```
http://localhost:3000/login
```

### 3. Cliquer sur "Continuer avec Google"

- Sélectionner votre compte Google
- Accepter les permissions demandées
- Vous devriez être redirigé vers `/tableau-bord-general`

### 4. Vérifier dans la base de données

```sql
SELECT * FROM "User" WHERE email = 'votre-email@gmail.com';
```

Le nouvel utilisateur doit avoir :
- `email` : Votre email Google
- `name` : Votre nom Google
- `image` : URL de votre photo Google
- `emailVerified` : Date actuelle
- `subscriptionStatus` : `pending`
- `role` : `user`

---

## 🔒 SÉCURITÉ

### Variables d'environnement

❌ **NE JAMAIS** committer les fichiers suivants :
- `.env.local`
- `.env`
- `.env.production`

✅ **Toujours** utiliser `.env.example` (sans valeurs sensibles)

### Protection des credentials

- Ne jamais partager `GOOGLE_CLIENT_SECRET`
- Renouveler le secret si exposé
- Utiliser des secrets différents pour dev/prod

---

## 🐛 PROBLÈMES COURANTS

### 1. Erreur "redirect_uri_mismatch"

**Cause** : L'URI de redirection n'est pas autorisée

**Solution** :
1. Vérifier que l'URL de callback est bien ajoutée dans Google Cloud Console
2. Format exact : `http://localhost:3000/api/auth/callback/google`
3. Pas d'espace, pas de slash final

### 2. Erreur "access_denied"

**Cause** : L'utilisateur n'est pas dans les utilisateurs test

**Solution** :
1. Ajouter l'email dans "Utilisateurs test" (Google Cloud Console)
2. Ou publier l'application (passer en production)

### 3. Erreur "invalid_client"

**Cause** : `GOOGLE_CLIENT_ID` ou `GOOGLE_CLIENT_SECRET` incorrect

**Solution** :
1. Vérifier les variables d'environnement
2. Vérifier qu'il n'y a pas d'espaces ou de retours à la ligne
3. Régénérer les credentials si nécessaire

### 4. L'utilisateur se connecte mais n'est pas créé

**Cause** : Problème dans le callback `signIn`

**Solution** :
1. Vérifier les logs dans la console serveur
2. Vérifier que Prisma est bien configuré
3. Vérifier que la DB est accessible

---

## 📊 WORKFLOW D'AUTHENTIFICATION

```
┌─────────────────────────────────────────────────────────────┐
│                    Utilisateur                               │
└────────────────────┬────────────────────────────────────────┘
                     │ Clique "Continuer avec Google"
                     ↓
┌─────────────────────────────────────────────────────────────┐
│              NextAuth (auth.ts)                              │
│  - Redirige vers Google OAuth                               │
└────────────────────┬────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────┐
│              Google OAuth                                    │
│  - Affiche l'écran de consentement                          │
│  - Utilisateur accepte                                      │
│  - Génère authorization code                                │
└────────────────────┬────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────┐
│         Callback NextAuth                                    │
│  - /api/auth/callback/google                                │
│  - Échange code contre access token                         │
│  - Récupère profile utilisateur                             │
└────────────────────┬────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────┐
│         Callback signIn (auth.ts)                            │
│  - Vérifie si user existe                                   │
│  - Crée user si nouveau (status: pending)                   │
│  - Retourne true                                            │
└────────────────────┬────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────┐
│         Callback jwt (auth.ts)                               │
│  - Ajoute role, subscription, etc. au token                 │
└────────────────────┬────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────┐
│         Callback session (auth.ts)                           │
│  - Expose les données dans la session                       │
└────────────────────┬────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────┐
│         Redirection                                          │
│  - /tableau-bord-general (si active)                        │
│  - /pricing (si pending)                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 COMPORTEMENT ACTUEL

### Nouvel utilisateur via Google

1. ✅ Utilisateur créé automatiquement
2. ✅ Status : `pending` (pas d'abonnement)
3. ✅ `emailVerified` : Date actuelle
4. ✅ Redirection vers `/pricing` (middleware)
5. ⏳ Doit activer un abonnement pour accéder à l'app

### Utilisateur existant via Google

1. ✅ Connexion directe (pas de création)
2. ✅ Utilise les données existantes (role, subscription, etc.)
3. ✅ Redirection selon le statut d'abonnement

---

## 📝 NOTES IMPORTANTES

### Différences Google OAuth vs Credentials

| Aspect | Credentials | Google OAuth |
|--------|-------------|--------------|
| **Mot de passe** | Requis | Non requis |
| **Création compte** | Manuel (/signup) | Automatique |
| **Email vérifié** | Nécessite vérification | Automatique ✅ |
| **Photo profil** | Non | Oui (depuis Google) |
| **Sécurité** | Dépend du mot de passe | Géré par Google |

### Champs Prisma utilisés

Le modèle `User` contient :
- `email` : Email Google
- `name` : Nom Google
- `image` : Photo Google
- `emailVerified` : Date de vérification
- `password` : `null` (pas de mot de passe pour OAuth)

---

## 🚀 PROCHAINES ÉTAPES (Optionnelles)

### 1. Ajouter d'autres providers

- GitHub OAuth
- Microsoft OAuth
- Facebook OAuth

### 2. Personnaliser l'écran de consentement

- Ajouter un logo
- Personnaliser les messages
- Ajouter des infos de confidentialité

### 3. Gérer la liaison de comptes

Permettre à un utilisateur de :
- Se connecter via email/password ET Google
- Lier plusieurs méthodes d'authentification

---

## 📚 RESSOURCES

- [NextAuth v5 Documentation](https://authjs.dev/)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Prisma Adapter](https://authjs.dev/getting-started/adapters/prisma)

---

<div align="center">

**🔐 Google OAuth configuré avec succès !**

[README](../README.md) • [Architecture](./ARCHITECTURE-DONNEES.md) • [Security Fix](./SECURITY-FIX-API-FILTERS.md)

</div>
