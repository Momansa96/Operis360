import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/configuration - List configurations for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const created_by = searchParams.get('created_by') || session.user.id;

    const data = await prisma.configuration.findMany({
      where: { created_by },
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching configuration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configuration', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/configuration - Create a new configuration
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const data = await prisma.configuration.create({
      data: {
        cle: body.cle || 'main',
        nom_entreprise: body.nom_commerce || body.nom_entreprise,
        email: body.email,
        telephone: body.telephone,
        adresse: body.adresse,
        pays: body.pays,
        rccm: body.rccm,
        ifu: body.ifu,
        seuil_alerte_stock: body.seuil_alerte_stock,
        logo_url: body.logo_url,
        devise: body.symbole_devise || body.devise || 'FCFA',
        tva: parseFloat(body.taux_tva_defaut) || parseFloat(body.tva) || 18,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating configuration:', error);
    return NextResponse.json(
      { error: 'Failed to create configuration', details: error.message },
      { status: 500 }
    );
  }
}