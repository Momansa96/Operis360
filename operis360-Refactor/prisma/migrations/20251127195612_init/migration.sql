-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "emailVerified" TIMESTAMP(3),
    "image" TEXT,
    "password" TEXT,
    "role" TEXT NOT NULL DEFAULT 'user',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "subscriptionStatus" TEXT NOT NULL DEFAULT 'pending',
    "subscriptionPlan" TEXT,
    "subscriptionDate" TIMESTAMP(3),
    "subscriptionExpiry" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("provider","providerAccountId")
);

-- CreateTable
CREATE TABLE "Session" (
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationToken_pkey" PRIMARY KEY ("identifier","token")
);

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Produit" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "prix_vente" DOUBLE PRECISION,
    "prix_achat" DOUBLE PRECISION,
    "categorie" TEXT,
    "unite" TEXT,
    "stock_actuel" DOUBLE PRECISION DEFAULT 0,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "stock_initial" DOUBLE PRECISION DEFAULT 0,
    "stock_minimum" DOUBLE PRECISION DEFAULT 5,
    "prix_vente_ht" DOUBLE PRECISION,
    "tva" DOUBLE PRECISION DEFAULT 18,
    "stock" DOUBLE PRECISION DEFAULT 0,

    CONSTRAINT "Produit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fournisseur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fournisseur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Facture" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "date_emission" TIMESTAMP(3) NOT NULL,
    "date_echeance" TIMESTAMP(3),
    "montant_total" DOUBLE PRECISION NOT NULL,
    "montant_paye" DOUBLE PRECISION DEFAULT 0,
    "statut" TEXT NOT NULL,
    "notes" TEXT,
    "items" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Facture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Devis" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "date_emission" TIMESTAMP(3) NOT NULL,
    "date_validite" TIMESTAMP(3),
    "montant_total" DOUBLE PRECISION NOT NULL,
    "statut" TEXT NOT NULL,
    "notes" TEXT,
    "items" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Devis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paiement" (
    "id" TEXT NOT NULL,
    "facture_id" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "date_paiement" TIMESTAMP(3) NOT NULL,
    "mode_paiement" TEXT NOT NULL,
    "reference" TEXT,
    "notes" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Paiement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Depense" (
    "id" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "fournisseur" TEXT NOT NULL,
    "quantite" DOUBLE PRECISION NOT NULL,
    "prix_unitaire" DOUBLE PRECISION NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "categorie" TEXT,
    "classification_abc" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "mode_paiement" TEXT,
    "notes" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Depense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AchatFournisseur" (
    "id" TEXT NOT NULL,
    "fournisseur_id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "date_achat" TIMESTAMP(3) NOT NULL,
    "montant_total" DOUBLE PRECISION NOT NULL,
    "statut" TEXT NOT NULL,
    "items" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AchatFournisseur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaiementFournisseur" (
    "id" TEXT NOT NULL,
    "achat_id" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "date_paiement" TIMESTAMP(3) NOT NULL,
    "mode_paiement" TEXT NOT NULL,
    "reference" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaiementFournisseur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Configuration" (
    "id" TEXT NOT NULL,
    "cle" TEXT NOT NULL,
    "nom_entreprise" TEXT,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "logo_url" TEXT,
    "devise" TEXT DEFAULT 'FCFA',
    "tva" DOUBLE PRECISION DEFAULT 0,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Configuration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Emprunt" (
    "id" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "montant_initial" DOUBLE PRECISION NOT NULL,
    "montant_restant" DOUBLE PRECISION NOT NULL,
    "taux_interet" DOUBLE PRECISION,
    "duree_mois" INTEGER,
    "date_debut" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "montant_rembourse" DOUBLE PRECISION DEFAULT 0,
    "statut" TEXT DEFAULT 'En cours',
    "paiements" TEXT,

    CONSTRAINT "Emprunt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MouvementStock" (
    "id" TEXT NOT NULL,
    "produit_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "quantite" DOUBLE PRECISION NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "motif" TEXT,
    "created_by" TEXT NOT NULL,
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "produit_nom" TEXT,
    "type_mouvement" TEXT,
    "date_mouvement" TIMESTAMP(3),
    "origine" TEXT,
    "prix_unitaire" DOUBLE PRECISION,
    "valeur_totale" DOUBLE PRECISION,
    "stock_apres" DOUBLE PRECISION,
    "notes" TEXT,

    CONSTRAINT "MouvementStock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_subscriptionStatus_idx" ON "User"("subscriptionStatus");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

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
CREATE INDEX "Produit_actif_idx" ON "Produit"("actif");

-- CreateIndex
CREATE INDEX "Produit_created_by_actif_idx" ON "Produit"("created_by", "actif");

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
CREATE INDEX "Depense_fournisseur_idx" ON "Depense"("fournisseur");

-- CreateIndex
CREATE INDEX "Depense_classification_abc_idx" ON "Depense"("classification_abc");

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
CREATE INDEX "Emprunt_statut_idx" ON "Emprunt"("statut");

-- CreateIndex
CREATE INDEX "MouvementStock_produit_id_idx" ON "MouvementStock"("produit_id");

-- CreateIndex
CREATE INDEX "MouvementStock_created_by_idx" ON "MouvementStock"("created_by");

-- CreateIndex
CREATE INDEX "MouvementStock_type_idx" ON "MouvementStock"("type");

-- CreateIndex
CREATE INDEX "MouvementStock_date_idx" ON "MouvementStock"("date");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Facture" ADD CONSTRAINT "Facture_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Devis" ADD CONSTRAINT "Devis_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paiement" ADD CONSTRAINT "Paiement_facture_id_fkey" FOREIGN KEY ("facture_id") REFERENCES "Facture"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchatFournisseur" ADD CONSTRAINT "AchatFournisseur_fournisseur_id_fkey" FOREIGN KEY ("fournisseur_id") REFERENCES "Fournisseur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaiementFournisseur" ADD CONSTRAINT "PaiementFournisseur_achat_id_fkey" FOREIGN KEY ("achat_id") REFERENCES "AchatFournisseur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MouvementStock" ADD CONSTRAINT "MouvementStock_produit_id_fkey" FOREIGN KEY ("produit_id") REFERENCES "Produit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
