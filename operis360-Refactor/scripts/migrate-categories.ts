/**
 * Script de migration des catégories de produits
 *
 * Ce script :
 * 1. Récupère toutes les catégories uniques des produits existants (champ `categorie` String)
 * 2. Crée les entités CategorieProduit correspondantes
 * 3. Met à jour les produits pour pointer vers les nouvelles catégories (champ `categorie_id`)
 *
 * Usage: npx tsx scripts/migrate-categories.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Mapping des anciennes catégories vers les couleurs et icônes
const CATEGORIE_CONFIG: Record<string, { couleur: string; icone: string; ordre: number }> = {
  "Électronique": { couleur: "#3B82F6", icone: "Laptop", ordre: 1 },
  "Vêtements": { couleur: "#8B5CF6", icone: "Shirt", ordre: 2 },
  "Alimentation": { couleur: "#10B981", icone: "Apple", ordre: 3 },
  "Maison & Décoration": { couleur: "#F59E0B", icone: "Home", ordre: 4 },
  "Sport & Loisirs": { couleur: "#EF4444", icone: "Bike", ordre: 5 },
  "Santé & Beauté": { couleur: "#EC4899", icone: "Heart", ordre: 6 },
  "Livres & Médias": { couleur: "#6366F1", icone: "Book", ordre: 7 },
  "Services": { couleur: "#14B8A6", icone: "Wrench", ordre: 8 },
  "Autre": { couleur: "#64748B", icone: "Tag", ordre: 9 },
};

async function migrateCategories() {
  console.log("🚀 Début de la migration des catégories...\n");

  try {
    // 1. Récupérer tous les utilisateurs qui ont des produits
    const users = await prisma.produit.findMany({
      where: {
        categorie: { not: null },
      },
      select: {
        created_by: true,
      },
      distinct: ['created_by'],
    });

    console.log(`📊 ${users.length} utilisateur(s) avec des produits à migrer\n`);

    for (const user of users) {
      console.log(`👤 Migration pour l'utilisateur: ${user.created_by}`);

      // 2. Récupérer toutes les catégories uniques pour cet utilisateur
      const produits = await prisma.produit.findMany({
        where: {
          created_by: user.created_by,
          categorie: { not: null },
        },
        select: {
          categorie: true,
        },
      });

      const categoriesUniques = [...new Set(produits.map(p => p.categorie).filter(Boolean))];
      console.log(`   📁 ${categoriesUniques.length} catégorie(s) unique(s) trouvée(s): ${categoriesUniques.join(', ')}`);

      // 3. Créer les entités CategorieProduit
      for (const nomCategorie of categoriesUniques) {
        if (!nomCategorie) continue;

        // Vérifier si la catégorie existe déjà
        let categorieProduit = await prisma.categorieProduit.findFirst({
          where: {
            nom: nomCategorie,
            created_by: user.created_by,
          },
        });

        if (!categorieProduit) {
          const config = CATEGORIE_CONFIG[nomCategorie] || {
            couleur: "#64748B",
            icone: "Tag",
            ordre: 99,
          };

          categorieProduit = await prisma.categorieProduit.create({
            data: {
              nom: nomCategorie,
              couleur: config.couleur,
              icone: config.icone,
              ordre: config.ordre,
              actif: true,
              created_by: user.created_by,
            },
          });

          console.log(`   ✅ Catégorie créée: "${nomCategorie}" (${config.icone}, ${config.couleur})`);
        } else {
          console.log(`   ⏭️  Catégorie existante: "${nomCategorie}"`);
        }

        // 4. Mettre à jour les produits pour pointer vers la nouvelle catégorie
        const updateResult = await prisma.produit.updateMany({
          where: {
            created_by: user.created_by,
            categorie: nomCategorie,
            categorie_id: null,
          },
          data: {
            categorie_id: categorieProduit.id,
          },
        });

        console.log(`   🔄 ${updateResult.count} produit(s) mis à jour pour "${nomCategorie}"`);
      }

      console.log("");
    }

    // 5. Statistiques finales
    const totalCategories = await prisma.categorieProduit.count();
    const totalProduitsAvecCategorie = await prisma.produit.count({
      where: {
        categorie_id: { not: null },
      },
    });
    const totalProduitsSansCategorie = await prisma.produit.count({
      where: {
        categorie_id: null,
        categorie: { not: null },
      },
    });

    console.log("📈 Statistiques finales:");
    console.log(`   Total catégories créées: ${totalCategories}`);
    console.log(`   Produits avec nouvelle catégorie: ${totalProduitsAvecCategorie}`);
    console.log(`   Produits restant à migrer: ${totalProduitsSansCategorie}`);

    console.log("\n✅ Migration terminée avec succès!");
  } catch (error) {
    console.error("❌ Erreur lors de la migration:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter la migration
migrateCategories()
  .catch((error) => {
    console.error("Erreur fatale:", error);
    process.exit(1);
  });