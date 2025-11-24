-- ============================================================================
-- MIGRATION PRODUITS - Ajout des champs manquants
-- ============================================================================
-- Date: 2025-01-23
-- Description: Ajoute les champs actif, stock_initial, stock_minimum,
--              prix_vente_ht, tva à la table Produit
-- ============================================================================

-- 1. Ajouter le champ 'actif' (boolean, par défaut true)
ALTER TABLE "Produit"
ADD COLUMN IF NOT EXISTS "actif" BOOLEAN NOT NULL DEFAULT true;

-- 2. Ajouter le champ 'stock_initial' (quantité initiale du produit)
ALTER TABLE "Produit"
ADD COLUMN IF NOT EXISTS "stock_initial" DOUBLE PRECISION DEFAULT 0;

-- 3. Ajouter le champ 'stock_minimum' (seuil d'alerte)
ALTER TABLE "Produit"
ADD COLUMN IF NOT EXISTS "stock_minimum" DOUBLE PRECISION DEFAULT 5;

-- 4. Ajouter le champ 'prix_vente_ht' (prix de vente hors taxes)
ALTER TABLE "Produit"
ADD COLUMN IF NOT EXISTS "prix_vente_ht" DOUBLE PRECISION;

-- 5. Ajouter le champ 'tva' (taux de TVA en pourcentage)
ALTER TABLE "Produit"
ADD COLUMN IF NOT EXISTS "tva" DOUBLE PRECISION DEFAULT 18;

-- 6. Ajouter le champ 'stock' comme alias de 'stock_actuel' si nécessaire
-- (Optionnel: pour compatibilité avec le code frontend)
ALTER TABLE "Produit"
ADD COLUMN IF NOT EXISTS "stock" DOUBLE PRECISION DEFAULT 0;

-- ============================================================================
-- MIGRATION DES DONNÉES EXISTANTES
-- ============================================================================

-- Si vous avez déjà des produits, initialiser stock_initial avec stock_actuel
UPDATE "Produit"
SET "stock_initial" = COALESCE("stock_actuel", 0)
WHERE "stock_initial" IS NULL;

-- Initialiser le champ stock avec stock_actuel
UPDATE "Produit"
SET "stock" = COALESCE("stock_actuel", 0)
WHERE "stock" IS NULL OR "stock" = 0;

-- Initialiser prix_vente_ht avec prix_vente si existe
UPDATE "Produit"
SET "prix_vente_ht" = "prix_vente"
WHERE "prix_vente_ht" IS NULL AND "prix_vente" IS NOT NULL;

-- ============================================================================
-- COMMENTAIRES SUR LES COLONNES (optionnel)
-- ============================================================================

COMMENT ON COLUMN "Produit"."actif" IS 'Indique si le produit est actif dans le catalogue';
COMMENT ON COLUMN "Produit"."stock_initial" IS 'Quantité initiale du produit lors de sa création';
COMMENT ON COLUMN "Produit"."stock_minimum" IS 'Seuil d''alerte pour le stock faible';
COMMENT ON COLUMN "Produit"."prix_vente_ht" IS 'Prix de vente hors taxes';
COMMENT ON COLUMN "Produit"."tva" IS 'Taux de TVA en pourcentage (ex: 18 pour 18%)';
COMMENT ON COLUMN "Produit"."stock" IS 'Stock actuel du produit';

-- ============================================================================
-- INDEX POUR PERFORMANCES (optionnel mais recommandé)
-- ============================================================================

-- Index sur le champ actif pour filtrer rapidement les produits actifs
CREATE INDEX IF NOT EXISTS "Produit_actif_idx" ON "Produit"("actif");

-- Index composé sur created_by et actif (requêtes fréquentes)
CREATE INDEX IF NOT EXISTS "Produit_created_by_actif_idx" ON "Produit"("created_by", "actif");

-- ============================================================================
-- VÉRIFICATION
-- ============================================================================

-- Afficher la structure de la table pour vérifier
-- SELECT column_name, data_type, column_default, is_nullable
-- FROM information_schema.columns
-- WHERE table_name = 'Produit'
-- ORDER BY ordinal_position;

-- ============================================================================
-- FIN DE LA MIGRATION
-- ============================================================================
