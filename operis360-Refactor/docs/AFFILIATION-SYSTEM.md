# Système d'Affiliation

## Vue d'ensemble

Un système d'affiliation simple a été implémenté permettant aux utilisateurs de parrainer de nouveaux utilisateurs.

## Architecture

### Modèle de données

**Modifications au modèle User:**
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

## Flux utilisateur

### 1. Génération du code de parrainage

- L'utilisateur accède à `/affiliation`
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

### GET /api/affiliation/code

Récupère ou génère le code d'affiliation de l'utilisateur connecté.

**Réponse:**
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

Action "activate" : Active le compte et marque les conversions.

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
