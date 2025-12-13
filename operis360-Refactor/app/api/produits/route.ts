import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';

// GET /api/produits - Liste tous les produits
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    // Sécurité : seuls les admins peuvent filtrer par created_by
    const requestedUserId = searchParams.get('created_by');
    
    const where: any = {};
    if (session.user.role === 'admin' && requestedUserId) {
      // Admin peut filtrer par created_by spécifique
      where.created_by = requestedUserId;
    } else {
      // Support both ID and Email for backward compatibility with data created during dev
      where.created_by = { in: [session.user.id, session.user.email] };
    }

    const data = await prisma.produit.findMany({
      where,
      orderBy: { created_date: 'desc' },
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
    console.error('Error fetching produits:', error);
    return NextResponse.json(
      { error: 'Failed to fetch produits', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/produits - Créer un nouveau produit
export const POST = withCsrfProtection(async (request: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Prix de vente directement saisi par l'utilisateur (pas de calcul TTC)
    const prixVente = body.prix_vente || 0;

    // Normaliser categorie_id : convertir '', 'none' en null
    const categorieId = (!body.categorie_id || body.categorie_id === 'none') ? null : body.categorie_id;

    // Normaliser groupe_taxe_id : convertir '', 'none' en null
    const groupeTaxeId = (!body.groupe_taxe_id || body.groupe_taxe_id === 'none') ? null : body.groupe_taxe_id;

    const data = await prisma.produit.create({
      data: {
        nom: body.nom,
        description: body.description || null,
        prix_vente: prixVente,
        prix_vente_ht: prixVente, // Pour compatibilité avec les factures
        prix_achat: body.prix_achat || null,
        tva: null, // TVA n'est plus obligatoire pour les produits
        categorie: body.categorie || null, // Ancien champ (pour rétrocompatibilité)
        categorie_id: categorieId, // Nouveau champ avec normalisation
        unite: body.unite || 'Unité',
        stock_actuel: body.stock || body.stock_initial || 0,
        stock: body.stock || body.stock_initial || 0,
        stock_initial: body.stock_initial || 0,
        stock_minimum: body.stock_minimum ?? 5,
        actif: body.actif !== undefined ? body.actif : true,
        // Nouveaux champs Phase 1
        code_barres: body.code_barres || null,
        sku: body.sku || null,
        fournisseur_prefere_id: body.fournisseur_prefere_id || null,
        groupe_taxe_id: groupeTaxeId,
        created_by: session.user.id,
      },
      include: {
        fournisseur_prefere: true,
        categorie_produit: true,
        groupe_taxe: true,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating produit:', error);

    // Gérer les erreurs de contrainte unique
    if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'champ';
      let fieldName = field;

      if (field === 'sku') fieldName = 'SKU';
      if (field === 'code_barres') fieldName = 'Code-barres';

      return NextResponse.json(
        {
          error: `Un produit avec ce ${fieldName} existe déjà`,
          field: field,
          code: 'DUPLICATE'
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création du produit', details: error.message },
      { status: 500 }
    );
  }
});
