# Activation manuelle d'un compte

En attendant l'intégration du module de paiement automatique, voici comment activer manuellement un compte utilisateur.

## Prérequis
- Accès à la base de données Supabase
- L'utilisateur doit avoir créé son compte sur la plateforme

## Étapes

### 1. Exécuter la migration SQL (une seule fois)

Si vous n'avez pas encore exécuté la migration, connectez-vous à Supabase et exécutez le contenu du fichier `migration-subscription.sql`.

### 2. Activer un compte spécifique

Connectez-vous à votre base de données Supabase et exécutez la requête suivante :

```sql
-- Remplacez 'email@example.com' par l'email de l'utilisateur
UPDATE "User"
SET
  "subscriptionStatus" = 'active',
  "subscriptionPlan" = 'annual',
  "subscriptionDate" = NOW(),
  "subscriptionExpiry" = NOW() + INTERVAL '1 year'
WHERE email = 'email@example.com';
```

### 3. Vérifier l'activation

```sql
-- Vérifier que le compte a bien été activé
SELECT
  id,
  email,
  name,
  role,
  "subscriptionStatus",
  "subscriptionPlan",
  "subscriptionDate",
  "subscriptionExpiry"
FROM "User"
WHERE email = 'email@example.com';
```

### 4. Résultat attendu

Après l'exécution de la requête :
- `subscriptionStatus` = `'active'`
- `subscriptionPlan` = `'annual'`
- `subscriptionDate` = Date actuelle
- `subscriptionExpiry` = Date actuelle + 1 an

L'utilisateur pourra immédiatement :
- Se reconnecter et accéder au tableau de bord
- Utiliser toutes les fonctionnalités de la plateforme
- Le menu ne sera plus grisé

## Désactiver un compte

```sql
UPDATE "User"
SET "subscriptionStatus" = 'suspended'
WHERE email = 'email@example.com';
```

## Prolonger un abonnement

```sql
UPDATE "User"
SET "subscriptionExpiry" = "subscriptionExpiry" + INTERVAL '1 year'
WHERE email = 'email@example.com';
```

## Lister tous les comptes en attente

```sql
SELECT
  id,
  email,
  name,
  "subscriptionStatus",
  "createdAt"
FROM "User"
WHERE "subscriptionStatus" = 'pending'
ORDER BY "createdAt" DESC;
```

## Lister tous les comptes actifs

```sql
SELECT
  id,
  email,
  name,
  "subscriptionPlan",
  "subscriptionDate",
  "subscriptionExpiry"
FROM "User"
WHERE "subscriptionStatus" = 'active'
ORDER BY "subscriptionDate" DESC;
```

## Automatisation future

Une fois le module de paiement intégré (FedaPay, Stripe, etc.), ces étapes seront automatiques :

1. Utilisateur paie via la page `/checkout`
2. Webhook de paiement déclenché
3. API route met à jour automatiquement le statut
4. Utilisateur redirigé vers `/payment-success` avec compte actif
