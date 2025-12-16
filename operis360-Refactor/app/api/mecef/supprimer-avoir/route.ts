import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * DELETE /api/mecef/supprimer-avoir
 * Supprime les données de normalisation MeCef d'un avoir
 * L'avoir lui-même reste dans le système
 * 
 * Body: { avoir_id: string }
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
    const { avoir_id } = body;

    if (!avoir_id) {
      return NextResponse.json(
        { error: 'ID d\'avoir requis' },
        { status: 400 }
      );
    }

    // Vérifier que l'avoir existe et est normalisé
    const avoir = await prisma.avoir.findUnique({
      where: { id: avoir_id },
      include: {
        facture: {
          select: {
            numero: true,
          },
        },
      },
    });

    if (!avoir) {
      return NextResponse.json(
        { error: 'Avoir introuvable' },
        { status: 404 }
      );
    }

    if (!avoir.mecef_nim) {
      return NextResponse.json(
        { error: 'Cet avoir n\'est pas normalisé' },
        { status: 400 }
      );
    }

    // Supprimer uniquement les données de normalisation MeCef (pas l'avoir lui-même)
    await prisma.avoir.update({
      where: { id: avoir_id },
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

    console.log(`✅ Normalisation MeCef supprimée pour l'avoir: ${avoir.numero} (ID: ${avoir_id})`);
    console.log(`   └─ L'avoir reste dans le système comme avoir simple`);
    console.log(`   └─ Facture associée: ${avoir.facture.numero}`);

    return NextResponse.json({
      success: true,
      message: 'Normalisation MeCef supprimée avec succès. L\'avoir reste dans le système.',
      denormalizedAvoir: {
        id: avoir.id,
        numero: avoir.numero,
        previous_mecef_nim: avoir.mecef_nim,
        factureNumero: avoir.facture.numero,
      },
    });

  } catch (error: any) {
    console.error('❌ Erreur lors de la suppression de l\'avoir:', error);
    return NextResponse.json(
      {
        error: 'Erreur lors de la suppression',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
