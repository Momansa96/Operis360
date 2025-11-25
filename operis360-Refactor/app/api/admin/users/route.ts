import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addMonths } from "date-fns";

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

    return NextResponse.json({ users });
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

      case 'migrateAll':
        // Activer tous les utilisateurs sans statut actif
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
            subscriptionExpiry: addMonths(new Date(), 12),
          },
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
