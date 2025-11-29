-- Migration pour ajouter les champs d'abonnement à la table User
-- À exécuter sur Supabase

-- 1. Ajouter les colonnes d'abonnement
ALTER TABLE "User"
ADD COLUMN IF NOT EXISTS "subscriptionStatus" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS "subscriptionPlan" TEXT,
ADD COLUMN IF NOT EXISTS "subscriptionDate" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "subscriptionExpiry" TIMESTAMP(3);

-- 2. Créer un index sur subscriptionStatus pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS "User_subscriptionStatus_idx" ON "User"("subscriptionStatus");

-- 3. Mettre à jour les utilisateurs existants
-- Les utilisateurs avec role 'admin' passent à 'active'
UPDATE "User"
SET "subscriptionStatus" = 'active',
    "subscriptionPlan" = 'enterprise',
    "subscriptionDate" = NOW()
WHERE role = 'admin';

-- Les autres utilisateurs restent en 'pending' (déjà la valeur par défaut)
-- Si vous voulez activer tous les utilisateurs existants, décommentez la ligne suivante:
-- UPDATE "User" SET "subscriptionStatus" = 'active', "subscriptionPlan" = 'basic', "subscriptionDate" = NOW() WHERE role = 'user';

-- 4. Vérifier les modifications
SELECT id, email, role, "subscriptionStatus", "subscriptionPlan", "subscriptionDate"
FROM "User"
ORDER BY "createdAt" DESC;
