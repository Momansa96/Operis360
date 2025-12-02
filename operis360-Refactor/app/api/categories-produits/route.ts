import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/categories-produits - Liste toutes les catégories
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const categories = await prisma.categorieProduit.findMany({
      where: {
        created_by: session.user.id,
      },
      orderBy: [
        { ordre: 'asc' },
        { nom: 'asc' }
      ],
      include: {
        _count: {
          select: { produits: true }
        }
      }
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Erreur lors de la récupération des catégories:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des catégories" },
      { status: 500 }
    );
  }
}

// POST /api/categories-produits - Créer une nouvelle catégorie
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const body = await req.json();
    const { nom, description, couleur, icone, ordre, actif } = body;

    // Validation
    if (!nom || nom.trim() === "") {
      return NextResponse.json(
        { error: "Le nom de la catégorie est requis" },
        { status: 400 }
      );
    }

    // Vérifier si une catégorie avec ce nom existe déjà
    const existingCategorie = await prisma.categorieProduit.findFirst({
      where: {
        nom: nom.trim(),
        created_by: session.user.id,
      },
    });

    if (existingCategorie) {
      return NextResponse.json(
        { error: "Une catégorie avec ce nom existe déjà" },
        { status: 409 }
      );
    }

    const categorie = await prisma.categorieProduit.create({
      data: {
        nom: nom.trim(),
        description: description?.trim() || null,
        couleur: couleur || "#3B82F6",
        icone: icone || "Tag",
        ordre: ordre !== undefined ? parseInt(ordre) : 0,
        actif: actif !== undefined ? actif : true,
        created_by: session.user.id,
      },
      include: {
        _count: {
          select: { produits: true }
        }
      }
    });

    return NextResponse.json(categorie, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de la création de la catégorie:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création de la catégorie" },
      { status: 500 }
    );
  }
}