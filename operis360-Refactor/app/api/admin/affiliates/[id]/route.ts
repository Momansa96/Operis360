import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// DELETE - Supprimer un compte commercial/affilié
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur est admin
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Accès refusé - Admin uniquement' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Vérifier si le compte existe et est un commercial
    const affiliate = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        role: true,
      },
    });

    if (!affiliate) {
      return NextResponse.json(
        { error: 'Compte commercial non trouvé' },
        { status: 404 }
      );
    }

    if (affiliate.role !== 'commercial') {
      return NextResponse.json(
        { error: 'Ce compte n\'est pas un compte commercial' },
        { status: 400 }
      );
    }

    // Vérifier s'il a des parrainages
    const referralsCount = await prisma.referral.count({
      where: {
        referrerId: id,
      },
    });

    if (referralsCount > 0) {
      return NextResponse.json(
        {
          error:
            'Impossible de supprimer ce compte car il a déjà parrainé des utilisateurs',
        },
        { status: 400 }
      );
    }

    // Supprimer le compte
    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Compte commercial supprimé avec succès',
    });
  } catch (error: any) {
    console.error('Erreur suppression affilié:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}

// PATCH - Modifier un compte commercial/affilié
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur est admin
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Accès refusé - Admin uniquement' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { name, email } = body;

    // Vérifier si le compte existe
    const affiliate = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        role: true,
      },
    });

    if (!affiliate) {
      return NextResponse.json(
        { error: 'Compte commercial non trouvé' },
        { status: 404 }
      );
    }

    if (affiliate.role !== 'commercial') {
      return NextResponse.json(
        { error: 'Ce compte n\'est pas un compte commercial' },
        { status: 400 }
      );
    }

    // Vérifier si le nouvel email existe déjà (si changé)
    if (email && email !== affiliate.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: 'Un utilisateur avec cet email existe déjà' },
          { status: 400 }
        );
      }
    }

    // Mettre à jour le compte
    const updatedAffiliate = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        referralCode: true,
        isAffiliate: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: 'Compte commercial modifié avec succès',
      affiliate: updatedAffiliate,
    });
  } catch (error: any) {
    console.error('Erreur modification affilié:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
