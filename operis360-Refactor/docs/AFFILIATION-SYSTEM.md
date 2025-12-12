# Système d'Affiliation

## Vue d'ensemble

Un système d'affiliation simple a été implémenté permettant aux utilisateurs de parrainer de nouveaux utilisateurs.

## Architecture

### Modèle de données

**Modifications au modèle User:**
- `isAffiliate` (Boolean, default: false) : Indique si l'utilisateur peut parrainer (commercial, partenaire, etc.)
- `referralCode` (String, unique) : Code de parrainage unique généré automatiquement
- `referredById` (String) : ID du parrain
- Relation `referredBy` : Lien vers le parrain
- Relation `referrals` : Liste des filleuls

**Nouveau modèle Referral:**
- `id` : Identifiant unique
- `referrerId` : ID du parrain
- `referredId` : ID du filleul (unique - un filleul ne peut avoir qu'un parrain)
- `status` : pending / converted / credited
- `convertedAt` : Date de conversion (souscription)
- `creditedAt` : Date d'attribution du crédit
- `creditAmount` : Montant du crédit attribué
- `createdAt` : Date de création

## Restriction d'accès

### Qui peut parrainer ?

Le système d'affiliation est **réservé aux utilisateurs autorisés** uniquement :
- Commerciaux
- Partenaires
- Utilisateurs spécifiquement activés par un administrateur

### Activation d'un affilié

Pour activer l'accès au programme d'affiliation pour un utilisateur, l'administrateur dispose de **deux méthodes** :

#### Méthode 1 : Via le Dashboard Admin (Recommandé)

1. Se connecter en tant qu'administrateur
2. Accéder à **Gestion Utilisateurs** dans le menu Administration
3. Cliquer sur l'icône 🔗 (Share2) à côté de l'utilisateur souhaité
4. Le statut s'affiche avec un badge violet "Affilié"
5. Les statistiques d'affiliation apparaissent automatiquement :
   - **Filleuls inscrits** : Nombre total de personnes parrainées
   - **Filleuls actifs** : Nombre de filleuls avec abonnement activé
   - **En attente** : Nombre de filleuls non encore activés
6. Cliquer à nouveau sur l'icône 🔗 pour retirer le statut

#### Méthode 2 : Via SQL (Alternative)

```sql
UPDATE "User" SET "isAffiliate" = true WHERE email = 'commercial@example.com';
```

### Comportement pour les non-affiliés

- Le menu "Affiliation" n'apparaît **pas** dans la barre latérale
- L'accès direct à `/affiliation` affiche un message d'accès refusé
- L'API `/api/affiliation/code` retourne une erreur 403 (Forbidden)

## Flux utilisateur

### 1. Génération du code de parrainage

- L'utilisateur affilié (`isAffiliate: true`) accède à `/affiliation`
- Le système vérifie le statut d'affilié
- Si pas de code, un code unique au format `REF-XXXXXX` est généré
- Le code et le lien de parrainage sont affichés

### 2. Inscription avec code de parrainage

- Un nouveau utilisateur s'inscrit via `/signup?ref=REF-XXXXXX`
- Le système vérifie le code de parrainage
- Si valide, le `referredById` est enregistré sur le nouvel utilisateur
- Une entrée `Referral` est créée avec le statut "pending"

### 3. Conversion

- Quand l'admin active le compte du filleul (via `/api/admin/users`)
- Le statut du `Referral` passe de "pending" à "converted"
- La date `convertedAt` est enregistrée

### 4. Attribution du crédit (manuel)

- L'admin vérifie en base de données les referrals "converted"
- Il attribue manuellement le crédit au parrain
- Il met à jour le statut à "credited" et remplit `creditedAt` et `creditAmount`

## Points d'entrée API

### GET /api/admin/users

Récupère la liste complète des utilisateurs avec leurs statistiques d'affiliation.

**Réponse:**
```json
{
  "users": [
    {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isAffiliate": true,
      "referralCode": "REF-ABC123",
      "subscriptionStatus": "active",
      "affiliateStats": {
        "totalReferrals": 5,
        "activeReferrals": 3,
        "pendingReferrals": 2
      },
      ...
    }
  ]
}
```

**Note:** Les statistiques d'affiliation (`affiliateStats`) ne sont disponibles que pour les utilisateurs affiliés (`isAffiliate: true`).

### GET /api/affiliation/code

Récupère ou génère le code d'affiliation de l'utilisateur connecté.

**Réponse (succès):**
```json
{
  "referralCode": "REF-ABC123",
  "referralLink": "https://app.com/signup?ref=REF-ABC123",
  "stats": {
    "total": 5,
    "pending": 2,
    "converted": 2,
    "credited": 1
  }
}
```

**Réponse (non-affilié - 403):**
```json
{
  "error": "Accès refusé",
  "message": "Vous n'avez pas accès au programme d'affiliation. Contactez un administrateur pour devenir affilié."
}
```

### POST /api/auth/signup

Inscription avec support du code de parrainage.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "referralCode": "REF-ABC123"
}
```

### POST /api/admin/users

Actions disponibles :
- **`activate`** : Active le compte et marque les conversions d'affiliation
- **`deactivate`** : Désactive le compte
- **`toggleAffiliate`** : Active/désactive le statut d'affilié pour un utilisateur
- **`migrateAll`** : Active tous les comptes en attente

**Exemple - Toggle Affiliate:**
```json
{
  "action": "toggleAffiliate",
  "userId": "user_id",
  "data": {}
}
```

**Réponse:**
```json
{
  "success": true,
  "user": { ... },
  "message": "Utilisateur activé comme affilié"
}
```

## Pages

### /affiliation

Page d'affiliation de l'utilisateur affichant:
- Son code de parrainage
- Le lien à partager
- Statistiques (total, en attente, convertis)
- Instructions d'utilisation

## Gestion manuelle des crédits

Pour attribuer les crédits manuellement, l'admin doit:

1. Se connecter à la base de données
2. Lister les referrals convertis:

```sql
SELECT 
  r.id,
  r.referrerId,
  r.referredId,
  r.convertedAt,
  u1.name as referrer_name,
  u1.email as referrer_email,
  u2.name as referred_name,
  u2.email as referred_email
FROM "Referral" r
JOIN "User" u1 ON r.referrerId = u1.id
JOIN "User" u2 ON r.referredId = u2.id
WHERE r.status = 'converted'
ORDER BY r.convertedAt DESC;
```

3. Mettre à jour le statut après attribution:

```sql
UPDATE "Referral"
SET 
  status = 'credited',
  creditedAt = NOW(),
  creditAmount = 1000
WHERE id = 'referral_id';
```

## Améliorations futures possibles

- Dashboard admin pour gérer les crédits
- Système de récompense automatique
- Notifications email lors des conversions
- Historique des gains pour chaque parrain
- Niveaux de parrainage (bonus pour X filleuls)

## Sécurité

- Les codes sont uniques et générés aléatoirement
- Les codes sont insensibles à la casse lors de la validation
- Un filleul ne peut être associé qu'à un seul parrain
- Seuls les admins peuvent activer les comptes et déclencher les conversions
