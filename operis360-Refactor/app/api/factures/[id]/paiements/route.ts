import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';
import { calculateFactureStatut, validatePaiementMontant } from '@/lib/facture-utils';

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// GET /api/factures/[id]/paiements - Récupérer l'historique des paiements
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;

    // Vérifier que la facture existe et appartient à l'utilisateur
    const facture = await prisma.facture.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      );
    }

    // Récupérer tous les paiements
    const paiements = await prisma.paiement.findMany({
      where: { facture_id: id },
      orderBy: { date_paiement: 'desc' },
    });

    return NextResponse.json({
      paiements,
      facture: {
        id: facture.id,
        numero: facture.numero,
        montant_total: facture.montant_total,
        montant_paye: facture.montant_paye,
        montant_restant: facture.montant_total - (facture.montant_paye || 0),
      },
    });

  } catch (error: any) {
    console.error('Erreur lors de la récupération des paiements:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des paiements', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/factures/[id]/paiements - Enregistrer un nouveau paiement
export const POST = withCsrfProtection(async (
  request: NextRequest,
  { params }: RouteParams
) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Validation des champs requis
    if (!body.montant || !body.date_paiement || !body.mode_paiement) {
      return NextResponse.json(
        { error: 'Montant, date et mode de paiement sont requis' },
        { status: 400 }
      );
    }

    // Récupérer la facture
    const facture = await prisma.facture.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la facture n'est pas déjà payée complètement
    if (facture.statut === 'Payée') {
      return NextResponse.json(
        { error: 'Cette facture est déjà payée intégralement' },
        { status: 400 }
      );
    }

    // Valider le montant du paiement
    const montantPaiement = parseFloat(body.montant);
    const validation = validatePaiementMontant(
      montantPaiement,
      facture.montant_total,
      facture.montant_paye || 0
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Utiliser une transaction pour garantir la cohérence
    const result = await prisma.$transaction(async (tx) => {
      // 1. Créer le paiement
      const paiement = await tx.paiement.create({
        data: {
          facture_id: id,
          montant: montantPaiement,
          date_paiement: new Date(body.date_paiement),
          mode_paiement: body.mode_paiement,
          reference: body.reference || null,
          notes: body.notes || null,
          created_by: session.user.id,
        },
      });

      // 2. Mettre à jour le montant payé de la facture
      const nouveauMontantPaye = (facture.montant_paye || 0) + montantPaiement;

      // 3. Calculer le nouveau statut
      const nouveauStatut = calculateFactureStatut({
        montant_total: facture.montant_total,
        montant_paye: nouveauMontantPaye,
        date_echeance: facture.date_echeance,
      });

      // 4. Mettre à jour la facture
      const factureUpdated = await tx.facture.update({
        where: { id },
        data: {
          montant_paye: nouveauMontantPaye,
          statut: nouveauStatut,
        },
        include: {
          paiements: {
            orderBy: { date_paiement: 'desc' },
          },
        },
      });

      // 5. Récupérer le compte bancaire (principal ou spécifié)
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
        console.warn('⚠️ Aucun compte bancaire trouvé pour mettre à jour le solde. Paiement enregistré sans impact sur le compte bancaire.');
      } else {
        // 6. Mettre à jour le solde du compte (CRÉDIT - entrée d'argent)
        await tx.compteBancaire.update({
          where: { id: compteBancaire.id },
          data: {
            solde_actuel: compteBancaire.solde_actuel + montantPaiement
          }
        });

        // 7. Créer la transaction bancaire
        await tx.transactionBancaire.create({
          data: {
            compte_id: compteBancaire.id,
            date_operation: new Date(body.date_paiement),
            date_valeur: new Date(body.date_paiement),
            libelle: `Encaissement client - Facture ${facture.numero}`,
            montant: montantPaiement,
            type: 'Crédit',
            categorie: 'Encaissement client',
            reference: body.reference || facture.numero,
            notes: body.notes || null,
            created_by: session.user.id,
          }
        });

        console.log(`✅ Solde compte bancaire mis à jour: ${compteBancaire.nom} - Nouveau solde: ${compteBancaire.solde_actuel + montantPaiement} FCFA`);
      }

      return { paiement, factureUpdated };
    });

    const { paiement, factureUpdated } = result;
    const nouveauMontantPaye = (facture.montant_paye || 0) + montantPaiement;

    return NextResponse.json({
      success: true,
      message: `Paiement de ${montantPaiement} enregistré avec succès`,
      paiement,
      facture: factureUpdated,
      montant_restant: facture.montant_total - nouveauMontantPaye,
    }, { status: 201 });

  } catch (error: any) {
    console.error('Erreur lors de l\'enregistrement du paiement:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'enregistrement du paiement', details: error.message },
      { status: 500 }
    );
  }
});
