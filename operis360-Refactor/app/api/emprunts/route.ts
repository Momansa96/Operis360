import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/emprunts - Liste tous les emprunts
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    // Sécurité : seuls les admins peuvent filtrer par created_by
    const requestedUserId = searchParams.get('created_by');
    const created_by = (session.user.role === 'admin' && requestedUserId) 
      ? requestedUserId 
      : session.user.id;

    const where: any = {};
    if (created_by) where.created_by = created_by;

    const data = await prisma.emprunt.findMany({
      where,
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching emprunts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch emprunts', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/emprunts - Créer un nouveau emprunt
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validation: libelle est requis
    if (!body.libelle) {
      return NextResponse.json(
        { error: 'Le libellé est obligatoire' },
        { status: 400 }
      );
    }

    const data = await prisma.emprunt.create({
      data: {
        libelle: body.libelle,
        preteur: body.preteur || null,
        montant_initial: parseFloat(body.montant_initial) || 0,
        montant_restant: parseFloat(body.montant_restant) || parseFloat(body.montant_initial) || 0,
        taux_interet: body.taux_interet ? parseFloat(body.taux_interet) : null,
        duree_mois: body.duree_mois ? parseInt(body.duree_mois) : null,
        date_debut: new Date(body.date_debut),
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating emprunt:', error);
    return NextResponse.json(
      { error: 'Failed to create emprunt', details: error.message },
      { status: 500 }
    );
  }
}
