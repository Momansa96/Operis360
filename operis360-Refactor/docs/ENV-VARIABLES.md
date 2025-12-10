# 🔧 Variables d'Environnement - Operis360

**Guide complet des variables d'environnement requises**

---

## 📝 FICHIER `.env.local`

Créer un fichier `.env.local` à la racine du projet avec le contenu suivant :

```bash
# ===========================================
# DATABASE CONFIGURATION
# ===========================================
DATABASE_URL="postgresql://user:password@localhost:5432/operis360"
DIRECT_URL="postgresql://user:password@localhost:5432/operis360"

# ===========================================
# NEXTAUTH CONFIGURATION
# ===========================================
# URL de base de l'application
NEXTAUTH_URL="http://localhost:3000"

# Secret pour signer les tokens JWT (générer avec: openssl rand -base64 32)
NEXTAUTH_SECRET="your-nextauth-secret-here-generate-with-openssl-rand-base64-32"

# ===========================================
# GOOGLE OAUTH (Authentification Google)
# ===========================================
# Obtenir depuis: https://console.cloud.google.com/
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# ===========================================
# FEDAPAY (Système de paiement)
# ===========================================
# Obtenir depuis: https://fedapay.com/
FEDAPAY_PUBLIC_KEY="your-fedapay-public-key"
FEDAPAY_SECRET_KEY="your-fedapay-secret-key"
FEDAPAY_ENVIRONMENT="sandbox" # ou "live" pour la production

# ===========================================
# UPSTASH REDIS (Rate Limiting)
# ===========================================
# Obtenir depuis: https://upstash.com/
UPSTASH_REDIS_REST_URL="your-upstash-redis-url"
UPSTASH_REDIS_REST_TOKEN="your-upstash-redis-token"

# ===========================================
# RESEND (Service d'emails)
# ===========================================
# Obtenir depuis: https://resend.com/
RESEND_API_KEY="your-resend-api-key"

# ===========================================
# AUTRES CONFIGURATIONS
# ===========================================
NODE_ENV="development"
```

---

## 🎯 GÉNÉRATION DES SECRETS

### NextAuth Secret

```bash
# Méthode 1 : OpenSSL
openssl rand -base64 32

# Méthode 2 : Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Méthode 3 : Site web
# Aller sur https://generate-secret.vercel.app/32
```

---

## 📋 GUIDE PAR SERVICE

### 1. DATABASE (PostgreSQL)

**Local** :
```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/operis360"
DIRECT_URL="postgresql://postgres:password@localhost:5432/operis360"
```

**Supabase** :
```bash
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
```

---

### 2. NEXTAUTH

Voir [GOOGLE-OAUTH-SETUP.md](./GOOGLE-OAUTH-SETUP.md) pour la configuration complète.

**Développement** :
```bash
NEXTAUTH_URL="http://localhost:3000"
```

**Production** :
```bash
NEXTAUTH_URL="https://operis360.com"
```

---

### 3. GOOGLE OAUTH

Voir [GOOGLE-OAUTH-SETUP.md](./GOOGLE-OAUTH-SETUP.md) pour obtenir les credentials.

**Format** :
```bash
GOOGLE_CLIENT_ID="123456789-abcdefg.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-abcd1234efgh5678"
```

---

### 4. FEDAPAY

**Obtention** :
1. Créer un compte sur [FedaPay](https://fedapay.com/)
2. Aller dans **Paramètres** > **API Keys**
3. Copier les clés

**Sandbox (Test)** :
```bash
FEDAPAY_PUBLIC_KEY="pk_sandbox_xxxxxxxxx"
FEDAPAY_SECRET_KEY="sk_sandbox_xxxxxxxxx"
FEDAPAY_ENVIRONMENT="sandbox"
```

**Live (Production)** :
```bash
FEDAPAY_PUBLIC_KEY="pk_live_xxxxxxxxx"
FEDAPAY_SECRET_KEY="sk_live_xxxxxxxxx"
FEDAPAY_ENVIRONMENT="live"
```

---

### 5. UPSTASH REDIS

**Obtention** :
1. Créer un compte sur [Upstash](https://upstash.com/)
2. Créer une base Redis
3. Copier les credentials REST API

**Format** :
```bash
UPSTASH_REDIS_REST_URL="https://xxxxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="AXXXXxxxxxxxxxxxxxxxxxxxx"
```

---

### 6. RESEND

**Obtention** :
1. Créer un compte sur [Resend](https://resend.com/)
2. Créer une API Key
3. Copier la clé

**Format** :
```bash
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxx"
```

---

## 🚀 CONFIGURATION PAR ENVIRONNEMENT

### Développement Local

Créer `.env.local` :
```bash
DATABASE_URL="postgresql://localhost/operis360"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-change-in-production"
GOOGLE_CLIENT_ID="your-dev-google-client-id"
GOOGLE_CLIENT_SECRET="your-dev-google-client-secret"
FEDAPAY_ENVIRONMENT="sandbox"
# ... autres variables
```

---

### Production (Vercel)

Dans **Vercel Dashboard** > **Settings** > **Environment Variables** :

| Variable | Value | Environment |
|----------|-------|-------------|
| `DATABASE_URL` | `postgresql://...` | Production |
| `NEXTAUTH_URL` | `https://operis360.com` | Production |
| `NEXTAUTH_SECRET` | `[secret généré]` | Production |
| `GOOGLE_CLIENT_ID` | `[prod client id]` | Production |
| `GOOGLE_CLIENT_SECRET` | `[prod secret]` | Production |
| `FEDAPAY_ENVIRONMENT` | `live` | Production |

---

## 🔒 SÉCURITÉ

### ❌ NE JAMAIS

- Committer les fichiers `.env`, `.env.local`, `.env.production`
- Partager les secrets sur Slack, Discord, email
- Utiliser les mêmes secrets en dev et prod
- Stocker les secrets dans le code source

### ✅ TOUJOURS

- Utiliser `.gitignore` pour exclure les fichiers `.env*`
- Utiliser des secrets différents par environnement
- Régénérer les secrets si exposés
- Utiliser un gestionnaire de secrets (1Password, Bitwarden, etc.)

---

## 🧪 VÉRIFICATION

### Tester les variables

```bash
# Vérifier que les variables sont chargées
node -e "require('dotenv').config({ path: '.env.local' }); console.log(process.env.NEXTAUTH_URL)"
```

### Variables manquantes

Si vous voyez des erreurs au démarrage, vérifiez :

```bash
# Vérifier que le fichier existe
ls -la .env.local

# Vérifier le contenu (attention aux secrets !)
cat .env.local
```

---

## 📊 CHECKLIST

Avant de démarrer l'application, vérifier que TOUTES ces variables sont définies :

- [ ] `DATABASE_URL`
- [ ] `DIRECT_URL`
- [ ] `NEXTAUTH_URL`
- [ ] `NEXTAUTH_SECRET`
- [ ] `GOOGLE_CLIENT_ID`
- [ ] `GOOGLE_CLIENT_SECRET`
- [ ] `FEDAPAY_PUBLIC_KEY`
- [ ] `FEDAPAY_SECRET_KEY`
- [ ] `FEDAPAY_ENVIRONMENT`
- [ ] `UPSTASH_REDIS_REST_URL`
- [ ] `UPSTASH_REDIS_REST_TOKEN`
- [ ] `RESEND_API_KEY`

---

<div align="center">

**Configuration des variables d'environnement**

[README](../README.md) • [Google OAuth Setup](./GOOGLE-OAUTH-SETUP.md) • [Security](./SECURITY-FIX-API-FILTERS.md)

</div>
