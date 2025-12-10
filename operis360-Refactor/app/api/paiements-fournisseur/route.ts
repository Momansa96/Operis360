import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/paiements-fournisseur - Liste tous les paiements-fournisseur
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

    const data = await prisma.paiementFournisseur.findMany({
      where,
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching paiements-fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to fetch paiements-fournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/paiements-fournisseur - Créer un nouveau paiementFournisseur
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Utiliser une transaction pour garantir la cohérence
    const result = await prisma.$transaction(async (tx) => {
      // 1. Créer le paiement fournisseur
      const paiement = await tx.paiementFournisseur.create({
        data: {
          achat_id: body.achat_id || null,
          montant: parseFloat(body.montant) || 0,
          date_paiement: body.date_paiement ? new Date(body.date_paiement) : new Date(),
          mode_paiement: body.mode_paiement || null,
          reference: body.reference || null,
          created_by: session.user.id,
        },
      });

      // 2. Récupérer le compte bancaire (principal ou spécifié)
      const compteBancaire = body.compte_id
        ? await tx.compteBancaire.findUnique({ where: { id: body.compte_id } })
        : await tx.compteBancaire.findFirst({
            where: {
              created_by: session.user.id,
              est_principal: true,
              actif: true
            }
          });

      if (!compteBancaire) {
        console.warn('⚠️ Aucun compte bancaire trouvé pour mettre à jour le solde. Paiement fournisseur enregistré sans impact sur le compte bancaire.');
      } else {
        // 3. Mettre à jour le solde du compte (DÉBIT - sortie d'argent)
        await tx.compteBancaire.update({
          where: { id: compteBancaire.id },
          data: {
            solde_actuel: compteBancaire.solde_actuel - parseFloat(body.montant)
          }
        });

        // 4. Créer la transaction bancaire
        await tx.transactionBancaire.create({
          data: {
            compte_id: compteBancaire.id,
            date_operation: body.date_paiement ? new Date(body.date_paiement) : new Date(),
            date_valeur: body.date_paiement ? new Date(body.date_paiement) : new Date(),
            libelle: `Paiement fournisseur - Achat ${body.reference || ''}`,
            montant: parseFloat(body.montant),
            type: 'Débit',
            categorie: 'Paiement fournisseur',
            reference: body.reference || null,
            created_by: session.user.id,
          }
        });

        console.log(`✅ Solde compte bancaire mis à jour après paiement fournisseur: ${compteBancaire.nom} - Nouveau solde: ${compteBancaire.solde_actuel - parseFloat(body.montant)} FCFA`);
      }

      return paiement;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Error creating paiementFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to create paiementFournisseur', details: error.message },
      { status: 500 }
    );
  }
}
