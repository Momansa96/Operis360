import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// Générer un numéro de transfert unique
async function generateNumeroTransfert(userId: string): Promise<string> {
  const count = await prisma.transfertStock.count({
    where: {
      created_by: userId,
    },
  });
  const numero = (count + 1).toString().padStart(5, '0');
  return `TR-${new Date().getFullYear()}-${numero}`;
}

// GET /api/transferts-stock - Liste tous les transferts
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await prisma.transfertStock.findMany({
      where: {
        created_by: { in: [session.user.id, session.user.email] },
      },
      orderBy: { created_date: 'desc' },
      include: {
        produit: true,
        entrepot_source: true,
        entrepot_dest: true,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching transferts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transferts', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/transferts-stock - Créer un nouveau transfert
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const quantite = parseFloat(body.quantite);

    // Vérifier le stock source
    const stockSource = await prisma.stockEntrepot.findUnique({
      where: {
        produit_id_entrepot_id: {
          produit_id: body.produit_id,
          entrepot_id: body.entrepot_source_id,
        },
      },
    });

    if (!stockSource || stockSource.quantite < quantite) {
      return NextResponse.json(
        { error: 'Stock insuffisant dans l\'entrepôt source' },
        { status: 400 }
      );
    }

    const numero = await generateNumeroTransfert(session.user.id);

    // Créer le transfert
    const transfert = await prisma.transfertStock.create({
      data: {
        numero,
        produit_id: body.produit_id,
        entrepot_source_id: body.entrepot_source_id,
        entrepot_dest_id: body.entrepot_dest_id,
        quantite,
        date_transfert: new Date(body.date_transfert || new Date()),
        statut: 'En cours',
        motif: body.motif || null,
        notes: body.notes || null,
        created_by: session.user.id,
      },
      include: {
        produit: true,
        entrepot_source: true,
        entrepot_dest: true,
      },
    });

    // Mettre à jour le stock source (diminuer)
    await prisma.stockEntrepot.update({
      where: {
        produit_id_entrepot_id: {
          produit_id: body.produit_id,
          entrepot_id: body.entrepot_source_id,
        },
      },
      data: {
        quantite: { decrement: quantite },
      },
    });

    // Mettre à jour ou créer le stock destination (augmenter)
    await prisma.stockEntrepot.upsert({
      where: {
        produit_id_entrepot_id: {
          produit_id: body.produit_id,
          entrepot_id: body.entrepot_dest_id,
        },
      },
      update: {
        quantite: { increment: quantite },
      },
      create: {
        produit_id: body.produit_id,
        entrepot_id: body.entrepot_dest_id,
        quantite,
        created_by: session.user.id,
      },
    });

    // Marquer le transfert comme terminé
    const updatedTransfert = await prisma.transfertStock.update({
      where: { id: transfert.id },
      data: { statut: 'Terminé' },
      include: {
        produit: true,
        entrepot_source: true,
        entrepot_dest: true,
      },
    });

    return NextResponse.json(updatedTransfert, { status: 201 });
  } catch (error: any) {
    console.error('Error creating transfert:', error);
    return NextResponse.json(
      { error: 'Failed to create transfert', details: error.message },
      { status: 500 }
    );
  }
}

