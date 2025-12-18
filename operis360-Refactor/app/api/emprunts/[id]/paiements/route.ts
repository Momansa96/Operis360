import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// GET /api/emprunts/[id]/paiements - Récupérer l'historique des paiements d'un emprunt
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

    // Vérifier que l'emprunt existe et appartient à l'utilisateur
    const emprunt = await prisma.emprunt.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!emprunt) {
      return NextResponse.json(
        { error: 'Emprunt non trouvé' },
        { status: 404 }
      );
    }

    // Parser les paiements depuis le JSON
    let paiements = [];
    if (emprunt.paiements) {
      if (typeof emprunt.paiements === 'string') {
        try {
          paiements = JSON.parse(emprunt.paiements);
        } catch (e) {
          console.error('Erreur parsing paiements:', e);
        }
      } else if (Array.isArray(emprunt.paiements)) {
        paiements = emprunt.paiements;
      }
    }

    return NextResponse.json({
      paiements,
      emprunt: {
        id: emprunt.id,
        libelle: emprunt.libelle,
        montant_initial: emprunt.montant_initial,
        montant_rembourse: emprunt.montant_rembourse,
        montant_restant: emprunt.montant_restant,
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

// POST /api/emprunts/[id]/paiements - Enregistrer un nouveau paiement (remboursement)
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
    if (!body.montant || !body.date || !body.mode_paiement) {
      return NextResponse.json(
        { error: 'Montant, date et mode de paiement sont requis' },
        { status: 400 }
      );
    }

    const montantPaiement = parseFloat(body.montant);

    if (montantPaiement <= 0) {
      return NextResponse.json(
        { error: 'Le montant doit être supérieur à 0' },
        { status: 400 }
      );
    }

    // Récupérer l'emprunt
    const emprunt = await prisma.emprunt.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!emprunt) {
      return NextResponse.json(
        { error: 'Emprunt non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que l'emprunt n'est pas déjà soldé
    if (emprunt.statut === 'Soldé') {
      return NextResponse.json(
        { error: 'Cet emprunt est déjà soldé' },
        { status: 400 }
      );
    }

    // Vérifier que le montant ne dépasse pas le montant restant
    const montantRestant = emprunt.montant_restant || emprunt.montant_initial;
    if (montantPaiement > montantRestant) {
      return NextResponse.json(
        { error: `Le montant ne peut pas dépasser ${montantRestant} FCFA` },
        { status: 400 }
      );
    }

    // Utiliser une transaction pour garantir la cohérence
    const result = await prisma.$transaction(async (tx) => {
      // 1. Parser les paiements existants
      let paiementsExistants: any[] = [];
      if (emprunt.paiements) {
        if (typeof emprunt.paiements === 'string') {
          try {
            paiementsExistants = JSON.parse(emprunt.paiements);
          } catch (e) {
            console.error('Erreur parsing paiements:', e);
          }
        } else if (Array.isArray(emprunt.paiements)) {
          paiementsExistants = emprunt.paiements;
        }
      }

      // 2. Créer le nouveau paiement
      const nouveauPaiement = {
        date: body.date,
        montant: montantPaiement,
        mode_paiement: body.mode_paiement,
        reference: body.reference || null,
        valide: body.valide !== false,
      };

      const nouveauxPaiements = [...paiementsExistants, nouveauPaiement];

      // 3. Calculer les nouveaux montants
      const nouveauMontantRembourse = (emprunt.montant_rembourse || 0) + montantPaiement;
      const nouveauMontantRestant = emprunt.montant_initial - nouveauMontantRembourse;
      const nouveauStatut = nouveauMontantRestant <= 0 ? 'Soldé' : emprunt.statut;

      // 4. Mettre à jour l'emprunt
      const empruntUpdated = await tx.emprunt.update({
        where: { id },
        data: {
          paiements: JSON.stringify(nouveauxPaiements),
          montant_rembourse: nouveauMontantRembourse,
          montant_restant: nouveauMontantRestant,
          statut: nouveauStatut,
        },
      });

      // 5. Récupérer le compte bancaire principal ou spécifié
      // La catégorisation (Banque/Caisse/Mobile Money) se fait via le mode_paiement
      // dans la transaction, pas via des comptes séparés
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
        console.warn(`⚠️ Aucun compte bancaire trouvé. Paiement enregistré sans impact sur les comptes.`);
      } else {
        // 6. Mettre à jour le solde du compte (DÉBIT - sortie d'argent)
        await tx.compteBancaire.update({
          where: { id: compteBancaire.id },
          data: {
            solde_actuel: compteBancaire.solde_actuel - montantPaiement
          }
        });

        // 7. Créer la transaction bancaire
        await tx.transactionBancaire.create({
          data: {
            compte_id: compteBancaire.id,
            date_operation: new Date(body.date),
            date_valeur: new Date(body.date),
            libelle: `Remboursement emprunt - ${emprunt.libelle}`,
            montant: montantPaiement,
            type: 'Débit',
            categorie: 'Remboursement emprunt',
            reference: body.reference || emprunt.libelle,
            notes: null,
            created_by: session.user.id,
          }
        });

        console.log(`✅ Remboursement emprunt enregistré:`);
        console.log(`   - Compte: ${compteBancaire.nom}`);
        console.log(`   - Montant: ${montantPaiement} FCFA`);
        console.log(`   - Mode de paiement: ${body.mode_paiement}`);
        console.log(`   - Nouveau solde: ${compteBancaire.solde_actuel - montantPaiement} FCFA`);
      }

      return { nouveauPaiement, empruntUpdated };
    });

    const { nouveauPaiement, empruntUpdated } = result;

    return NextResponse.json({
      success: true,
      message: `Paiement de ${montantPaiement} FCFA enregistré avec succès`,
      paiement: nouveauPaiement,
      emprunt: empruntUpdated,
      montant_restant: empruntUpdated.montant_restant,
    }, { status: 201 });

  } catch (error: any) {
    console.error('Erreur lors de l\'enregistrement du paiement:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'enregistrement du paiement', details: error.message },
      { status: 500 }
    );
  }
});
