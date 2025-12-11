import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function generateReferralCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'REF-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userId = session.user.id;

    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        isAffiliate: true,
        referralCode: true,
        referredById: true,
        _count: { select: { referrals: true } },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Vérifier si l'utilisateur a le droit de parrainer
    if (!user.isAffiliate) {
      return NextResponse.json(
        { 
          error: 'Accès refusé',
          message: 'Vous n\'avez pas accès au programme d\'affiliation. Contactez un administrateur pour devenir affilié.'
        },
        { status: 403 }
      );
    }

    if (!user.referralCode) {
      let newCode = '';
      let isUnique = false;
      while (!isUnique) {
        newCode = generateReferralCode();
        const existing = await prisma.user.findUnique({ where: { referralCode: newCode } });
        if (!existing) {
          isUnique = true;
          await prisma.user.update({ where: { id: userId }, data: { referralCode: newCode } });
          user = { ...user, referralCode: newCode };
        }
      }
    }

    // Compter les filleuls par statut d'abonnement
    const totalReferrals = user._count.referrals;
    
    const pendingReferrals = await prisma.user.count({
      where: {
        referredById: userId,
        subscriptionStatus: 'pending',
      },
    });

    const convertedReferrals = await prisma.user.count({
      where: {
        referredById: userId,
        subscriptionStatus: 'active',
      },
    });

    const stats = {
      total: totalReferrals,
      pending: pendingReferrals,
      converted: convertedReferrals,
      credited: 0, // Peut être calculé plus tard si besoin
    };

    return NextResponse.json({
      referralCode: user.referralCode,
      referralLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/signup?ref=${user.referralCode}`,
      stats,
    });
  } catch (error: any) {
    console.error('Erreur API affiliation:', error);
    return NextResponse.json({ error: 'Erreur serveur', details: error.message }, { status: 500 });
  }
}
