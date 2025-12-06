# Plan d'intégration FedaPay - Système de paiement d'abonnement

## 🎯 Objectif

Permettre aux utilisateurs de souscrire automatiquement à un abonnement payant via FedaPay après la création de leur compte, sans intervention manuelle de l'administrateur.

## 📋 Vue d'ensemble

### Flux utilisateur implémenté

1. **Inscription** → Utilisateur crée son compte (statut: `pending`)
2. **Redirection automatique** → Vers `/checkout` (24 000 FCFA / 12 mois)
3. **Affichage** → Récapitulatif de l'abonnement avec fonctionnalités
4. **Paiement** → Clic sur "Procéder au paiement" → Création session FedaPay
5. **Redirection** → Vers la page de paiement FedaPay (Mobile Money ou Carte)
6. **Transaction** → Utilisateur paie via MTN, Moov, TMoney ou Carte bancaire
7. **Webhook** → FedaPay notifie le serveur du paiement réussi
8. **Activation automatique** → Compte activé + Email de confirmation
9. **Retour** → Redirection vers `/payment-success` avec détails
10. **Accès** → L'utilisateur peut accéder à toutes les fonctionnalités

### Technologies

- **FedaPay** : Plateforme de paiement (Mobile Money, Cartes bancaires)
- **Webhooks** : Notifications de paiement en temps réel
- **Prisma** : Gestion des transactions et abonnements

---

## 🏗️ Architecture

### 1. Configuration FedaPay

#### Variables d'environnement

```env
# FedaPay
FEDAPAY_API_KEY=sk_sandbox_xxx  # ou sk_live_xxx pour production
FEDAPAY_PUBLIC_KEY=pk_sandbox_xxx
FEDAPAY_WEBHOOK_SECRET=whsec_xxx
FEDAPAY_MODE=sandbox  # ou production
```

#### Plans tarifaires implémentés

- **Plan Fixe (actuel)** : 24 000 FCFA / an (utilisé dans /checkout)
- **Plan Mensuel** : 5 000 FCFA / mois (pour future évolution)
- **Plan Annuel** : 50 000 FCFA / an (pour future évolution)

---

## 📊 Modèle de données

### Nouveau modèle : Transaction

```prisma
model Transaction {
  id                String    @id @default(cuid())
  userId            String
  amount            Float
  currency          String    @default("XOF")  // Franc CFA
  status            String    @default("pending")  // pending, completed, failed, refunded
  paymentMethod     String?   // mobile_money, card
  provider          String    @default("fedapay")
  
  // FedaPay
  fedapayTransactionId  String?  @unique
  fedapayCustomerId     String?
  fedapayCheckoutUrl    String?
  
  // Abonnement
  subscriptionPlan  String    // monthly, annual
  subscriptionStart DateTime?
  subscriptionEnd   DateTime?
  
  // Metadata
  metadata          String?   // JSON: infos supplémentaires
  failureReason     String?
  
  // Timestamps
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  completedAt       DateTime?
  
  // Relations
  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
  @@index([fedapayTransactionId])
}
```

### Modification du modèle User

```prisma
model User {
  // ... champs existants
  
  // Ajout de la relation
  transactions      Transaction[]
}
```

---

## 🔧 Implémentation technique

### Phase 1 : Configuration et modèles (30 min)

**Tâches :**
1. Installer le SDK FedaPay
   ```bash
   npm install fedapay
   ```

2. Créer le fichier de configuration
   - `src/lib/fedapay.ts`
   - Initialisation du client FedaPay
   - Helper functions pour créer des transactions

3. Mettre à jour le schéma Prisma
   - Ajouter le modèle `Transaction`
   - Ajouter la relation dans `User`
   - Exécuter `npx prisma db push`

4. Créer les types TypeScript
   - `src/types/payment.ts`
   - Types pour les transactions, plans, etc.

---

### Phase 2 : API Endpoints (1h)

#### 2.1. POST `/api/payment/create-checkout`

**Objectif :** Créer une session de paiement FedaPay

**Input :**
```json
{
  "plan": "monthly" | "annual"
}
```

**Processus :**
1. Vérifier l'authentification
2. Récupérer l'utilisateur
3. Calculer le montant selon le plan
4. Créer une transaction dans la DB (statut: `pending`)
5. Créer une transaction FedaPay
6. Retourner l'URL de checkout

**Output :**
```json
{
  "checkoutUrl": "https://checkout.fedapay.com/xxx",
  "transactionId": "trans_xxx"
}
```

---

#### 2.2. POST `/api/payment/webhook`

**Objectif :** Recevoir les notifications de paiement de FedaPay

**Processus :**
1. Vérifier la signature du webhook
2. Extraire les données de la transaction
3. Trouver la transaction dans la DB
4. Si paiement réussi :
   - Mettre à jour le statut de la transaction → `completed`
   - Activer l'abonnement de l'utilisateur
   - Mettre à jour `subscriptionStatus` → `active`
   - Définir `subscriptionDate` et `subscriptionExpiry`
   - Envoyer un email de confirmation
5. Si paiement échoué :
   - Mettre à jour le statut → `failed`
   - Enregistrer la raison de l'échec

**Sécurité :**
- Vérification de la signature HMAC
- Rate limiting spécifique

---

#### 2.3. GET `/api/payment/transaction/:id`

**Objectif :** Vérifier le statut d'une transaction

**Output :**
```json
{
  "id": "trans_xxx",
  "status": "completed",
  "amount": 50000,
  "plan": "annual",
  "completedAt": "2024-01-15T10:30:00Z"
}
```

---

#### 2.4. GET `/api/payment/history`

**Objectif :** Historique des transactions de l'utilisateur

**Output :**
```json
{
  "transactions": [
    {
      "id": "trans_xxx",
      "amount": 5000,
      "status": "completed",
      "plan": "monthly",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### Phase 3 : Interface utilisateur (2h)

#### 3.1. Page `/pricing` (amélioration)

**Modifications :**
- Afficher les tarifs (5 000 FCFA / 50 000 FCFA)
- Boutons "Choisir ce plan" pour chaque option
- Redirection vers le checkout FedaPay au clic
- Design moderne et attractif

**Composant :**
```tsx
// src/views/Pricing.tsx
- Cards pour chaque plan
- Badge "Économisez 17%" sur le plan annuel
- Liste des fonctionnalités incluses
- Bouton CTA avec loading state
```

---

#### 3.2. Page `/checkout` (nouvelle)

**Objectif :** Page intermédiaire avant redirection FedaPay

**Contenu :**
- Résumé du plan choisi
- Montant à payer
- Bouton "Procéder au paiement"
- Spinner pendant la création de la session

**État :**
- `loading` : Création de la session FedaPay
- `ready` : Redirection automatique vers FedaPay
- `error` : Affichage d'une erreur

---

#### 3.3. Page `/payment/success` (nouvelle)

**Objectif :** Page de confirmation après paiement réussi

**Contenu :**
- Message de succès ✅
- Détails de l'abonnement
- Date de début et de fin
- Bouton "Accéder au tableau de bord"

---

#### 3.4. Page `/payment/cancel` (nouvelle)

**Objectif :** Page affichée si l'utilisateur annule le paiement

**Contenu :**
- Message informatif
- Bouton "Réessayer"
- Lien vers la page de pricing

---

#### 3.5. Page `/payment/history` (nouvelle)

**Objectif :** Historique des paiements de l'utilisateur

**Contenu :**
- Liste des transactions (tableau)
- Filtres (statut, date)
- Détails de chaque transaction
- Reçus téléchargeables (PDF)

---

### Phase 4 : Logique métier (1h)

#### 4.1. Service de paiement

**Fichier :** `src/lib/payment-service.ts`

**Fonctions :**
```typescript
// Créer une session de checkout
async function createCheckoutSession(userId: string, plan: string)

// Vérifier le statut d'un paiement
async function verifyPaymentStatus(transactionId: string)

// Activer l'abonnement après paiement
async function activateSubscription(userId: string, plan: string)

// Calculer la date d'expiration
function calculateExpiryDate(plan: string): Date

// Générer un reçu PDF
async function generateReceipt(transactionId: string)
```

---

#### 4.2. Gestion des webhooks

**Fichier :** `src/lib/webhook-handler.ts`

**Fonctions :**
```typescript
// Vérifier la signature du webhook
function verifyWebhookSignature(payload: string, signature: string): boolean

// Traiter l'événement de paiement
async function handlePaymentEvent(event: FedaPayEvent)

// Envoyer les notifications
async function sendPaymentNotification(userId: string, status: string)
```

---

### Phase 5 : Sécurité et validation (30 min)

#### 5.1. Validations

- Montant minimum/maximum
- Plans valides uniquement
- Un seul paiement en cours à la fois par utilisateur
- Vérification de l'utilisateur authentifié

#### 5.2. Rate limiting

- Checkout : 10 requêtes / heure / utilisateur
- Webhook : 1000 requêtes / heure (global)
- History : 50 requêtes / heure / utilisateur

#### 5.3. Logs et monitoring

- Logger tous les événements de paiement
- Alertes en cas d'échec de webhook
- Dashboard admin pour voir les paiements

---

### Phase 6 : Emails (30 min)

#### Templates à créer

1. **Confirmation de paiement**
   - Montant payé
   - Date de début et de fin d'abonnement
   - Reçu en pièce jointe

2. **Échec de paiement**
   - Raison de l'échec
   - Lien pour réessayer

3. **Renouvellement proche**
   - 7 jours avant expiration
   - Lien pour renouveler

---

### Phase 7 : Tests (1h)

#### Tests unitaires

- Calcul des montants
- Génération des dates d'expiration
- Validation des webhooks

#### Tests d'intégration

- Création de checkout
- Simulation de webhook
- Activation d'abonnement

#### Tests en sandbox FedaPay

- Paiement Mobile Money
- Paiement par carte
- Paiement annulé
- Paiement échoué

---

## 📱 Méthodes de paiement supportées

### Mobile Money
- MTN Mobile Money
- Moov Money
- Togocom TMoney

### Cartes bancaires
- Visa
- Mastercard

---

## 🔄 Gestion des renouvellements

### Option 1 : Renouvellement manuel (Phase 1)

- 7 jours avant expiration : Email de rappel
- À l'expiration : Statut passe à `expired`
- L'utilisateur doit repayer manuellement

### Option 2 : Renouvellement automatique (Phase 2 - Future)

- Enregistrement de la méthode de paiement
- Débit automatique avant expiration
- Email de confirmation

---

## 🛡️ Gestion des erreurs

### Erreurs possibles

1. **Paiement insuffisant** → Redirection vers page d'erreur
2. **Timeout de paiement** → Transaction marquée `expired`
3. **Webhook non reçu** → Job de vérification manuelle
4. **Double paiement** → Remboursement automatique

---

## 📊 Dashboard admin

### Nouvelles fonctionnalités à ajouter

1. **Vue des transactions**
   - Liste de toutes les transactions
   - Filtres (statut, utilisateur, date)
   - Export CSV

2. **Statistiques**
   - Revenus totaux
   - Taux de conversion
   - Moyens de paiement populaires
   - Graphiques de revenus

3. **Remboursements**
   - Interface pour rembourser un paiement
   - Historique des remboursements

---

## 📅 Planning estimé

### Total : ~6-8 heures

| Phase | Durée | Priorité |
|-------|-------|----------|
| 1. Configuration | 30 min | 🔴 Haute |
| 2. API Endpoints | 1h | 🔴 Haute |
| 3. Interface UI | 2h | 🔴 Haute |
| 4. Logique métier | 1h | 🔴 Haute |
| 5. Sécurité | 30 min | 🔴 Haute |
| 6. Emails | 30 min | 🟡 Moyenne |
| 7. Tests | 1h | 🟡 Moyenne |
| 8. Dashboard admin | 2h | 🟢 Basse |

---

## 🎯 Prochaines étapes

1. ✅ Créer un compte FedaPay (sandbox + production)
2. ✅ Obtenir les clés API
3. ⬜ Commencer par la Phase 1
4. ⬜ Tester en sandbox
5. ⬜ Déployer en production

---

## 📚 Documentation FedaPay

- Site officiel : https://fedapay.com
- Documentation API : https://docs.fedapay.com
- Dashboard : https://app.fedapay.com

---

## 💡 Améliorations futures

- Support de PayPal / Stripe pour international
- Abonnement avec période d'essai gratuite (14 jours)
- Codes promo / réductions
- Facturation automatique (PDF)
- Multi-devises (USD, EUR)
- Programme de parrainage avec récompenses automatiques
