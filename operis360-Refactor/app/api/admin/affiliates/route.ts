import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { nanoid } from 'nanoid';

// GET - Récupérer la liste des comptes commerciaux/affiliés
export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');
    const skip = (page - 1) * limit;

    // Construire la requête - Seulement les comptes commerciaux
    const where: any = {
      isAffiliate: true,
      isCommercial: true, // Filtrer uniquement les comptes commerciaux
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { referralCode: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [affiliates, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          referralCode: true,
          isAffiliate: true,
          createdAt: true,
          _count: {
            select: {
              referrals: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    // Récupérer les statistiques de parrainage pour chaque affilié
    const affiliatesWithStats = await Promise.all(
      affiliates.map(async (affiliate) => {
        const referrals = await prisma.user.findMany({
          where: {
            referredById: affiliate.id,
          },
          select: {
            id: true,
            subscriptionStatus: true,
          },
        });

        const convertedCount = referrals.filter(
          (r) => r.subscriptionStatus === 'active'
        ).length;

        return {
          ...affiliate,
          totalReferrals: referrals.length,
          convertedReferrals: convertedCount,
          conversionRate:
            referrals.length > 0
              ? Math.round((convertedCount / referrals.length) * 100)
              : 0,
        };
      })
    );

    return NextResponse.json({
      affiliates: affiliatesWithStats,
      total,
      page,
      limit,
    });
  } catch (error: any) {
    console.error('Erreur récupération affiliés:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Créer un nouveau compte commercial/affilié
export async function POST(req: NextRequest) {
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

    const body = await req.json();
    const { name, email } = body;

    // Validation
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Le nom et l\'email sont requis' },
        { status: 400 }
      );
    }

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Un utilisateur avec cet email existe déjà' },
        { status: 400 }
      );
    }

    // Générer un code de parrainage unique
    let referralCode = nanoid(8).toUpperCase();
    let codeExists = await prisma.user.findUnique({
      where: { referralCode },
    });

    // Régénérer si le code existe déjà
    while (codeExists) {
      referralCode = nanoid(8).toUpperCase();
      codeExists = await prisma.user.findUnique({
        where: { referralCode },
      });
    }

    // Créer le compte commercial
    const affiliate = await prisma.user.create({
      data: {
        name,
        email,
        isAffiliate: true,
        isCommercial: true, // Marquer comme compte commercial
        referralCode,
        role: 'user', // Rôle user normal mais ne peut pas se connecter
        subscriptionStatus: 'inactive', // Compte inactif pour la connexion
        emailVerified: null, // Email non vérifié = pas de connexion possible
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
      message: 'Compte commercial créé avec succès',
      affiliate,
    });
  } catch (error: any) {
    console.error('Erreur création affilié:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
