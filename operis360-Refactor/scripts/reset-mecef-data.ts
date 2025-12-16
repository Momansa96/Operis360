/**
 * Script pour réinitialiser les données de normalisation MeCef
 * Supprime toutes les données MeCef des factures et avoirs
 * Les factures/avoirs restent dans le système comme documents simples
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resetMecefData() {
  console.log('🔄 Début de la réinitialisation des données MeCef...\n');

  try {
    // 1. Compter les factures normalisées
    const facturesNormalisees = await prisma.facture.count({
      where: {
        mecef_nim: { not: null },
      },
    });

    // 2. Compter les avoirs normalisés
    const avoirsNormalises = await prisma.avoir.count({
      where: {
        mecef_nim: { not: null },
      },
    });

    console.log(`📊 Statistiques avant réinitialisation:`);
    console.log(`   └─ Factures normalisées : ${facturesNormalisees}`);
    console.log(`   └─ Avoirs normalisés    : ${avoirsNormalises}\n`);

    if (facturesNormalisees === 0 && avoirsNormalises === 0) {
      console.log('✅ Aucune donnée MeCef à réinitialiser.');
      return;
    }

    // 3. Réinitialiser les factures
    console.log('🗑️  Réinitialisation des factures...');
    const facturesResult = await prisma.facture.updateMany({
      where: {
        mecef_nim: { not: null },
      },
      data: {
        mecef_uid: null,
        mecef_nim: null,
        mecef_code: null,
        mecef_qr_code: null,
        mecef_counters: null,
        mecef_date_time: null,
        mecef_normalized_at: null,
        mecef_response_json: null,
      },
    });
    console.log(`   ✅ ${facturesResult.count} factures réinitialisées\n`);

    // 4. Réinitialiser les avoirs
    console.log('🗑️  Réinitialisation des avoirs...');
    const avoirsResult = await prisma.avoir.updateMany({
      where: {
        mecef_nim: { not: null },
      },
      data: {
        mecef_uid: null,
        mecef_nim: null,
        mecef_code: null,
        mecef_qr_code: null,
        mecef_counters: null,
        mecef_date_time: null,
        mecef_normalized_at: null,
        mecef_response_json: null,
      },
    });
    console.log(`   ✅ ${avoirsResult.count} avoirs réinitialisés\n`);

    // 5. Vérifier le résultat
    const remainingFactures = await prisma.facture.count({
      where: { mecef_nim: { not: null } },
    });
    const remainingAvoirs = await prisma.avoir.count({
      where: { mecef_nim: { not: null } },
    });

    console.log(`📊 Statistiques après réinitialisation:`);
    console.log(`   └─ Factures normalisées : ${remainingFactures}`);
    console.log(`   └─ Avoirs normalisés    : ${remainingAvoirs}\n`);

    console.log('✅ Réinitialisation terminée avec succès !');
    console.log('   └─ Les factures et avoirs restent dans le système');
    console.log('   └─ Vous pouvez maintenant les renormaliser avec les nouvelles données\n');

  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le script
resetMecefData()
  .then(() => {
    console.log('🎉 Script terminé');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
