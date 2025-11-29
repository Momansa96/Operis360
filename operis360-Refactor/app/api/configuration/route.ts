import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/configuration - List all configurations (shared across organization)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Configuration is shared across all users, no need to filter by created_by
    const rawData = await prisma.configuration.findMany({
      orderBy: { created_date: 'desc' },
    });

    // Mapper les noms de champs BDD vers les noms du formulaire
    // Garder nom_entreprise ET ajouter nom_commerce pour compatibilité
    const data = rawData.map((config) => ({
      ...config,
      nom_commerce: config.nom_entreprise, // Pour compatibilité avec ancien code
      symbole_devise: config.devise,
      taux_tva_defaut: config.tva,
    }));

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

    // Use upsert to handle both create and update scenarios
    const cle = body.cle || 'main';
    const rawData = await prisma.configuration.upsert({
      where: { cle },
      update: {
        nom_entreprise: body.nom_commerce || body.nom_entreprise,
        email: body.email,
        telephone: body.telephone,
        adresse: body.adresse,
        pays: body.pays,
        rccm: body.rccm,
        ifu: body.ifu,
        seuil_alerte_stock: body.seuil_alerte_stock ? parseInt(body.seuil_alerte_stock) : 5,
        logo_url: body.logo_url,
        devise: body.symbole_devise || body.devise || 'FCFA',
        tva: parseFloat(body.taux_tva_defaut) || parseFloat(body.tva) || 18,
      },
      create: {
        cle,
        nom_entreprise: body.nom_commerce || body.nom_entreprise,
        email: body.email,
        telephone: body.telephone,
        adresse: body.adresse,
        pays: body.pays,
        rccm: body.rccm,
        ifu: body.ifu,
        seuil_alerte_stock: body.seuil_alerte_stock ? parseInt(body.seuil_alerte_stock) : 5,
        logo_url: body.logo_url,
        devise: body.symbole_devise || body.devise || 'FCFA',
        tva: parseFloat(body.taux_tva_defaut) || parseFloat(body.tva) || 18,
        created_by: session.user.id,
      },
    });

    // Mapper les noms de champs BDD vers les noms du formulaire
    const data = {
      ...rawData,
      nom_commerce: rawData.nom_entreprise,
      symbole_devise: rawData.devise,
      taux_tva_defaut: rawData.tva,
    };

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating configuration:', error);
    return NextResponse.json(
      { error: 'Failed to create configuration', details: error.message },
      { status: 500 }
    );
  }
}