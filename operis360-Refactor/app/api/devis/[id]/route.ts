import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/devis/[id] - Récupérer un devis par ID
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

    const data = await prisma.devis.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'devis not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching devis:', error);
    return NextResponse.json(
      { error: 'Failed to fetch devis', details: error.message },
      { status: 500 }
    );
  }
}

// Fonction pour générer un numéro de facture unique
async function generateFactureNumero(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;

  const lastFacture = await prisma.facture.findFirst({
    where: {
      numero: {
        startsWith: prefix,
      },
    },
    orderBy: {
      created_date: 'desc',
    },
  });

  let nextNumber = 1;
  if (lastFacture?.numero) {
    const lastNumber = parseInt(lastFacture.numero.split('-')[2]) || 0;
    nextNumber = lastNumber + 1;
  }

  return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
}

// PUT /api/devis/[id] - Mettre à jour un devis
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

    // Récupérer le devis actuel pour détecter le changement de statut
    const devisActuel = await prisma.devis.findUnique({
      where: { id },
    });

    if (!devisActuel) {
      return NextResponse.json({ error: 'Devis non trouvé' }, { status: 404 });
    }

    // Valider le statut si fourni
    if (body.statut) {
      const statutsValides = ['Brouillon', 'Envoyé', 'Accepté'];
      if (!statutsValides.includes(body.statut)) {
        return NextResponse.json(
          { error: 'Statut invalide. Valeurs acceptées : Brouillon, Envoyé, Accepté' },
          { status: 400 }
        );
      }
    }

    // Préparer les données de mise à jour (seulement les champs fournis)
    const updateData: any = {};
    if (body.numero) updateData.numero = body.numero;
    if (body.client_id) updateData.client_id = body.client_id;
    if (body.date_emission) updateData.date_emission = new Date(body.date_emission);
    if (body.date_validite) updateData.date_validite = new Date(body.date_validite);
    if (body.montant_total !== undefined) updateData.montant_total = parseFloat(body.montant_total);
    if (body.statut) updateData.statut = body.statut;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.items) updateData.items = typeof body.items === 'string' ? body.items : JSON.stringify(body.items);

    const data = await prisma.devis.update({
      where: { id },
      data: updateData,
    });

    // Si le statut passe à "Accepté", créer automatiquement une facture
    let facture = null;
    if (body.statut === 'Accepté' && devisActuel.statut !== 'Accepté') {
      const numeroFacture = await generateFactureNumero();

      // Calculer la date d'échéance (30 jours par défaut)
      const dateEcheance = new Date();
      dateEcheance.setDate(dateEcheance.getDate() + 30);

      facture = await prisma.facture.create({
        data: {
          numero: numeroFacture,
          client_id: data.client_id,
          date_emission: new Date(),
          date_echeance: body.date_echeance ? new Date(body.date_echeance) : dateEcheance,
          montant_total: data.montant_total,
          montant_paye: 0,
          statut: 'Non payée',
          notes: data.notes,
          items: data.items,
          created_by: session.user.id,
        },
      });
    }

    return NextResponse.json({
      devis: data,
      facture: facture,
      message: facture ? `Devis mis à jour et facture ${facture.numero} créée automatiquement` : 'Devis mis à jour avec succès'
    });
  } catch (error: any) {
    console.error('Error updating devis:', error);
    return NextResponse.json(
      { error: 'Failed to update devis', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/devis/[id]/convert-to-facture - Convertir un devis accepté en facture
export async function POST(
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

    // Vérifier que c'est une action de conversion
    if (body.action !== 'convert-to-facture') {
      return NextResponse.json({ error: 'Action invalide' }, { status: 400 });
    }

    // Récupérer le devis
    const devis = await prisma.devis.findUnique({
      where: { id },
    });

    if (!devis) {
      return NextResponse.json({ error: 'Devis non trouvé' }, { status: 404 });
    }

    if (devis.statut !== 'Accepté') {
      return NextResponse.json(
        { error: 'Seuls les devis acceptés peuvent être convertis en facture' },
        { status: 400 }
      );
    }

    // Générer un numéro de facture unique
    const year = new Date().getFullYear();
    const prefix = `FAC-${year}-`;
    const lastFacture = await prisma.facture.findFirst({
      where: {
        numero: {
          startsWith: prefix,
        },
      },
      orderBy: {
        created_date: 'desc',
      },
    });

    let nextNumber = 1;
    if (lastFacture?.numero) {
      const lastNumber = parseInt(lastFacture.numero.split('-')[2]) || 0;
      nextNumber = lastNumber + 1;
    }
    const numeroFacture = `${prefix}${nextNumber.toString().padStart(4, '0')}`;

    // Créer la facture à partir du devis
    const facture = await prisma.facture.create({
      data: {
        numero: numeroFacture,
        client_id: devis.client_id,
        date_emission: new Date(),
        date_echeance: body.date_echeance ? new Date(body.date_echeance) : null,
        montant_total: devis.montant_total,
        montant_paye: 0,
        statut: 'Non payée',
        notes: devis.notes,
        items: devis.items,
        created_by: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Devis converti en facture avec succès',
      facture
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error converting devis to facture:', error);
    return NextResponse.json(
      { error: 'Failed to convert devis to facture', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/devis/[id] - Supprimer un devis (uniquement si Brouillon)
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

    // Vérifier le statut du devis avant suppression
    const devis = await prisma.devis.findUnique({
      where: { id },
    });

    if (!devis) {
      return NextResponse.json({ error: 'Devis non trouvé' }, { status: 404 });
    }

    if (devis.statut !== 'Brouillon') {
      return NextResponse.json(
        { error: 'Seuls les devis en Brouillon peuvent être supprimés' },
        { status: 403 }
      );
    }

    await prisma.devis.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Devis supprimé avec succès' }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting devis:', error);
    return NextResponse.json(
      { error: 'Failed to delete devis', details: error.message },
      { status: 500 }
    );
  }
}
