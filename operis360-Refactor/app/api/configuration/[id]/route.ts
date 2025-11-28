import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/configuration/[id] - Récupérer une configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const rawData = await prisma.configuration.findUnique({
      where: { id },
    });

    if (!rawData) {
      return NextResponse.json({ error: 'Configuration not found' }, { status: 404 });
    }

    // Mapper les noms de champs BDD vers les noms du formulaire
    const data = {
      ...rawData,
      nom_commerce: rawData.nom_entreprise,
      symbole_devise: rawData.devise,
      taux_tva_defaut: rawData.tva,
    };

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching configuration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configuration', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/configuration/[id] - Mettre à jour une configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Ne mettre à jour que les champs fournis (champs existants en BDD)
    const updateData: any = {};
    if (body.nom_commerce !== undefined || body.nom_entreprise !== undefined) {
      updateData.nom_entreprise = body.nom_commerce || body.nom_entreprise;
    }
    if (body.email !== undefined) updateData.email = body.email;
    if (body.telephone !== undefined) updateData.telephone = body.telephone;
    if (body.adresse !== undefined) updateData.adresse = body.adresse;
    if (body.pays !== undefined) updateData.pays = body.pays;
    if (body.logo_url !== undefined) updateData.logo_url = body.logo_url;
    if (body.symbole_devise !== undefined || body.devise !== undefined) {
      updateData.devise = body.symbole_devise || body.devise;
    }
    if (body.taux_tva_defaut !== undefined || body.tva !== undefined) {
      updateData.tva = parseFloat(body.taux_tva_defaut) || parseFloat(body.tva) || 18;
    }
    if (body.rccm !== undefined) updateData.rccm = body.rccm;
    if (body.ifu !== undefined) updateData.ifu = body.ifu;
    if (body.seuil_alerte_stock !== undefined) {
      updateData.seuil_alerte_stock = parseInt(body.seuil_alerte_stock) || 5;
    }

    const rawData = await prisma.configuration.update({
      where: { id },
      data: updateData,
    });

    // Mapper les noms de champs BDD vers les noms du formulaire
    const data = {
      ...rawData,
      nom_commerce: rawData.nom_entreprise,
      symbole_devise: rawData.devise,
      taux_tva_defaut: rawData.tva,
    };

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating configuration:', error);
    return NextResponse.json(
      { error: 'Failed to update configuration', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/configuration/[id] - Supprimer une configuration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await prisma.configuration.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Configuration deleted' });
  } catch (error: any) {
    console.error('Error deleting configuration:', error);
    return NextResponse.json(
      { error: 'Failed to delete configuration', details: error.message },
      { status: 500 }
    );
  }
}