# 🏢 Architecture des Données - Operis360

**Date** : 1er décembre 2024  
**Version** : v1.1

---

## 📊 RÉSUMÉ

### ❌ **PAS de Multi-tenancy**

**Operis360 fonctionne actuellement sur un modèle MONO-UTILISATEUR** :
- Chaque utilisateur a **SES propres données**
- **Aucun partage de données** entre utilisateurs
- **Pas de notion d'entreprise** ou d'organisation
- **Un compte = Une entreprise isolée**

---

## 🔍 ARCHITECTURE ACTUELLE

### 1. **Modèle de données**

#### Structure Prisma

Tous les modèles métier ont un champ `created_by` :

```prisma
model Client {
  id           String    @id @default(cuid())
  nom          String
  email        String?
  telephone    String?
  adresse      String?
  created_by   String    // ID de l'utilisateur créateur
  created_date DateTime  @default(now())
  // ...
  
  @@index([created_by])  // Index pour optimiser les requêtes
}

model Produit {
  id          String   @id @default(cuid())
  nom         String
  prix_vente  Float?
  created_by  String   // ID de l'utilisateur créateur
  // ...
  
  @@index([created_by])
}

// Même pattern pour :
// - Facture
// - Devis
// - Depense
// - Fournisseur
// - Produit
// - Emprunt
// - CompteBancaire
// - AlerteEcheance
// - CategorieProduit
// - AchatFournisseur
// - etc.
```

#### Modèle User

```prisma
model User {
  id                 String    @id @default(cuid())
  name               String?
  email              String    @unique
  role               String    @default("user")
  subscriptionStatus String    @default("pending")
  // ... autres champs
  
  // PAS de relation Organization
  // PAS de champ organizationId
}
```

**❌ Constat : Absence totale de modèle Organization**

---

### 2. **Logique de filtrage API**

#### Pattern actuel dans TOUTES les routes API

```typescript
// Exemple : /api/clients/route.ts
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const created_by = searchParams.get('created_by') || session.user.id;
  //                  ↑ FAILLE DE SÉCURITÉ POTENTIELLE

  const where: any = {};
  if (created_by) where.created_by = created_by;

  const clients = await prisma.client.findMany({
    where,  // Filtre par created_by
    orderBy: { created_date: 'desc' },
  });

  return NextResponse.json(clients);
}
```

#### Routes concernées (12 routes identifiées)

| Route API | Permet query param `created_by` | Risque |
|-----------|----------------------------------|--------|
| `/api/clients` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/produits` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/factures` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/devis` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/fournisseurs` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/depenses` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/emprunts` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/paiements` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/paiements-fournisseur` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/achats-fournisseur` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/mouvements-stock` | ✅ Oui | 🔴 ÉLEVÉ |
| `/api/transactions-tresorerie` | ✅ Oui | 🔴 ÉLEVÉ |

---

## 🚨 FAILLE DE SÉCURITÉ CRITIQUE

### **Problème : Accès non autorisé possible**

#### Scénario d'attaque

```bash
# Utilisateur A (ID: user-123) fait une requête normale
GET /api/clients
Authorization: Bearer [token-user-A]

# Résultat : Voit uniquement SES clients ✅

# Utilisateur A essaie d'accéder aux données de l'utilisateur B
GET /api/clients?created_by=user-456
Authorization: Bearer [token-user-A]

# Résultat : Voit les clients de l'utilisateur B ❌ FAILLE !
```

### **Impact**

| Gravité | Description |
|---------|-------------|
| 🔴 **CRITIQUE** | Un utilisateur malveillant peut accéder aux données d'un autre utilisateur |
| 🔴 **CRITIQUE** | Violation du principe d'isolation des données |
| 🔴 **CRITIQUE** | Non-conformité RGPD (accès non autorisé aux données personnelles) |
| 🟠 **ÉLEVÉ** | Perte de confiance des clients |

### **Solution requise**

```typescript
// ❌ ACTUEL (VULNÉRABLE)
const created_by = searchParams.get('created_by') || session.user.id;

// ✅ CORRIGÉ (SÉCURISÉ)
const created_by = session.user.id; // Toujours utiliser l'ID de session
// OU pour admin :
const created_by = session.user.role === 'admin' 
  ? (searchParams.get('created_by') || session.user.id)
  : session.user.id;
```

---

## 📋 QUESTIONS RÉPONSES

### ❓ **Un compte a-t-il accès à l'entreprise d'un autre compte ?**

**Réponse** : **NON** (en théorie), **OUI** (en pratique avec la faille)

#### Fonctionnement théorique (attendu)

```
Utilisateur A          Utilisateur B
    |                      |
    |                      |
 Clients A             Clients B
 Produits A            Produits B
 Factures A            Factures B
    |                      |
    ❌ ISOLATION ❌
```

- ❌ L'utilisateur A ne peut PAS voir les données de B
- ❌ L'utilisateur B ne peut PAS voir les données de A
- ✅ Chaque utilisateur travaille dans **son propre espace isolé**

#### Fonctionnement actuel (avec faille)

```
Utilisateur A malveillant
    |
    | ?created_by=user-B-id
    |
    ↓
 Accès aux données de B ❌
```

---

### ❓ **Comment fonctionnent les entreprises ?**

**Réponse** : **Il n'y a PAS de notion d'entreprise**

#### Modèle actuel

```
1 Compte utilisateur = 1 "Entreprise" virtuelle

┌─────────────────────────────────────┐
│  Compte Utilisateur                 │
│  - Email: user@example.com          │
│  - ID: user-123                     │
│  - Role: user                       │
│  - Subscription: active             │
│                                     │
│  Données isolées :                  │
│  ├─ Clients                         │
│  ├─ Produits                        │
│  ├─ Factures                        │
│  ├─ Fournisseurs                    │
│  └─ Dépenses                        │
└─────────────────────────────────────┘
```

#### Limitations

| Limitation | Impact |
|------------|--------|
| ❌ Pas de collaboration | Impossible d'avoir plusieurs utilisateurs dans une même entreprise |
| ❌ Pas d'équipe | Le propriétaire doit tout gérer seul |
| ❌ Pas d'invitations | Impossible d'inviter des collaborateurs |
| ❌ Pas de rôles métier | Pas de comptable, commercial, gestionnaire, etc. |
| ❌ Pas de facturation par org | Chaque utilisateur = un abonnement |

---

## 🎯 ARCHITECTURE RECOMMANDÉE (Multi-tenancy)

### **Ce qu'il faudrait implémenter**

```prisma
model Organization {
  id              String   @id @default(cuid())
  name            String
  slug            String   @unique
  plan            String   @default("starter")
  status          String   @default("active")
  subscriptionEnd DateTime?
  createdAt       DateTime @default(now())
  
  // Relations
  users           User[]
  clients         Client[]
  produits        Produit[]
  factures        Facture[]
  // ... tous les modèles métier
}

model User {
  id             String        @id @default(cuid())
  email          String        @unique
  organizationId String        // ⬅️ CLEF ÉTRANGÈRE
  organization   Organization  @relation(fields: [organizationId], references: [id])
  role           String        @default("member")  // owner, admin, member, accountant, etc.
  
  @@index([organizationId])
}

model Client {
  id             String        @id @default(cuid())
  nom            String
  organizationId String        // ⬅️ CLEF ÉTRANGÈRE
  organization   Organization  @relation(fields: [organizationId], references: [id])
  created_by     String        // User qui a créé
  
  @@index([organizationId])
  @@index([created_by])
}
```

### **API avec multi-tenancy**

```typescript
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Récupérer l'organization de l'utilisateur
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { organizationId: true }
  });

  if (!user?.organizationId) {
    return NextResponse.json({ error: 'No organization' }, { status: 403 });
  }

  // ISOLATION PAR ORGANIZATION (sécurisé)
  const clients = await prisma.client.findMany({
    where: {
      organizationId: user.organizationId  // ⬅️ SÉCURISÉ
    },
    orderBy: { created_date: 'desc' },
  });

  return NextResponse.json(clients);
}
```

### **Avantages du multi-tenancy**

| Avantage | Bénéfice |
|----------|----------|
| ✅ **Collaboration** | Plusieurs utilisateurs dans une entreprise |
| ✅ **Sécurité** | Isolation stricte entre organisations |
| ✅ **Rôles métier** | Propriétaire, admin, comptable, commercial, etc. |
| ✅ **Facturation** | Une entreprise = un abonnement (plusieurs users) |
| ✅ **Scalabilité** | Support de milliers d'entreprises |
| ✅ **Audit** | Traçabilité par organisation et par user |

---

## 🔧 PLAN DE MIGRATION

### **Phase 1 : Corriger la faille de sécurité (URGENT)**

**Durée** : 1-2 jours

```typescript
// Remplacer dans TOUTES les routes API :

// ❌ AVANT
const created_by = searchParams.get('created_by') || session.user.id;

// ✅ APRÈS
const created_by = session.user.id;
```

### **Phase 2 : Implémenter multi-tenancy (IMPORTANT)**

**Durée** : 8-10 jours

1. **Jour 1-2** : Créer modèle Organization
2. **Jour 3-4** : Migration schema (ajouter organizationId partout)
3. **Jour 5-6** : Mettre à jour toutes les API
4. **Jour 7-8** : Système d'invitations
5. **Jour 9-10** : Tests et validation

---

## 📊 COMPARAISON

| Critère | Actuel (Mono-user) | Avec Multi-tenancy |
|---------|--------------------|--------------------|
| **Isolation** | Par user (created_by) | Par organization |
| **Collaboration** | ❌ Impossible | ✅ Équipes complètes |
| **Sécurité** | 🔴 Faille critique | ✅ Isolation stricte |
| **Facturation** | 1 user = 1 abo | 1 org = 1 abo |
| **Scalabilité** | 🟡 Limitée | ✅ Excellente |
| **SaaS Ready** | ❌ Non | ✅ Oui |

---

## 🎯 CONCLUSION

### État actuel

**Operis360 fonctionne sur un modèle "1 utilisateur = 1 entreprise isolée"**

✅ **Avantages** :
- Simple à comprendre
- Pas de complexité multi-tenancy
- Fonctionne pour usage personnel

❌ **Inconvénients** :
- 🔴 **Faille de sécurité critique** (accès données d'autres users possible)
- ❌ Pas de collaboration (impossible d'avoir une équipe)
- ❌ Pas de notion d'entreprise réelle
- ❌ Modèle économique limité (1 user = 1 paiement)
- ❌ **Ne répond PAS aux standards SaaS**

### Recommandation

**📌 PRIORITÉ 1** : Corriger la faille de sécurité (1-2 jours)  
**📌 PRIORITÉ 2** : Implémenter multi-tenancy (8-10 jours)

Sans multi-tenancy, Operis360 reste une **application mono-utilisateur**, pas un **vrai SaaS**.

---

<div align="center">

**Architecture des Données - Operis360**

[README](../README.md) • [AUDIT SAAS](./AUDIT-SAAS.md) • [FEATURES](./FEATURES-STATUS.md)

</div>
