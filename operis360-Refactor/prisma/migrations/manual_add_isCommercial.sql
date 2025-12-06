-- Migration manuelle: Utiliser le role 'commercial' pour les comptes commerciaux
-- À exécuter manuellement dans la base de données

-- Créer un index sur le champ role si ce n'est pas déjà fait
CREATE INDEX IF NOT EXISTS "User_role_idx" ON "User"("role");

-- Mettre à jour les comptes existants qui sont affiliés sans email vérifié comme commerciaux
UPDATE "User" 
SET "role" = 'commercial'
WHERE "isAffiliate" = true 
  AND "emailVerified" IS NULL
  AND "subscriptionStatus" = 'inactive';

-- Commentaire: Les comptes commerciaux ont role = 'commercial'
-- Ils ne peuvent pas se connecter (bloqué dans auth.ts)
-- Les autres rôles possibles sont: 'user', 'admin'
