import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// PUT /api/alertes-echeances/[id] - Mettre à jour une alerte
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

    const data = await prisma.alerteEcheance.update({
      where: { id },
      data: {
        titre: body.titre,
        description: body.description,
        montant: body.montant,
        date_echeance: body.date_echeance ? new Date(body.date_echeance) : undefined,
        jours_avant: body.jours_avant,
        statut: body.statut,
        priorite: body.priorite,
        notifie: body.notifie,
        date_notification: body.date_notification ? new Date(body.date_notification) : undefined,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating alerte:', error);
    return NextResponse.json(
      { error: 'Failed to update alerte', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/alertes-echeances/[id] - Supprimer une alerte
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

    await prisma.alerteEcheance.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting alerte:', error);
    return NextResponse.json(
      { error: 'Failed to delete alerte', details: error.message },
      { status: 500 }
    );
  }
}

