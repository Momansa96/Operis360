import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/produits/[id] - Récupérer un produit par ID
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

    const data = await prisma.produit.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'produit not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching produit:', error);
    return NextResponse.json(
      { error: 'Failed to fetch produit', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/produits/[id] - Mettre à jour un produit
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

    // Calcul automatique du prix de vente TTC si les données nécessaires sont présentes
    let prixVenteTTC = body.prix_vente;
    if (body.prix_vente_ht !== undefined && body.tva !== undefined) {
      const prixVenteHT = body.prix_vente_ht || 0;
      const tva = body.tva ?? 18;
      prixVenteTTC = prixVenteHT * (1 + tva / 100);
    }

    const data = await prisma.produit.update({
      where: { id },
      data: {
        nom: body.nom,
        description: body.description || null,
        prix_vente: prixVenteTTC !== undefined ? prixVenteTTC : undefined,
        prix_vente_ht: body.prix_vente_ht !== undefined ? body.prix_vente_ht : undefined,
        prix_achat: body.prix_achat || null,
        tva: body.tva !== undefined ? body.tva : undefined,
        categorie: body.categorie || null,
        unite: body.unite || null,
        stock_actuel: body.stock_actuel !== undefined ? body.stock_actuel : undefined,
        stock: body.stock !== undefined ? body.stock : undefined,
        stock_minimum: body.stock_minimum !== undefined ? body.stock_minimum : undefined,
        actif: body.actif !== undefined ? body.actif : undefined,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating produit:', error);
    return NextResponse.json(
      { error: 'Failed to update produit', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/produits/[id] - Supprimer un produit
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

    await prisma.produit.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting produit:', error);
    return NextResponse.json(
      { error: 'Failed to delete produit', details: error.message },
      { status: 500 }
    );
  }
}
