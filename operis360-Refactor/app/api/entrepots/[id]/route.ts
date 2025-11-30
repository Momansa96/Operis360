import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/entrepots/[id]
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

    const data = await prisma.entrepot.findUnique({
      where: { id },
      include: {
        stocks: {
          include: {
            produit: true,
          },
        },
      },
    });

    if (!data) {
      return NextResponse.json({ error: 'Entrepot not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching entrepot:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entrepot', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/entrepots/[id]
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

    // Si est_principal est true, mettre les autres à false
    if (body.est_principal) {
      await prisma.entrepot.updateMany({
        where: {
          created_by: { in: [session.user.id, session.user.email] },
          id: { not: id },
        },
        data: { est_principal: false },
      });
    }

    const data = await prisma.entrepot.update({
      where: { id },
      data: {
        nom: body.nom,
        code: body.code || null,
        adresse: body.adresse || null,
        ville: body.ville || null,
        telephone: body.telephone || null,
        responsable: body.responsable || null,
        est_principal: body.est_principal,
        actif: body.actif,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating entrepot:', error);
    return NextResponse.json(
      { error: 'Failed to update entrepot', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/entrepots/[id]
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

    await prisma.entrepot.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting entrepot:', error);
    return NextResponse.json(
      { error: 'Failed to delete entrepot', details: error.message },
      { status: 500 }
    );
  }
}

