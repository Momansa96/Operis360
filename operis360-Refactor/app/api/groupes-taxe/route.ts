import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const groupesTaxe = await prisma.groupeTaxe.findMany({
      where: {
        created_by: session.user.id,
      },
      orderBy: {
        nom: 'asc',
      },
    });

    return NextResponse.json(groupesTaxe);
  } catch (error) {
    console.error('Erreur GET groupes taxe:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { code, nom, taux, description, actif } = body;

    if (!code || !nom || taux === undefined || taux === null) {
      return NextResponse.json(
        { error: 'Code, nom et taux sont requis' },
        { status: 400 }
      );
    }

    // Vérifier si le code existe déjà pour cet utilisateur
    const existingGroupe = await prisma.groupeTaxe.findUnique({
      where: {
        code_created_by: {
          code: code,
          created_by: session.user.id,
        },
      },
    });

    if (existingGroupe) {
      return NextResponse.json(
        { error: 'Un groupe de taxe avec ce code existe déjà' },
        { status: 400 }
      );
    }

    const groupeTaxe = await prisma.groupeTaxe.create({
      data: {
        code,
        nom,
        taux: parseFloat(taux),
        description: description || null,
        actif: actif !== undefined ? actif : true,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(groupeTaxe);
  } catch (error) {
    console.error('Erreur POST groupe taxe:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { id, code, nom, taux, description, actif } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID requis pour la mise à jour' },
        { status: 400 }
      );
    }

    // Vérifier que le groupe appartient à l'utilisateur
    const existingGroupe = await prisma.groupeTaxe.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!existingGroupe) {
      return NextResponse.json(
        { error: 'Groupe de taxe non trouvé' },
        { status: 404 }
      );
    }

    const groupeTaxe = await prisma.groupeTaxe.update({
      where: { id },
      data: {
        code: code || existingGroupe.code,
        nom: nom || existingGroupe.nom,
        taux: taux !== undefined ? parseFloat(taux) : existingGroupe.taux,
        description: description !== undefined ? description : existingGroupe.description,
        actif: actif !== undefined ? actif : existingGroupe.actif,
      },
    });

    return NextResponse.json(groupeTaxe);
  } catch (error) {
    console.error('Erreur PUT groupe taxe:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID requis pour la suppression' },
        { status: 400 }
      );
    }

    // Vérifier que le groupe appartient à l'utilisateur
    const existingGroupe = await prisma.groupeTaxe.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!existingGroupe) {
      return NextResponse.json(
        { error: 'Groupe de taxe non trouvé' },
        { status: 404 }
      );
    }

    await prisma.groupeTaxe.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Groupe de taxe supprimé' });
  } catch (error) {
    console.error('Erreur DELETE groupe taxe:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
