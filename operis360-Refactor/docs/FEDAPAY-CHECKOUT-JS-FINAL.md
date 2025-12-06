# Intégration FedaPay Checkout.js - Documentation Finale

## Vue d'ensemble

Cette documentation décrit l'intégration finale de **FedaPay Checkout.js** dans Operis360 pour gérer les paiements d'abonnement.

### Approche choisie : Checkout.js (CDN)

Nous utilisons la méthode officielle **Checkout.js** de FedaPay, qui est :
- ✅ Simple à intégrer
- ✅ Sécurisée (PCI-DSS compliant)
- ✅ Avec modal intégrée (bonne UX)
- ✅ Supporte Mobile Money et Cartes bancaires

Documentation officielle : https://docs.fedapay.com/introduction/fr/checkoutjs-fr

## Architecture

### 1. Flux de paiement

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FLUX DE PAIEMENT                             │
└─────────────────────────────────────────────────────────────────────┘

1. Utilisateur clique sur "Procéder au paiement" (/checkout)
   │
   ├─> API: POST /api/payment/create-checkout
   │   └─> Crée une transaction en DB (status: pending)
   │   └─> Retourne: { transactionId, amount, publicKey }
   │
2. Client: Ouvre la modal FedaPay avec FedaPay.init()
   │
   ├─> Utilisateur paie via Mobile Money/Carte
   │
3. Callback: onComplete() est appelé par FedaPay
   │
   ├─> Si paiement réussi (CHECKOUT_COMPLETED):
   │   │
   │   ├─> API: POST /api/payment/update-transaction
   │   │   └─> Sauvegarde fedapayTransactionId et fedapayReference
   │   │   └─> Active l'abonnement si status = "approved"
   │   │
   │   └─> Redirection vers /payment-success?transaction_id=XXX
   │
4. Page /payment-success
   │
   ├─> Polling: Vérifie le statut toutes les 5s (max 100s)
   │   └─> API: GET /api/payment/transaction/[id]
   │
   ├─> Si status = "completed" → Affiche succès + redirection dashboard
   ├─> Si status = "pending" → Affiche en attente
   └─> Si status = "failed" → Affiche erreur + bouton réessayer
```

### 2. Webhook FedaPay (optionnel)

Le webhook FedaPay (`POST /api/payment/webhook`) est configuré mais **pas strictement nécessaire** avec Checkout.js, car :
- Le callback `onComplete()` met déjà à jour la transaction
- Le webhook sert de **backup** pour les cas où le callback échoue

## Fichiers modifiés/créés

### Configuration
- `example.env` : Variables d'environnement FedaPay
- `src/lib/fedapay.ts` : Configuration et helpers FedaPay
- `prisma/schema.prisma` : Modèle Transaction

### API Routes
- `app/api/payment/create-checkout/route.ts` : Créer une transaction
- `app/api/payment/update-transaction/route.ts` : Mettre à jour après paiement
- `app/api/payment/transaction/[id]/route.ts` : Récupérer une transaction
- `app/api/payment/webhook/route.ts` : Webhook FedaPay (backup)
- `app/api/payment/history/route.ts` : Historique des transactions

### Pages & Composants
- `app/checkout/page.tsx` : Page de paiement
- `src/views/Checkout.jsx` : Vue checkout avec FedaPay
- `app/payment-success/page.tsx` : Page de succès
- `src/views/PaymentSuccess.jsx` : Vue de succès avec polling
- `app/pending-activation/page.tsx` : Page d'attente

### Layout
- `app/layout.tsx` : Inclut le CDN FedaPay

## Variables d'environnement

```env
# FedaPay - Configuration complète
FEDAPAY_API_KEY=sk_sandbox_xxx                    # Clé privée (webhook)
NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY=pk_sandbox_xxx     # Clé publique (client)
FEDAPAY_WEBHOOK_SECRET=wh_sandbox_xxx             # Secret webhook
FEDAPAY_MODE=sandbox                              # sandbox | live
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Plan d'abonnement

### Plan "Fixed" (Unique)
- **Montant** : 24 000 FCFA
- **Durée** : 12 mois
- **Accès** : Complet à toutes les fonctionnalités

Configuration dans `src/lib/fedapay.ts` :
```typescript
export const PLANS = {
  fixed: {
    id: 'fixed',
    name: 'Abonnement 12 mois',
    amount: 24000,
    currency: 'XOF',
    duration: 12,
  },
};
```

## États des transactions

| Statut | Description | Action utilisateur |
|--------|-------------|-------------------|
| `pending` | Transaction créée, en attente de paiement | Attendre confirmation |
| `completed` | Paiement réussi, abonnement activé | Accéder au dashboard |
| `failed` | Paiement échoué ou refusé | Réessayer le paiement |

## Code clés

### 1. Initialisation FedaPay (Checkout.jsx)

```javascript
const widget = window.FedaPay.init({
  public_key: data.publicKey,
  transaction: {
    amount: data.amount,
    description: 'Abonnement Operis360 - 12 mois',
  },
  customer: {
    email: user?.email,
    firstname: user?.name?.split(' ')[0] || 'Utilisateur',
    lastname: user?.name?.split(' ').slice(1).join(' ') || '',
  },
  onComplete: async function(resp) {
    if (resp.reason === window.FedaPay.CHECKOUT_COMPLETED) {
      // Sauvegarder les infos FedaPay
      await fetch('/api/payment/update-transaction', {
        method: 'POST',
        body: JSON.stringify({
          transactionId: data.transactionId,
          fedapayTransactionId: resp.transaction.id,
          fedapayReference: resp.transaction.reference,
          status: resp.transaction.status,
        }),
      });
      
      // Redirection
      router.push(`/payment-success?transaction_id=${data.transactionId}`);
    }
  }
});

widget.open();
```

### 2. Polling de statut (PaymentSuccess.jsx)

```javascript
useEffect(() => {
  const checkTransactionStatus = async () => {
    const response = await fetch(`/api/payment/transaction/${transactionId}`);
    const data = await response.json();
    
    if (data.status === 'completed') {
      await update(); // Rafraîchir session
      setChecking(false);
    }
  };

  // Vérifier toutes les 5 secondes
  const interval = setInterval(checkTransactionStatus, 5000);
  return () => clearInterval(interval);
}, [transactionId]);
```

## Tests

### Données de test (Sandbox)

Pour tester les paiements en mode sandbox :

**Mobile Money (MTN, Moov, TMoney)**
- Numéro : `+22997000001`
- Code OTP : `123456`

**Carte bancaire**
- Numéro : `4000000000000002`
- Date : n'importe quelle date future
- CVV : `123`

## Déploiement en production

### Étapes

1. **Créer un compte FedaPay Live**
   - https://dashboard.fedapay.com

2. **Obtenir les clés de production**
   - Clé publique : `pk_live_xxx`
   - Clé privée : `sk_live_xxx`
   - Secret webhook : `wh_live_xxx`

3. **Mettre à jour les variables d'environnement**
   ```env
   FEDAPAY_API_KEY=sk_live_xxx
   NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY=pk_live_xxx
   FEDAPAY_WEBHOOK_SECRET=wh_live_xxx
   FEDAPAY_MODE=live
   NEXT_PUBLIC_APP_URL=https://votre-domaine.com
   ```

4. **Autoriser votre domaine dans FedaPay**
   - Tableau de bord FedaPay > Photo de profil > Applications
   - Ajouter votre domaine : `votre-domaine.com`
   - Cliquer sur "Autoriser"

5. **Configurer le webhook FedaPay**
   - Tableau de bord FedaPay > Webhooks
   - URL : `https://votre-domaine.com/api/payment/webhook`
   - Événements : `transaction.approved`, `transaction.canceled`, `transaction.declined`

## Sécurité

### Vérifications implémentées

1. ✅ **Authentification** : Toutes les API routes vérifient l'authentification
2. ✅ **Ownership** : Vérification que la transaction appartient à l'utilisateur
3. ✅ **HMAC Signature** : Vérification de la signature du webhook
4. ✅ **Variables serveur** : Clés API privées uniquement côté serveur
5. ✅ **Variables client** : Seule la clé publique est exposée au client

## Résolution de problèmes

### Modal FedaPay ne s'ouvre pas

**Cause** : CDN non chargé ou clé publique invalide

**Solution** :
1. Vérifier que le CDN est chargé : `console.log(window.FedaPay)`
2. Vérifier la clé publique dans `.env`
3. Rafraîchir la page

### Transaction en "pending" indéfiniment

**Cause** : Webhook non reçu ou callback non appelé

**Solution** :
1. La page `/payment-success` fait du polling automatique
2. Attendre jusqu'à 100 secondes
3. Si toujours pending, vérifier les logs serveur
4. Manuellement activer via SQL si nécessaire

### Compte non activé après paiement

**Cause** : Endpoint `update-transaction` non appelé ou erreur

**Solution** :
1. Vérifier les logs console client : `Callback FedaPay reçu`
2. Vérifier les logs serveur : `Abonnement activé pour l'utilisateur`
3. Rafraîchir la session : bouton "Vérifier le statut du compte" sur `/pending-activation`

## Support

Pour toute question sur FedaPay :
- Documentation : https://docs.fedapay.com
- Support : [email protected]
- Téléphone : +229 XX XX XX XX

## Changelog

### v1.0.0 (Date actuelle)
- ✅ Intégration FedaPay Checkout.js (CDN)
- ✅ Plan d'abonnement fixe : 24 000 FCFA / 12 mois
- ✅ Activation automatique après paiement
- ✅ Page de succès avec polling intelligent
- ✅ Webhook FedaPay (backup)
- ✅ Historique des transactions
- ✅ Tests sandbox fonctionnels

