import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/entrepots - Liste tous les entrepôts
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await prisma.entrepot.findMany({
      where: {
        created_by: { in: [session.user.id, session.user.email] },
      },
      orderBy: [
        { est_principal: 'desc' },
        { nom: 'asc' },
      ],
      include: {
        stocks: {
          include: {
            produit: true,
          },
        },
        _count: {
          select: { stocks: true },
        },
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching entrepots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entrepots', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/entrepots - Créer un nouvel entrepôt
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Si c'est le premier entrepôt ou est_principal est true, mettre les autres à false
    if (body.est_principal) {
      await prisma.entrepot.updateMany({
        where: {
          created_by: { in: [session.user.id, session.user.email] },
        },
        data: { est_principal: false },
      });
    }

    const data = await prisma.entrepot.create({
      data: {
        nom: body.nom,
        code: body.code || null,
        adresse: body.adresse || null,
        ville: body.ville || null,
        telephone: body.telephone || null,
        responsable: body.responsable || null,
        est_principal: body.est_principal || false,
        actif: body.actif !== undefined ? body.actif : true,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating entrepot:', error);
    return NextResponse.json(
      { error: 'Failed to create entrepot', details: error.message },
      { status: 500 }
    );
  }
}

