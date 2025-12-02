/**
 * Script de migration des statuts de devis
 * Convertit les anciens statuts vers le nouveau système simplifié
 *
 * Ancien système:
 * - "Brouillon", "Envoyé", "Accepté"
 *
 * Nouveau système:
 * - "En cours" (par défaut pour tous les devis non convertis)
 * - "Converti" (automatique lors de la conversion en facture)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Début de la migration des statuts de devis...');

  try {
    // Récupérer tous les devis existants
    const devisAll = await prisma.devis.findMany({
      select: {
        id: true,
        numero: true,
        statut: true,
      },
    });

    console.log(`📊 Nombre total de devis trouvés: ${devisAll.length}`);

    if (devisAll.length === 0) {
      console.log('✅ Aucun devis à migrer.');
      return;
    }

    // Compter les statuts actuels
    const statutCounts: Record<string, number> = {};
    devisAll.forEach((devis) => {
      statutCounts[devis.statut] = (statutCounts[devis.statut] || 0) + 1;
    });

    console.log('\n📈 Répartition des statuts actuels:');
    Object.entries(statutCounts).forEach(([statut, count]) => {
      console.log(`   - ${statut}: ${count}`);
    });

    // Convertir tous les anciens statuts vers "En cours"
    // (Les devis "Accepté" qui ont été convertis en factures auront déjà "Converti")
    const statutsAConvertir = ['Brouillon', 'brouillon', 'Envoyé', 'envoyé', 'Accepté', 'accepté'];

    const devisAMigrer = devisAll.filter((d) =>
      statutsAConvertir.includes(d.statut)
    );

    console.log(`\n🔄 Nombre de devis à migrer: ${devisAMigrer.length}`);

    if (devisAMigrer.length === 0) {
      console.log('✅ Aucun devis à migrer (tous ont déjà le nouveau format).');
      return;
    }

    // Migration en lot
    let migratedCount = 0;
    for (const devis of devisAMigrer) {
      await prisma.devis.update({
        where: { id: devis.id },
        data: { statut: 'En cours' },
      });
      migratedCount++;
    }

    console.log(`\n✅ Migration réussie: ${migratedCount} devis mis à jour`);
    console.log('\n📋 Nouveau système de statuts:');
    console.log('   - "En cours" : Devis actif, modifiable');
    console.log('   - "Converti" : Devis transformé en facture (automatique)');

    // Vérification finale
    const newCounts = await prisma.devis.groupBy({
      by: ['statut'],
      _count: true,
    });

    console.log('\n📊 Répartition finale des statuts:');
    newCounts.forEach((group) => {
      console.log(`   - ${group.statut}: ${group._count}`);
    });

  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
