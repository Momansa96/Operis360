import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * DELETE /api/mecef/supprimer-facture
 * Supprime les données de normalisation MeCef d'une facture
 * La facture elle-même reste dans le système
 * 
 * Body: { facture_id: string, force?: boolean }
 * - force: si true, supprime aussi la normalisation des avoirs associés
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { facture_id, force = false } = body;

    if (!facture_id) {
      return NextResponse.json(
        { error: 'ID de facture requis' },
        { status: 400 }
      );
    }

    // Vérifier que la facture existe et est normalisée
    const facture = await prisma.facture.findUnique({
      where: { id: facture_id },
      include: {
        avoirs: {
          where: {
            mecef_nim: { not: null }, // Avoirs normalisés uniquement
          },
        },
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture introuvable' },
        { status: 404 }
      );
    }

    if (!facture.mecef_nim) {
      return NextResponse.json(
        { error: 'Cette facture n\'est pas normalisée' },
        { status: 400 }
      );
    }

    // Si la facture a des avoirs normalisés et que force n'est pas activé
    if (facture.avoirs.length > 0 && !force) {
      return NextResponse.json(
        {
          error: 'Cette facture a un avoir normalisé associé',
          hasAvoirs: true,
          avoirsCount: facture.avoirs.length,
          message: 'Veuillez d\'abord supprimer la normalisation de l\'avoir ou utiliser la suppression forcée',
        },
        { status: 409 } // Conflict
      );
    }

    // Si force est activé, supprimer d'abord la normalisation des avoirs
    if (force && facture.avoirs.length > 0) {
      await prisma.avoir.updateMany({
        where: {
          facture_id: facture_id,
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
      console.log(`   └─ ${facture.avoirs.length} avoir(s) dénormalisé(s)`);
    }

    // Supprimer uniquement les données de normalisation MeCef (pas la facture elle-même)
    await prisma.facture.update({
      where: { id: facture_id },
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

    console.log(`✅ Normalisation MeCef supprimée pour la facture: ${facture.numero} (ID: ${facture_id})`);
    console.log(`   └─ La facture reste dans le système comme facture simple`);

    return NextResponse.json({
      success: true,
      message: 'Normalisation MeCef supprimée avec succès. La facture reste dans le système.',
      denormalizedFacture: {
        id: facture.id,
        numero: facture.numero,
        previous_mecef_nim: facture.mecef_nim,
      },
      denormalizedAvoirsCount: force ? facture.avoirs.length : 0,
    });

  } catch (error: any) {
    console.error('❌ Erreur lors de la suppression de la facture:', error);
    return NextResponse.json(
      {
        error: 'Erreur lors de la suppression',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
