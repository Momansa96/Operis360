# Configuration FedaPay avec CDN (Client-Side)

## 🎯 Architecture simplifiée

Le système utilise maintenant le **CDN FedaPay** côté client pour une intégration plus simple :
- **Pas de SDK côté serveur** (plus de dépendances complexes)
- **Modal de paiement** intégrée dans la page (pas de redirection)
- **Meilleure UX** (l'utilisateur reste sur votre site)
- **Webhook** pour la validation côté serveur

---

## 📦 Ce qui a été implémenté

### 1. CDN FedaPay chargé dans `app/layout.tsx`
```tsx
<script src="https://cdn.fedapay.com/checkout.js?v=1.1.7" async></script>
```

### 2. Initialisation côté client dans `src/views/Checkout.jsx`
```javascript
window.FedaPay.init({
  public_key: 'pk_sandbox_xxx',
  transaction: {
    amount: 24000,
    description: 'Abonnement Operis360 - 12 mois',
  },
  customer: {
    firstname: 'Jean',
    lastname: 'Dupont',
    email: 'jean@example.com',
  },
  onComplete(transaction) {
    // Paiement réussi
    router.push('/payment-success');
  },
  onError(error) {
    // Erreur de paiement
    toast.error('Erreur lors du paiement');
  },
});
```

### 3. API simplifiée `POST /api/payment/create-checkout`
- Crée juste une transaction en base de données
- Retourne les infos pour le client (montant, clé publique)
- Plus besoin de créer une transaction FedaPay côté serveur

### 4. Webhook `POST /api/payment/webhook`
- Reçoit les notifications de FedaPay
- Vérifie la signature HMAC
- Active l'abonnement automatiquement
- Met à jour la transaction en base

---

## 🔧 Configuration (5 minutes)

### Étape 1 : Créer un compte FedaPay Sandbox

1. Va sur https://app.fedapay.com/signup
2. Crée ton compte de test
3. Confirme ton email

### Étape 2 : Obtenir la clé publique

1. Connecte-toi au dashboard FedaPay
2. Va dans **Developers** → **API Keys**
3. Copie la **Public Key** (commence par `pk_sandbox_...`)

### Étape 3 : Configurer le Webhook

1. Dans le dashboard, va dans **Developers** → **Webhooks**
2. Ajoute l'URL : `http://localhost:3000/api/payment/webhook`
   - **En production** : `https://votredomaine.com/api/payment/webhook`
   - **En développement local** : Utilise [ngrok](https://ngrok.com/) pour exposer ton serveur
3. Copie le **Webhook Secret** (commence par `whsec_...`)

### Étape 4 : Configurer `.env`

Crée ou modifie le fichier `.env` à la racine du projet :

```env
# FedaPay Configuration
NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY=pk_sandbox_VOTRE_CLE_ICI
FEDAPAY_WEBHOOK_SECRET=whsec_VOTRE_SECRET_ICI
FEDAPAY_MODE=sandbox

# URL de l'application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**⚠️ Important** : 
- `NEXT_PUBLIC_*` sont visibles côté client (c'est normal pour la clé publique)
- `FEDAPAY_WEBHOOK_SECRET` est uniquement côté serveur (sécurisé)

### Étape 5 : Redémarrer le serveur

```bash
# Arrête le serveur (Ctrl+C)
npm run dev
```

---

## 🧪 Tester le paiement

### 1. Aller sur `/checkout`

```
http://localhost:3000/checkout
```

### 2. Cliquer sur "Procéder au paiement"

Une modal FedaPay s'ouvre directement sur la page (pas de redirection) :

![Modal FedaPay](https://docs.fedapay.com/assets/checkout-modal.png)

### 3. Utiliser les données de test

#### Mobile Money (Sandbox)
- **Numéro** : `+22997000001` (ou tout numéro valide)
- **Code OTP** : `123456`

#### Carte bancaire (Sandbox)
- **Numéro** : `4111111111111111`
- **Expiration** : N'importe quelle date future (ex: 12/25)
- **CVV** : `123`

### 4. Vérifier l'activation

Après paiement réussi :
1. Tu devrais voir un message "Paiement réussi !"
2. Redirection vers `/payment-success`
3. Le webhook est appelé automatiquement par FedaPay
4. Ton compte passe en `subscriptionStatus: "active"`

---

## 🔄 Flux complet

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Utilisateur clique "Procéder au paiement"                │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. API crée transaction en DB (status: pending)             │
│    POST /api/payment/create-checkout                         │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. FedaPay.init() ouvre la modal de paiement                │
│    (Modal s'affiche sur la page, pas de redirection)        │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Utilisateur paie via Mobile Money ou Carte               │
│    - MTN, Moov, TMoney, Visa, Mastercard                    │
└────────────────────────────┬────────────────────────────────┘
                             │
                     ┌───────┴──────┐
                     │              │
                ┌────▼────┐    ┌───▼────┐
                │ Succès  │    │ Échec  │
                └────┬────┘    └───┬────┘
                     │             │
                     ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│ 5a. Callback onComplete()      5b. Callback onError()       │
│     - Message de succès            - Message d'erreur       │
│     - Redirection /payment-success - Réessayer              │
└────────────────────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Webhook FedaPay appelé (en arrière-plan)                 │
│    POST /api/payment/webhook                                 │
│    - Vérifie signature HMAC                                  │
│    - Active subscriptionStatus = "active"                    │
│    - Met à jour subscriptionExpiry = +12 mois                │
│    - Transaction status = "completed"                        │
│    - Envoie email de confirmation                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 🐛 Dépannage

### Problème : Modal ne s'ouvre pas

**Cause** : Le script CDN FedaPay n'est pas chargé

**Solution** :
```javascript
// Vérifie dans la console du navigateur
console.log(typeof window.FedaPay); // Devrait afficher "object"
```

Si `undefined`, rafraîchis la page ou vérifie que le script est bien chargé dans `app/layout.tsx`.

### Problème : Webhook non reçu en local

**Cause** : FedaPay ne peut pas accéder à `localhost`

**Solution** : Utilise ngrok pour exposer ton serveur

```bash
# Installe ngrok
npm install -g ngrok

# Expose le port 3000
ngrok http 3000

# Tu obtiendras une URL comme: https://abc123.ngrok.io
# Configure cette URL dans FedaPay : https://abc123.ngrok.io/api/payment/webhook
```

### Problème : Signature webhook invalide

**Cause** : Le secret webhook est incorrect

**Solutions** :
1. Vérifie que `FEDAPAY_WEBHOOK_SECRET` dans `.env` correspond au secret du dashboard FedaPay
2. Redémarre le serveur après modification du `.env`
3. Vérifie les logs du serveur pour voir les détails de l'erreur

### Problème : Transaction créée mais pas activée

**Cause** : Le webhook n'a pas été appelé ou a échoué

**Solutions** :
1. Vérifie les logs du webhook dans le dashboard FedaPay
2. Active manuellement en SQL :
```sql
UPDATE "User" 
SET subscriptionStatus = 'active',
    subscriptionExpiry = NOW() + INTERVAL '12 months'
WHERE email = 'user@example.com';

UPDATE "Transaction"
SET status = 'completed', 
    completedAt = NOW()
WHERE id = 'TRANSACTION_ID';
```

---

## 📊 Vérification en base de données

### Voir les transactions

```sql
SELECT 
  t.id,
  t.amount,
  t.status,
  t.subscriptionPlan,
  t.createdAt,
  t.completedAt,
  u.email,
  u.subscriptionStatus
FROM "Transaction" t
JOIN "User" u ON t.userId = u.id
ORDER BY t.createdAt DESC
LIMIT 10;
```

### Voir les utilisateurs actifs

```sql
SELECT 
  email,
  subscriptionStatus,
  subscriptionDate,
  subscriptionExpiry,
  createdAt
FROM "User"
WHERE subscriptionStatus = 'active'
ORDER BY subscriptionDate DESC;
```

---

## 🚀 Passer en production

### 1. Activer le compte FedaPay en production
- Vérifier ton identité sur FedaPay
- Passer en mode "Live"

### 2. Obtenir les clés de production
- Public Key : `pk_live_xxx`
- Webhook Secret : `whsec_xxx` (nouveau secret)

### 3. Mettre à jour `.env`

```env
NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY=pk_live_VOTRE_CLE_PROD
FEDAPAY_WEBHOOK_SECRET=whsec_VOTRE_SECRET_PROD
FEDAPAY_MODE=live
NEXT_PUBLIC_APP_URL=https://votredomaine.com
```

### 4. Configurer le webhook en production
- URL : `https://votredomaine.com/api/payment/webhook`
- Vérifier que le serveur est accessible depuis internet

### 5. Tester avec de vraies transactions
- Utilise de vrais numéros de téléphone
- Fais des petits tests (100 FCFA) avant la mise en production complète

---

## 💡 Avantages de cette approche

✅ **Simple** : Pas de SDK côté serveur, juste le CDN
✅ **UX améliorée** : Modal dans la page, pas de redirection
✅ **Sécurisé** : Webhook avec vérification HMAC
✅ **Fiable** : Validation côté serveur garantie
✅ **Facile à tester** : Mode sandbox avec numéros de test
✅ **Peu de configuration** : Seulement la clé publique et le webhook secret

---

## 📞 Support

- Documentation FedaPay : https://docs.fedapay.com
- Support FedaPay : support@fedapay.com
- Dashboard : https://app.fedapay.com

**Bon paiement ! 💳🚀**
