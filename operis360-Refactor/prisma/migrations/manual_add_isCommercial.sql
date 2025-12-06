-- Migration manuelle: Ajouter le champ isCommercial à la table User
-- À exécuter manuellement dans la base de données

-- Ajouter la colonne isCommercial
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isCommercial" BOOLEAN NOT NULL DEFAULT false;

-- Créer l'index sur isCommercial
CREATE INDEX IF NOT EXISTS "User_isCommercial_idx" ON "User"("isCommercial");

-- Mettre à jour les comptes existants qui sont affiliés sans email vérifié comme commerciaux
UPDATE "User" 
SET "isCommercial" = true 
WHERE "isAffiliate" = true 
  AND "emailVerified" IS NULL
  AND "subscriptionStatus" = 'inactive';

-- Commentaire: Les comptes commerciaux sont ceux créés pour le parrainage uniquement
-- Ils ne peuvent pas se connecter (pas d'email vérifié, statut inactive)
