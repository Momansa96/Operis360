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
      include: {
        fournisseur_prefere: true,
        categorie_produit: true,
        groupe_taxe: true,
        variantes: true,
        prix_fournisseurs: {
          include: {
            fournisseur: true,
          },
        },
      },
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

    // Prix de vente directement saisi par l'utilisateur (pas de calcul TTC)
    const prixVente = body.prix_vente;

    // Normaliser categorie_id : convertir '', 'none' en null
    let categorieId = undefined;
    if (body.categorie_id !== undefined) {
      if (body.categorie_id === '' || body.categorie_id === 'none') {
        categorieId = null;
      } else {
        categorieId = body.categorie_id;
      }
    }

    // Normaliser groupe_taxe_id : convertir '', 'none' en null
    let groupeTaxeId = undefined;
    if (body.groupe_taxe_id !== undefined) {
      if (body.groupe_taxe_id === '' || body.groupe_taxe_id === 'none') {
        groupeTaxeId = null;
      } else {
        groupeTaxeId = body.groupe_taxe_id;
      }
    }

    const data = await prisma.produit.update({
      where: { id },
      data: {
        nom: body.nom,
        description: body.description || null,
        prix_vente: prixVente !== undefined ? prixVente : undefined,
        prix_vente_ht: prixVente !== undefined ? prixVente : undefined, // Pour compatibilité avec les factures
        prix_achat: body.prix_achat || null,
        categorie: body.categorie || null, // Ancien champ (pour rétrocompatibilité)
        categorie_id: categorieId, // Nouveau champ avec normalisation
        unite: body.unite || null,
        // SÉCURITÉ : Les champs stock_actuel, stock et stock_initial sont IGNORÉS lors de l'édition
        // Seul le module Stock peut modifier les quantités pour garantir la traçabilité
        // stock_actuel: INTERDIT en édition
        // stock: INTERDIT en édition
        // stock_initial: INTERDIT en édition (défini uniquement à la création)
        stock_minimum: body.stock_minimum !== undefined ? body.stock_minimum : undefined,
        actif: body.actif !== undefined ? body.actif : undefined,
        // Nouveaux champs Phase 1
        code_barres: body.code_barres !== undefined ? (body.code_barres || null) : undefined,
        sku: body.sku !== undefined ? (body.sku || null) : undefined,
        fournisseur_prefere_id: body.fournisseur_prefere_id !== undefined ? (body.fournisseur_prefere_id || null) : undefined,
        groupe_taxe_id: groupeTaxeId,
      },
      include: {
        fournisseur_prefere: true,
        categorie_produit: true,
        groupe_taxe: true,
        variantes: true,
        prix_fournisseurs: {
          include: {
            fournisseur: true,
          },
        },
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
