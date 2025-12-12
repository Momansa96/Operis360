# 🔑 GUIDE COMPLET : Obtenir les Credentials Google OAuth

**Date** : 1er décembre 2024  
**Projet** : Operis360  
**Durée estimée** : 15-20 minutes

---

## 📋 TABLE DES MATIÈRES

1. [Prérequis](#prérequis)
2. [Étape 1 : Accéder à Google Cloud Console](#étape-1--accéder-à-google-cloud-console)
3. [Étape 2 : Créer un Nouveau Projet](#étape-2--créer-un-nouveau-projet)
4. [Étape 3 : Activer l'API Google](#étape-3--activer-lapi-google)
5. [Étape 4 : Configurer l'Écran de Consentement OAuth](#étape-4--configurer-lécran-de-consentement-oauth)
6. [Étape 5 : Créer les Identifiants OAuth](#étape-5--créer-les-identifiants-oauth)
7. [Étape 6 : Configurer l'Application](#étape-6--configurer-lapplication)
8. [Étape 7 : Tester l'Authentification](#étape-7--tester-lauthentification)
9. [Problèmes Courants](#problèmes-courants)
10. [Configuration Production](#configuration-production)

---

## 🎯 PRÉREQUIS

Avant de commencer, assure-toi d'avoir :

- ✅ Un compte Google actif
- ✅ Accès à Internet
- ✅ 15-20 minutes de temps disponible
- ✅ Le projet Operis360 installé localement

---

## 📝 ÉTAPE 1 : Accéder à Google Cloud Console

### A. Ouvrir Google Cloud Console

1. Ouvrir le navigateur (Chrome, Firefox, Edge, etc.)

2. Aller sur l'URL :
   ```
   https://console.cloud.google.com/
   ```

3. **Se connecter** avec ton compte Google
   - Utiliser ton email professionnel ou personnel
   - Accepter les conditions d'utilisation si demandé

4. Tu arrives sur le **Dashboard Google Cloud**

---

## 📦 ÉTAPE 2 : Créer un Nouveau Projet

### A. Accéder au sélecteur de projet

1. En haut de la page, à gauche du logo Google Cloud, repérer :
   ```
   [Google Cloud ▼] [Sélectionner un projet ▼]
   ```

2. Cliquer sur **"Sélectionner un projet"**

3. Une popup s'ouvre avec la liste de tes projets existants

### B. Créer le nouveau projet

1. En haut à droite de la popup, cliquer sur **"NOUVEAU PROJET"**

2. Remplir le formulaire :

   | Champ | Valeur | Obligatoire |
   |-------|--------|-------------|
   | **Nom du projet** | `Operis360` (ou `Operis360-Auth`) | ✅ Oui |
   | **Organisation** | Laisser par défaut (Aucune organisation) | ⚪ Non |
   | **Emplacement** | Laisser par défaut | ⚪ Non |

3. Cliquer sur le bouton **"CRÉER"**

4. **Attendre quelques secondes**
   - Une barre de progression apparaît en haut
   - Une notification apparaît quand c'est prêt

5. Cliquer sur **"SÉLECTIONNER LE PROJET"** dans la notification
   - Ou cliquer à nouveau sur le sélecteur de projet et choisir "Operis360"

6. **Vérifier** : En haut de la page, tu dois voir "Operis360" comme projet actif

---

## 🔌 ÉTAPE 3 : Activer l'API Google

### A. Accéder à la bibliothèque d'API

**Méthode 1** : Via le menu

1. Cliquer sur le menu hamburger (☰) en haut à gauche

2. Naviguer vers :
   ```
   APIs et services > Bibliothèque
   ```

**Méthode 2** : Via l'URL directe

Aller directement sur :
```
https://console.cloud.google.com/apis/library
```

### B. Rechercher et activer Google+ API

1. Dans la **barre de recherche** en haut, taper :
   ```
   Google+ API
   ```

2. Dans les résultats, cliquer sur **"Google+ API"**

3. Sur la page de l'API, cliquer sur le bouton bleu **"ACTIVER"**

4. **Attendre l'activation** (5-10 secondes)

5. Tu es redirigé vers la page de gestion de l'API

> **Note** : L'API Google+ API est nécessaire pour récupérer les informations de profil utilisateur (nom, email, photo).

---

## 🎨 ÉTAPE 4 : Configurer l'Écran de Consentement OAuth

### A. Accéder à l'écran de consentement

**Méthode 1** : Via le menu

1. Menu hamburger (☰) > **"APIs et services"** > **"Écran de consentement OAuth"**

**Méthode 2** : Via l'URL directe

```
https://console.cloud.google.com/apis/credentials/consent
```

### B. Choisir le type d'utilisateur

Tu vas voir 2 cartes :

#### 🌍 Option 1 : Externe (RECOMMANDÉ)

✅ **Avantages** :
- Tous les utilisateurs Google peuvent se connecter
- Parfait pour une application publique
- Pas besoin de Google Workspace

⚠️ **Limitation** :
- Vérification Google nécessaire si > 100 utilisateurs
- En mode "Test", limité aux utilisateurs test

#### 🏢 Option 2 : Interne

❌ **Limitations** :
- Nécessite Google Workspace
- Uniquement pour ton organisation
- Pas disponible pour comptes Gmail personnels

**➡️ Sélectionner "Externe"** puis cliquer sur **"CRÉER"**

---

### C. Page 1/4 : Informations sur l'application

#### Informations sur l'application

| Champ | Valeur à saisir | Obligatoire |
|-------|----------------|-------------|
| **Nom de l'application** | `Operis360` | ✅ Oui |
| **E-mail d'assistance utilisateur** | Ton email (sélectionner dans la liste) | ✅ Oui |
| **Logo de l'application** | Laisser vide (optionnel) | ⚪ Non |

#### Domaine de l'application

| Champ | Valeur à saisir | Obligatoire |
|-------|----------------|-------------|
| **Domaine de la page d'accueil** | `http://localhost:3000` | ⚪ Non |
| **Lien de la politique de confidentialité** | `http://localhost:3000/privacy` | ⚪ Non |
| **Lien des conditions d'utilisation** | `http://localhost:3000/terms` | ⚪ Non |

> **Note** : Pour le développement, tu peux utiliser localhost. En production, tu devras mettre tes vrais URLs.

#### Domaines autorisés

1. Cliquer sur **"+ AJOUTER UN DOMAINE"**

2. Ajouter :
   ```
   localhost
   ```
   (sans http:// ni https://)

#### Coordonnées du développeur

| Champ | Valeur |
|-------|--------|
| **Adresses e-mail** | Ton email |

**➡️ Cliquer sur "ENREGISTRER ET CONTINUER"**

---

### D. Page 2/4 : Champs d'application (Scopes)

1. Cliquer sur **"AJOUTER OU SUPPRIMER DES CHAMPS D'APPLICATION"**

2. Un tableau apparaît avec tous les scopes disponibles

3. **Rechercher et cocher** ces 3 champs d'application :

   | Scope | Description | À cocher |
   |-------|-------------|----------|
   | `.../auth/userinfo.email` | Voir l'adresse e-mail principale | ✅ Oui |
   | `.../auth/userinfo.profile` | Voir les informations personnelles | ✅ Oui |
   | `openid` | Associer votre identité Google | ✅ Oui |

4. Cliquer sur **"METTRE À JOUR"** en bas du tableau

5. **Vérifier** que les 3 scopes sont bien listés dans le tableau

**➡️ Cliquer sur "ENREGISTRER ET CONTINUER"**

---

### E. Page 3/4 : Utilisateurs test

> ⚠️ **IMPORTANT** : En mode "Test", seuls les utilisateurs listés ici peuvent se connecter avec Google !

#### Ajouter des utilisateurs test

1. Cliquer sur **"+ ADD USERS"**

2. Ajouter les emails de test (appuyer sur **Entrée** après chaque email) :

   ```
   ton-email@gmail.com
   email-collegue@gmail.com
   autre-email@gmail.com
   ```

3. Cliquer sur **"AJOUTER"**

4. **Vérifier** que les emails apparaissent dans la liste

> **Conseil** : Ajoute au moins 2-3 emails pour pouvoir tester avec différents comptes.

**➡️ Cliquer sur "ENREGISTRER ET CONTINUER"**

---

### F. Page 4/4 : Récapitulatif

1. **Réviser** toutes les informations :
   - Nom de l'application : Operis360 ✅
   - Type d'utilisateur : Externe ✅
   - Scopes : 3 scopes ajoutés ✅
   - Utilisateurs test : Au moins 1 email ✅

2. Si tout est correct, cliquer sur **"RETOUR AU TABLEAU DE BORD"**

3. Tu arrives sur le tableau de bord de l'écran de consentement

> **Note** : L'application est maintenant en mode "Test". Pour la mettre en production, tu devras cliquer sur "PUBLIER L'APPLICATION" plus tard.

---

## 🔑 ÉTAPE 5 : Créer les Identifiants OAuth

### A. Accéder aux identifiants

**Méthode 1** : Via le menu

1. Menu hamburger (☰) > **"APIs et services"** > **"Identifiants"**

**Méthode 2** : Via l'URL directe

```
https://console.cloud.google.com/apis/credentials
```

### B. Créer un nouvel ID client

1. En haut de la page, cliquer sur **"+ CRÉER DES IDENTIFIANTS"**

2. Dans le menu déroulant, sélectionner **"ID client OAuth"**

3. Tu arrives sur la page de configuration

---

### C. Configurer l'ID client OAuth

#### Type d'application

1. Dans le menu déroulant **"Type d'application"**, sélectionner :
   ```
   Application Web
   ```

#### Nom

2. Dans le champ **"Nom"**, entrer :
   ```
   Operis360 Web Client
   ```

---

### D. Configurer les origines JavaScript autorisées

Cette section définit quels domaines peuvent initier des requêtes OAuth.

1. Sous **"Origines JavaScript autorisées"**, cliquer sur **"+ Ajouter un URI"**

2. **Pour le développement local**, ajouter :
   ```
   http://localhost:3000
   ```

3. **(Optionnel)** Pour la production, ajouter aussi :
   ```
   https://operis360.com
   https://www.operis360.com
   ```

> **Note** : Tu peux ajouter ces URLs de production maintenant ou plus tard.

---

### E. Configurer les URI de redirection autorisés

Cette section est **CRITIQUE** ! Les URIs de callback doivent être **EXACTEMENT** corrects.

1. Sous **"URI de redirection autorisés"**, cliquer sur **"+ Ajouter un URI"**

2. **Pour le développement local**, ajouter :
   ```
   http://localhost:3000/api/auth/callback/google
   ```

3. **(Optionnel)** Pour la production, ajouter aussi :
   ```
   https://operis360.com/api/auth/callback/google
   https://www.operis360.com/api/auth/callback/google
   ```

> ⚠️ **ATTENTION** : 
> - L'URI doit être **EXACTEMENT** : `/api/auth/callback/google`
> - Pas d'espace avant ou après
> - Pas de slash final (`/google` et non `/google/`)
> - Respecter les majuscules/minuscules

---

### F. Créer et récupérer les credentials

1. Cliquer sur le bouton bleu **"CRÉER"**

2. **Attendre 2-3 secondes**

3. Une popup apparaît avec tes credentials :

```
┌─────────────────────────────────────────────────────────┐
│  ID client OAuth créé                                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Voici votre ID client et votre code secret            │
│                                                         │
│  ID client :                                            │
│  ┌─────────────────────────────────────────────────┐  │
│  │ 123456789-abc123def456.apps.googleusercontent.com │  │
│  └─────────────────────────────────────────────────┘  │
│                                                         │
│  Code secret du client :                                │
│  ┌─────────────────────────────────────────────────┐  │
│  │ GOCSPX-abcdefghijklmnop1234567890                │  │
│  └─────────────────────────────────────────────────┘  │
│                                                         │
│  [TÉLÉCHARGER JSON]              [OK]                   │
└─────────────────────────────────────────────────────────┘
```

### G. Sauvegarder les credentials

**Option 1** : Copier manuellement (RECOMMANDÉ)

1. **Sélectionner et copier** l'ID client (Ctrl+C)
2. **Coller** dans un fichier texte temporaire
3. **Sélectionner et copier** le Code secret
4. **Coller** dans le même fichier texte

**Option 2** : Télécharger le JSON

1. Cliquer sur **"TÉLÉCHARGER JSON"**
2. Sauvegarder le fichier dans un endroit sûr
3. **NE PAS** committer ce fichier dans Git

**Option 3** : Les retrouver plus tard

Tu pourras toujours les retrouver dans :
```
Google Cloud Console > APIs et services > Identifiants
```

4. Cliquer sur **"OK"** pour fermer la popup

---

## 🔧 ÉTAPE 6 : Configurer l'Application

### A. Créer le fichier `.env.local`

1. Ouvrir le projet Operis360 dans ton éditeur de code

2. À la **racine du projet** (même niveau que `package.json`), créer un nouveau fichier :
   ```
   .env.local
   ```

3. Ouvrir ce fichier et ajouter le contenu suivant :

```bash
# ===========================================
# NEXTAUTH CONFIGURATION
# ===========================================
# URL de base de l'application (localhost pour dev)
NEXTAUTH_URL="http://localhost:3000"

# Secret pour signer les tokens JWT (générer ci-dessous)
AUTH_SECRET="GENERER_CE_SECRET_MAINTENANT"

# ===========================================
# GOOGLE OAUTH
# ===========================================
# Remplacer par tes vraies valeurs depuis Google Cloud Console
GOOGLE_CLIENT_ID="123456789-abc123def456.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-abcdefghijklmnop1234567890"

# ===========================================
# DATABASE (si tu l'as déjà configurée)
# ===========================================
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
```

---

### B. Remplacer les valeurs

1. **GOOGLE_CLIENT_ID** : Coller ton ID client depuis Google Cloud Console
   ```bash
   GOOGLE_CLIENT_ID="ton-vrai-client-id.apps.googleusercontent.com"
   ```

2. **GOOGLE_CLIENT_SECRET** : Coller ton code secret depuis Google Cloud Console
   ```bash
   GOOGLE_CLIENT_SECRET="ton-vrai-client-secret"
   ```

---

### C. Générer AUTH_SECRET

Le secret NextAuth sert à signer les tokens JWT. Il doit être aléatoire et sécurisé.

#### Option 1 : Avec OpenSSL (RECOMMANDÉ)

Ouvrir un terminal et exécuter :

```bash
openssl rand -base64 32
```

**Résultat** (exemple) :
```
aB3dE5fG7hI9jK0lM2nO4pQ6rS8tU9vW1xY3zA5bC7dE9fG=
```

Copier ce résultat dans `.env.local` :

```bash
AUTH_SECRET="aB3dE5fG7hI9jK0lM2nO4pQ6rS8tU9vW1xY3zA5bC7dE9fG="
```

#### Option 2 : Avec Node.js

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### Option 3 : Avec un site web

Aller sur : https://generate-secret.vercel.app/32

Copier le secret généré dans `.env.local`

---

### D. Exemple de fichier `.env.local` complet

```bash
# NextAuth
NEXTAUTH_URL="http://localhost:3000"
AUTH_SECRET="aB3dE5fG7hI9jK0lM2nO4pQ6rS8tU9vW1xY3zA5bC7dE9fG="

# Google OAuth
GOOGLE_CLIENT_ID="123456789-abc123def456.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-abcdefghijklmnop1234567890"

# Database (exemple)
DATABASE_URL="postgresql://postgres:password@localhost:5432/operis360"
DIRECT_URL="postgresql://postgres:password@localhost:5432/operis360"
```

---

### E. Vérifier le fichier

✅ **Checklist de vérification** :

- [ ] Le fichier s'appelle bien `.env.local` (avec le point au début)
- [ ] Il est à la racine du projet (pas dans un sous-dossier)
- [ ] `NEXTAUTH_URL` est défini
- [ ] `AUTH_SECRET` est un secret aléatoire généré
- [ ] `GOOGLE_CLIENT_ID` se termine par `.apps.googleusercontent.com`
- [ ] `GOOGLE_CLIENT_SECRET` commence par `GOCSPX-`
- [ ] Pas d'espace avant ou après les valeurs
- [ ] Pas de guillemets en trop

---

## 🚀 ÉTAPE 7 : Tester l'Authentification

### A. Redémarrer le serveur de développement

1. Si le serveur est déjà en cours d'exécution, l'arrêter :
   ```
   Ctrl + C
   ```

2. Redémarrer le serveur :
   ```bash
   npm run dev
   ```

3. **Attendre** que le serveur démarre (10-15 secondes)

4. Tu devrais voir :
   ```
   ✓ Ready in 3.2s
   ○ Compiling / ...
   ✓ Compiled / in 1.5s
   ```

---

### B. Accéder à la page de connexion

1. Ouvrir le navigateur

2. Aller sur :
   ```
   http://localhost:3000/login
   ```

3. La page de connexion Operis360 s'affiche

---

### C. Tester la connexion Google

1. Sur la page de login, cliquer sur le bouton :
   ```
   [ ] Continuer avec Google
   ```

2. **Écran de sélection Google** s'affiche

3. Sélectionner ton compte Google (celui ajouté dans les utilisateurs test)

4. **Écran de consentement** apparaît :
   ```
   Operis360 souhaite accéder à votre compte Google
   
   ✓ Voir votre adresse e-mail
   ✓ Voir vos informations personnelles
   
   [Annuler]  [Autoriser]
   ```

5. Cliquer sur **"Autoriser"**

6. **Attendre la redirection** (2-3 secondes)

---

### D. Vérifier la redirection

Après l'autorisation, tu dois être redirigé vers :

- **`/pricing`** si ton compte est nouveau (status: pending)
- **`/tableau-bord-general`** si ton compte est déjà activé (status: active)

✅ **Succès** : Tu es connecté avec Google !

---

### E. Vérifier dans le terminal

Regarder les logs du serveur dans le terminal, tu devrais voir :

```bash
✅ Nouvel utilisateur créé via Google: ton-email@gmail.com
```

Ou :

```bash
🔐 Connexion Google pour utilisateur existant: ton-email@gmail.com
🔗 Compte Google lié à l'utilisateur existant: ton-email@gmail.com
```

---

## 🐛 PROBLÈMES COURANTS

### 1. Erreur "redirect_uri_mismatch"

**Message d'erreur** :
```
Error 400: redirect_uri_mismatch

The redirect URI in the request: http://localhost:3000/api/auth/callback/google 
does not match the ones authorized for the OAuth client.
```

**Cause** : L'URI de callback n'est pas correctement configurée dans Google Cloud Console.

**Solution** :

1. Retourner sur Google Cloud Console > Identifiants
2. Cliquer sur "Operis360 Web Client" dans la liste des IDs client OAuth
3. Vérifier les **"URI de redirection autorisés"**
4. S'assurer qu'il y a **EXACTEMENT** :
   ```
   http://localhost:3000/api/auth/callback/google
   ```
5. Pas d'espace, pas de slash final
6. Cliquer sur **"ENREGISTRER"**
7. **Attendre 1-2 minutes** que la modification se propage
8. Réessayer

---

### 2. Erreur "access_denied"

**Message d'erreur** :
```
Error 403: access_denied

This app is in development mode and you are not in the test users list.
```

**Cause** : Ton email n'est pas dans la liste des utilisateurs test.

**Solution** :

1. Aller sur Google Cloud Console > Écran de consentement OAuth
2. Descendre à la section **"Utilisateurs test"**
3. Cliquer sur **"+ ADD USERS"**
4. Ajouter ton email Google
5. Cliquer sur **"AJOUTER"**
6. **Attendre 1-2 minutes**
7. Réessayer

---

### 3. Erreur "invalid_client"

**Message d'erreur** :
```
Error: invalid_client
The OAuth client was not found.
```

**Cause** : `GOOGLE_CLIENT_ID` ou `GOOGLE_CLIENT_SECRET` incorrect dans `.env.local`.

**Solution** :

1. Vérifier le fichier `.env.local` :
   - `GOOGLE_CLIENT_ID` doit se terminer par `.apps.googleusercontent.com`
   - `GOOGLE_CLIENT_SECRET` doit commencer par `GOCSPX-`
   - Pas d'espace avant ou après les valeurs
   - Pas de guillemets en trop

2. Comparer avec les valeurs dans Google Cloud Console > Identifiants

3. Si besoin, copier-coller à nouveau les valeurs

4. **Redémarrer le serveur** :
   ```bash
   Ctrl + C
   npm run dev
   ```

5. Réessayer

---

### 4. Erreur "OAuthAccountNotLinked"

**Message d'erreur** :
```
/login?error=OAuthAccountNotLinked
```

**Cause** : Un compte existe déjà avec cet email (créé avec email/password).

**Solution** : ✅ **DÉJÀ CORRIGÉE** dans le code !

La liaison automatique des comptes a été implémentée. Si tu vois encore cette erreur :

1. Vérifier que le code a été mis à jour (dernier commit)
2. Redémarrer le serveur
3. Vider le cache du navigateur (Ctrl+Shift+Del)
4. Réessayer

---

### 5. Le serveur ne démarre pas

**Message d'erreur** :
```
Error: Cannot find module 'next-auth/providers/google'
```

**Solution** :

```bash
# Vérifier la version de next-auth
npm list next-auth

# Si version incorrecte, réinstaller
npm install next-auth@latest

# Redémarrer
npm run dev
```

---

### 6. Rien ne se passe après "Autoriser"

**Symptômes** : Après avoir cliqué sur "Autoriser", la page reste blanche ou tourne indéfiniment.

**Solutions** :

1. **Vérifier les logs du terminal** pour voir les erreurs

2. **Vérifier la base de données** :
   - Est-elle accessible ?
   - La connexion `DATABASE_URL` est-elle correcte ?

3. **Vider le cache du navigateur** :
   ```
   Ctrl + Shift + Del > Vider le cache
   ```

4. **Essayer en navigation privée** (Ctrl+Shift+N)

---

## 🚀 CONFIGURATION PRODUCTION

### A. Créer de nouveaux credentials pour la production

> ⚠️ **IMPORTANT** : Utilise des credentials DIFFÉRENTS pour production et développement !

1. Dans Google Cloud Console > Identifiants
2. Créer un **nouveau** "ID client OAuth"
3. Nom : `Operis360 Production`
4. Ajouter les URIs de production :

**Origines JavaScript** :
```
https://operis360.com
https://www.operis360.com
```

**URI de redirection** :
```
https://operis360.com/api/auth/callback/google
https://www.operis360.com/api/auth/callback/google
```

5. Créer et sauvegarder les nouveaux credentials

---

### B. Variables d'environnement production

Sur ta plateforme de déploiement (Vercel, Railway, etc.), configurer :

```bash
# NextAuth
NEXTAUTH_URL="https://operis360.com"
AUTH_SECRET="[générer un NOUVEAU secret différent du dev]"

# Google OAuth (credentials de production)
GOOGLE_CLIENT_ID="[nouveau client id production]"
GOOGLE_CLIENT_SECRET="[nouveau secret production]"

# Database
DATABASE_URL="[connexion production]"
```

---

### C. Publier l'application Google

Pour autoriser plus de 100 utilisateurs :

1. Google Cloud Console > Écran de consentement OAuth
2. Cliquer sur **"PUBLIER L'APPLICATION"**
3. Soumettre pour vérification Google (si nécessaire)
4. Attendre l'approbation (quelques jours)

---

## 📊 RÉCAPITULATIF

### Fichiers créés/modifiés

- ✅ `.env.local` (à la racine, ne PAS committer)
- ✅ Configuration Google Cloud Console (en ligne)

### Credentials obtenus

- ✅ `GOOGLE_CLIENT_ID`
- ✅ `GOOGLE_CLIENT_SECRET`
- ✅ `AUTH_SECRET` (généré)

### URLs importantes

| URL | Description |
|-----|-------------|
| https://console.cloud.google.com/ | Google Cloud Console |
| http://localhost:3000/login | Page de login (dev) |
| http://localhost:3000/api/auth/callback/google | Callback OAuth (dev) |

---

## ✅ CHECKLIST FINALE

Avant de passer à autre chose, vérifie que :

- [ ] Projet Google Cloud créé
- [ ] API Google+ activée
- [ ] Écran de consentement configuré (Externe)
- [ ] Utilisateurs test ajoutés (au moins 1)
- [ ] ID client OAuth créé (Type : Application Web)
- [ ] Origines JavaScript configurées (`http://localhost:3000`)
- [ ] URI de redirection configuré (`/api/auth/callback/google`)
- [ ] Fichier `.env.local` créé à la racine
- [ ] `GOOGLE_CLIENT_ID` copié dans `.env.local`
- [ ] `GOOGLE_CLIENT_SECRET` copié dans `.env.local`
- [ ] `AUTH_SECRET` généré et ajouté
- [ ] Serveur redémarré (`npm run dev`)
- [ ] Test de connexion Google réussi ✅
- [ ] Redirection fonctionnelle vers `/pricing` ou `/dashboard`

---

## 📚 RESSOURCES COMPLÉMENTAIRES

- [Documentation NextAuth v5](https://authjs.dev/)
- [Documentation Google OAuth](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Guide de sécurité OAuth](https://oauth.net/2/)

---

## 🆘 BESOIN D'AIDE ?

Si tu rencontres un problème non listé ici :

1. Vérifier les logs du serveur dans le terminal
2. Vérifier la console du navigateur (F12)
3. Relire attentivement ce guide
4. Vérifier que toutes les étapes ont été suivies
5. Demander de l'aide avec les messages d'erreur exacts

---

<div align="center">

**🔑 Guide complet pour obtenir les Credentials Google OAuth**

Configuration réalisée avec succès ! ✅

[Retour à la documentation](./README.md) • [Configuration NextAuth](./GOOGLE-OAUTH-SETUP.md) • [Variables d'environnement](./ENV-VARIABLES.md)

</div>
