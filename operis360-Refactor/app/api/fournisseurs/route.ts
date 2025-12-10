import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/fournisseurs - Liste tous les fournisseurs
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

    const data = await prisma.fournisseur.findMany({
      where,
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching fournisseurs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fournisseurs', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/fournisseurs - Créer un nouveau fournisseur
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const data = await prisma.fournisseur.create({
      data: {
        nom: body.nom || null,
        email: body.email || null,
        telephone: body.telephone || null,
        adresse: body.adresse || null,
        // Nouveaux champs Phase 1
        ville: body.ville || null,
        pays: body.pays || 'Bénin',
        rccm: body.rccm || null,
        ifu: body.ifu || null,
        site_web: body.site_web || null,
        notes: body.notes || null,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to create fournisseur', details: error.message },
      { status: 500 }
    );
  }
}
