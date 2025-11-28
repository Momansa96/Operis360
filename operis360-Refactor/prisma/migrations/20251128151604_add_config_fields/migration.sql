-- AlterTable
ALTER TABLE "Configuration" ADD COLUMN     "ifu" TEXT,
ADD COLUMN     "pays" TEXT,
ADD COLUMN     "rccm" TEXT,
ADD COLUMN     "seuil_alerte_stock" INTEGER DEFAULT 5;
