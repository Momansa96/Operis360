# Instructions de Migration - Rôle Commercial

## Contexte
Utilisation du champ `role` existant avec la valeur `'commercial'` pour distinguer les comptes commerciaux (créés pour le parrainage uniquement) des comptes utilisateurs normaux.

## Étapes à suivre

### 1. Arrêter le serveur de développement
```bash
# Arrêter le serveur npm run dev si il tourne
```

### 2. Exécuter la migration SQL
Connectez-vous à votre base de données PostgreSQL et exécutez le fichier :
```bash
psql -h <votre-host> -U <votre-user> -d <votre-db> -f prisma/migrations/manual_add_isCommercial.sql
```

Ou copiez-collez directement le contenu du fichier `prisma/migrations/manual_add_role_commercial.sql` dans votre interface SQL (pgAdmin, Supabase, etc.)

### 3. Générer le client Prisma
```bash
npx prisma generate
```

### 4. Redémarrer le serveur
```bash
npm run dev
```

## Vérification
Après la migration, les comptes commerciaux auront :
- `role = 'commercial'`
- `isAffiliate = true`
- `emailVerified = null`
- `subscriptionStatus = 'inactive'`

Les utilisateurs normaux (avec ou sans affiliation) auront :
- `role = 'user'` (ou 'admin')
- `isAffiliate = true/false`
- `emailVerified != null` (pour les comptes actifs)
- `subscriptionStatus = 'active' ou autre`

## Distinction visuelle
Dans l'interface de gestion des utilisateurs (`/gestion-utilisateurs`), vous verrez maintenant :
- Badge "👔 Commercial" (orange) pour les comptes commerciaux
- Badge "Affilié" (violet) pour les utilisateurs normaux avec affiliation
