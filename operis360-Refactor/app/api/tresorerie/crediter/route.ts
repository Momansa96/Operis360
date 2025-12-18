import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// POST /api/tresorerie/crediter - Créditer la trésorerie
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validation des données
    if (!body.montant || parseFloat(body.montant) <= 0) {
      return NextResponse.json(
        { error: 'Le montant doit être supérieur à 0' },
        { status: 400 }
      );
    }

    if (!body.libelle || body.libelle.trim() === '') {
      return NextResponse.json(
        { error: 'Le libellé est obligatoire' },
        { status: 400 }
      );
    }

    // Utiliser une transaction pour garantir la cohérence
    const result = await prisma.$transaction(async (tx) => {
      // 1. Récupérer le compte bancaire (spécifié ou principal)
      const compteBancaire = body.compte_id
        ? await tx.compteBancaire.findUnique({ 
            where: { id: body.compte_id } 
          })
        : await tx.compteBancaire.findFirst({
            where: {
              created_by: session.user.id,
              est_principal: true,
              actif: true
            }
          });

      if (!compteBancaire) {
        throw new Error('Aucun compte bancaire trouvé. Veuillez créer un compte principal.');
      }

      // Vérifier que le compte appartient à l'utilisateur
      if (compteBancaire.created_by !== session.user.id) {
        throw new Error('Vous n\'avez pas accès à ce compte bancaire.');
      }

      const montantCredit = parseFloat(body.montant);

      // 2. Mettre à jour le solde du compte (CRÉDIT - entrée d'argent)
      const compteUpdated = await tx.compteBancaire.update({
        where: { id: compteBancaire.id },
        data: {
          solde_actuel: compteBancaire.solde_actuel + montantCredit
        }
      });

      // 3. Créer la transaction bancaire
      const notesWithMode = body.mode_paiement 
        ? `Mode: ${body.mode_paiement}${body.notes ? ' | ' + body.notes : ''}`
        : body.notes || null;

      const transaction = await tx.transactionBancaire.create({
        data: {
          compte_id: compteBancaire.id,
          date_operation: body.date ? new Date(body.date) : new Date(),
          date_valeur: body.date ? new Date(body.date) : new Date(),
          libelle: body.libelle,
          montant: montantCredit,
          type: 'Crédit',
          categorie: body.categorie || 'Autre',
          reference: body.reference || null,
          notes: notesWithMode,
          created_by: session.user.id,
        }
      });

      console.log(`✅ Trésorerie créditée : ${compteBancaire.nom} - Montant: ${montantCredit} FCFA - Nouveau solde: ${compteUpdated.solde_actuel} FCFA`);

      return {
        compte: compteUpdated,
        transaction,
        message: `Crédit de ${montantCredit.toLocaleString()} FCFA enregistré avec succès sur ${compteBancaire.nom}`
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Error crediting tresorerie:', error);
    return NextResponse.json(
      { 
        error: 'Erreur lors du crédit de trésorerie', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}
