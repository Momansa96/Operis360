-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nom" TEXT NOT NULL,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Produit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "prix_vente" REAL,
    "prix_achat" REAL,
    "categorie" TEXT,
    "unite" TEXT,
    "stock_actuel" REAL DEFAULT 0,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Fournisseur" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nom" TEXT NOT NULL,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Facture" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "numero" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "date_emission" DATETIME NOT NULL,
    "date_echeance" DATETIME,
    "montant_total" REAL NOT NULL,
    "montant_paye" REAL DEFAULT 0,
    "statut" TEXT NOT NULL,
    "notes" TEXT,
    "items" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "Facture_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Devis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "numero" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "date_emission" DATETIME NOT NULL,
    "date_validite" DATETIME,
    "montant_total" REAL NOT NULL,
    "statut" TEXT NOT NULL,
    "notes" TEXT,
    "items" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "Devis_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Paiement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "facture_id" TEXT NOT NULL,
    "montant" REAL NOT NULL,
    "date_paiement" DATETIME NOT NULL,
    "mode_paiement" TEXT NOT NULL,
    "reference" TEXT,
    "notes" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "Paiement_facture_id_fkey" FOREIGN KEY ("facture_id") REFERENCES "Facture" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Depense" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "libelle" TEXT NOT NULL,
    "montant" REAL NOT NULL,
    "categorie" TEXT,
    "date" DATETIME NOT NULL,
    "mode_paiement" TEXT,
    "notes" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AchatFournisseur" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fournisseur_id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "date_achat" DATETIME NOT NULL,
    "montant_total" REAL NOT NULL,
    "statut" TEXT NOT NULL,
    "items" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "AchatFournisseur_fournisseur_id_fkey" FOREIGN KEY ("fournisseur_id") REFERENCES "Fournisseur" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaiementFournisseur" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "achat_id" TEXT NOT NULL,
    "montant" REAL NOT NULL,
    "date_paiement" DATETIME NOT NULL,
    "mode_paiement" TEXT NOT NULL,
    "reference" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "PaiementFournisseur_achat_id_fkey" FOREIGN KEY ("achat_id") REFERENCES "AchatFournisseur" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Configuration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cle" TEXT NOT NULL,
    "nom_entreprise" TEXT,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "logo_url" TEXT,
    "devise" TEXT DEFAULT 'FCFA',
    "tva" REAL DEFAULT 0,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Emprunt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "libelle" TEXT NOT NULL,
    "montant_initial" REAL NOT NULL,
    "montant_restant" REAL NOT NULL,
    "taux_interet" REAL,
    "duree_mois" INTEGER,
    "date_debut" DATETIME NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MouvementStock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "produit_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "quantite" REAL NOT NULL,
    "date" DATETIME NOT NULL,
    "motif" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "MouvementStock_produit_id_fkey" FOREIGN KEY ("produit_id") REFERENCES "Produit" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Client_created_by_idx" ON "Client"("created_by");

-- CreateIndex
CREATE INDEX "Client_nom_idx" ON "Client"("nom");

-- CreateIndex
CREATE INDEX "Produit_created_by_idx" ON "Produit"("created_by");

-- CreateIndex
CREATE INDEX "Produit_nom_idx" ON "Produit"("nom");

-- CreateIndex
CREATE INDEX "Produit_categorie_idx" ON "Produit"("categorie");

-- CreateIndex
CREATE INDEX "Fournisseur_created_by_idx" ON "Fournisseur"("created_by");

-- CreateIndex
CREATE INDEX "Fournisseur_nom_idx" ON "Fournisseur"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "Facture_numero_key" ON "Facture"("numero");

-- CreateIndex
CREATE INDEX "Facture_client_id_idx" ON "Facture"("client_id");

-- CreateIndex
CREATE INDEX "Facture_created_by_idx" ON "Facture"("created_by");

-- CreateIndex
CREATE INDEX "Facture_numero_idx" ON "Facture"("numero");

-- CreateIndex
CREATE INDEX "Facture_statut_idx" ON "Facture"("statut");

-- CreateIndex
CREATE UNIQUE INDEX "Devis_numero_key" ON "Devis"("numero");

-- CreateIndex
CREATE INDEX "Devis_client_id_idx" ON "Devis"("client_id");

-- CreateIndex
CREATE INDEX "Devis_created_by_idx" ON "Devis"("created_by");

-- CreateIndex
CREATE INDEX "Devis_numero_idx" ON "Devis"("numero");

-- CreateIndex
CREATE INDEX "Devis_statut_idx" ON "Devis"("statut");

-- CreateIndex
CREATE INDEX "Paiement_facture_id_idx" ON "Paiement"("facture_id");

-- CreateIndex
CREATE INDEX "Paiement_created_by_idx" ON "Paiement"("created_by");

-- CreateIndex
CREATE INDEX "Paiement_date_paiement_idx" ON "Paiement"("date_paiement");

-- CreateIndex
CREATE INDEX "Depense_created_by_idx" ON "Depense"("created_by");

-- CreateIndex
CREATE INDEX "Depense_categorie_idx" ON "Depense"("categorie");

-- CreateIndex
CREATE INDEX "Depense_date_idx" ON "Depense"("date");

-- CreateIndex
CREATE UNIQUE INDEX "AchatFournisseur_numero_key" ON "AchatFournisseur"("numero");

-- CreateIndex
CREATE INDEX "AchatFournisseur_fournisseur_id_idx" ON "AchatFournisseur"("fournisseur_id");

-- CreateIndex
CREATE INDEX "AchatFournisseur_created_by_idx" ON "AchatFournisseur"("created_by");

-- CreateIndex
CREATE INDEX "AchatFournisseur_numero_idx" ON "AchatFournisseur"("numero");

-- CreateIndex
CREATE INDEX "AchatFournisseur_statut_idx" ON "AchatFournisseur"("statut");

-- CreateIndex
CREATE INDEX "PaiementFournisseur_achat_id_idx" ON "PaiementFournisseur"("achat_id");

-- CreateIndex
CREATE INDEX "PaiementFournisseur_created_by_idx" ON "PaiementFournisseur"("created_by");

-- CreateIndex
CREATE INDEX "PaiementFournisseur_date_paiement_idx" ON "PaiementFournisseur"("date_paiement");

-- CreateIndex
CREATE UNIQUE INDEX "Configuration_cle_key" ON "Configuration"("cle");

-- CreateIndex
CREATE INDEX "Configuration_cle_idx" ON "Configuration"("cle");

-- CreateIndex
CREATE INDEX "Emprunt_created_by_idx" ON "Emprunt"("created_by");

-- CreateIndex
CREATE INDEX "Emprunt_date_debut_idx" ON "Emprunt"("date_debut");

-- CreateIndex
CREATE INDEX "MouvementStock_produit_id_idx" ON "MouvementStock"("produit_id");

-- CreateIndex
CREATE INDEX "MouvementStock_created_by_idx" ON "MouvementStock"("created_by");

-- CreateIndex
CREATE INDEX "MouvementStock_type_idx" ON "MouvementStock"("type");

-- CreateIndex
CREATE INDEX "MouvementStock_date_idx" ON "MouvementStock"("date");
