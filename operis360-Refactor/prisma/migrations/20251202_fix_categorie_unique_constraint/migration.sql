-- DropIndex
DROP INDEX IF EXISTS "CategorieProduit_nom_key";

-- CreateIndex
CREATE UNIQUE INDEX "CategorieProduit_nom_created_by_key" ON "CategorieProduit"("nom", "created_by");