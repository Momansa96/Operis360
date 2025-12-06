import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addMonths } from "date-fns";
import { sendAccountActivationEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: "Accès refusé - Admin uniquement" },
        { status: 403 }
      );
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isAffiliate: true,
        isCommercial: true,
        referralCode: true,
        subscriptionStatus: true,
        subscriptionPlan: true,
        subscriptionDate: true,
        subscriptionExpiry: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Récupérer les statistiques d'affiliation pour chaque utilisateur
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        if (!user.isAffiliate) {
          return {
            ...user,
            affiliateStats: null
          };
        }

        // Compter le total des filleuls
        const totalCount = await prisma.referral.count({
          where: {
            referrerId: user.id,
          }
        });

        // Compter les filleuls convertis (actifs)
        const convertedCount = await prisma.referral.count({
          where: {
            referrerId: user.id,
            status: { in: ['converted', 'credited'] }
          }
        });

        // Compter les filleuls en attente
        const pendingCount = await prisma.referral.count({
          where: {
            referrerId: user.id,
            status: 'pending'
          }
        });

        return {
          ...user,
          affiliateStats: {
            totalReferrals: totalCount,
            activeReferrals: convertedCount,
            pendingReferrals: pendingCount
          }
        };
      })
    );

    return NextResponse.json({ users: usersWithStats });
  } catch (error) {
    console.error("Erreur lors de la récupération des utilisateurs:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: "Accès refusé - Admin uniquement" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { action, userId, data } = body;

    switch (action) {
      case 'activate':
        const activationDate = data.activationDate ? new Date(data.activationDate) : new Date();
        const expiryDate = addMonths(activationDate, 12);

        const updatedUser = await prisma.user.update({
          where: { id: userId },
          data: {
            subscriptionStatus: 'active',
            subscriptionPlan: 'annual',
            subscriptionDate: activationDate,
            subscriptionExpiry: expiryDate,
          },
        });

        // Marquer la conversion de l'affiliation si l'utilisateur a été parrainé
        await prisma.referral.updateMany({
          where: {
            referredId: userId,
            status: 'pending',
          },
          data: {
            status: 'converted',
            convertedAt: new Date(),
          },
        }).catch((error) => {
          console.error('Erreur mise à jour referral:', error);
        });

        // Envoyer l'email de notification d'activation (asynchrone)
        sendAccountActivationEmail(
          updatedUser.email,
          updatedUser.name || 'Utilisateur',
          expiryDate
        ).catch((error) => {
          console.error('Erreur envoi email d\'activation:', error);
        });

        return NextResponse.json({
          success: true,
          user: updatedUser,
          message: "Compte activé avec succès"
        });

      case 'deactivate':
        const deactivatedUser = await prisma.user.update({
          where: { id: userId },
          data: {
            subscriptionStatus: 'suspended',
          },
        });

        return NextResponse.json({
          success: true,
          user: deactivatedUser,
          message: "Compte désactivé avec succès"
        });

      case 'toggleAffiliate':
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { isAffiliate: true },
        });

        if (!user) {
          return NextResponse.json(
            { error: "Utilisateur non trouvé" },
            { status: 404 }
          );
        }

        const toggledUser = await prisma.user.update({
          where: { id: userId },
          data: {
            isAffiliate: !user.isAffiliate,
          },
        });

        return NextResponse.json({
          success: true,
          user: toggledUser,
          message: toggledUser.isAffiliate 
            ? "Utilisateur activé comme affilié" 
            : "Statut affilié retiré"
        });

      case 'migrateAll':
        // Activer tous les utilisateurs sans statut actif
        const usersToActivate = await prisma.user.findMany({
          where: {
            OR: [
              { subscriptionStatus: 'pending' },
              { subscriptionStatus: null },
            ],
          },
          select: {
            id: true,
            email: true,
            name: true,
          },
        });

        const migrationExpiry = addMonths(new Date(), 12);

        const result = await prisma.user.updateMany({
          where: {
            OR: [
              { subscriptionStatus: 'pending' },
              { subscriptionStatus: null },
            ],
          },
          data: {
            subscriptionStatus: 'active',
            subscriptionPlan: 'annual',
            subscriptionDate: new Date(),
            subscriptionExpiry: migrationExpiry,
          },
        });

        // Marquer les conversions d'affiliation pour tous les utilisateurs activés
        const userIds = usersToActivate.map(u => u.id);
        await prisma.referral.updateMany({
          where: {
            referredId: { in: userIds },
            status: 'pending',
          },
          data: {
            status: 'converted',
            convertedAt: new Date(),
          },
        }).catch((error) => {
          console.error('Erreur mise à jour referrals:', error);
        });

        // Envoyer les emails d'activation à tous les utilisateurs (asynchrone)
        usersToActivate.forEach((user) => {
          sendAccountActivationEmail(
            user.email,
            user.name || 'Utilisateur',
            migrationExpiry
          ).catch((error) => {
            console.error(`Erreur envoi email d'activation pour ${user.email}:`, error);
          });
        });

        return NextResponse.json({
          success: true,
          count: result.count,
          message: `${result.count} compte(s) activé(s) avec succès`
        });

      default:
        return NextResponse.json(
          { error: "Action non reconnue" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Erreur lors de l'opération admin:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
