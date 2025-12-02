-- CreateTable
CREATE TABLE "CategorieProduit" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "couleur" TEXT DEFAULT '#3B82F6',
    "icone" TEXT DEFAULT 'Tag',
    "ordre" INTEGER NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CategorieProduit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CategorieProduit_nom_key" ON "CategorieProduit"("nom");

-- CreateIndex
CREATE INDEX "CategorieProduit_created_by_idx" ON "CategorieProduit"("created_by");

-- CreateIndex
CREATE INDEX "CategorieProduit_actif_idx" ON "CategorieProduit"("actif");

-- CreateIndex
CREATE INDEX "CategorieProduit_ordre_idx" ON "CategorieProduit"("ordre");

-- AlterTable
ALTER TABLE "Produit" ADD COLUMN "categorie_id" TEXT;

-- CreateIndex
CREATE INDEX "Produit_categorie_id_idx" ON "Produit"("categorie_id");

-- AddForeignKey
ALTER TABLE "Produit" ADD CONSTRAINT "Produit_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "CategorieProduit"("id") ON DELETE SET NULL ON UPDATE CASCADE;
