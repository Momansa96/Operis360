import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// GET /api/categories-produits/[id] - Récupérer une catégorie
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { id } = await params;

    const categorie = await prisma.categorieProduit.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
      include: {
        _count: {
          select: { produits: true }
        }
      }
    });

    if (!categorie) {
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    return NextResponse.json(categorie);
  } catch (error) {
    console.error("Erreur lors de la récupération de la catégorie:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la catégorie" },
      { status: 500 }
    );
  }
}

// PUT /api/categories-produits/[id] - Mettre à jour une catégorie
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { id } = await params;

    const body = await req.json();
    const { nom, description, couleur, icone, ordre, actif } = body;

    // Vérifier que la catégorie existe et appartient à l'utilisateur
    const existingCategorie = await prisma.categorieProduit.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!existingCategorie) {
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Validation
    if (!nom || nom.trim() === "") {
      return NextResponse.json(
        { error: "Le nom de la catégorie est requis" },
        { status: 400 }
      );
    }

    // Vérifier si une autre catégorie avec ce nom existe déjà
    const duplicateCategorie = await prisma.categorieProduit.findFirst({
      where: {
        nom: nom.trim(),
        created_by: session.user.id,
        id: { not: id },
      },
    });

    if (duplicateCategorie) {
      return NextResponse.json(
        { error: "Une catégorie avec ce nom existe déjà" },
        { status: 409 }
      );
    }

    const updatedCategorie = await prisma.categorieProduit.update({
      where: { id },
      data: {
        nom: nom.trim(),
        description: description?.trim() || null,
        couleur: couleur || existingCategorie.couleur,
        icone: icone || existingCategorie.icone,
        ordre: ordre !== undefined ? parseInt(ordre) : existingCategorie.ordre,
        actif: actif !== undefined ? actif : existingCategorie.actif,
      },
      include: {
        _count: {
          select: { produits: true }
        }
      }
    });

    return NextResponse.json(updatedCategorie);
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la catégorie:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la catégorie" },
      { status: 500 }
    );
  }
}

// DELETE /api/categories-produits/[id] - Supprimer une catégorie
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { id } = await params;

    // Vérifier que la catégorie existe et appartient à l'utilisateur
    const categorie = await prisma.categorieProduit.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
      include: {
        _count: {
          select: { produits: true }
        }
      }
    });

    if (!categorie) {
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Vérifier si des produits utilisent cette catégorie
    if (categorie._count.produits > 0) {
      return NextResponse.json(
        {
          error: `Impossible de supprimer cette catégorie car ${categorie._count.produits} produit(s) l'utilise(nt). Veuillez d'abord réassigner ces produits à une autre catégorie.`,
          productsCount: categorie._count.produits
        },
        { status: 409 }
      );
    }

    await prisma.categorieProduit.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Catégorie supprimée avec succès"
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de la catégorie:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la catégorie" },
      { status: 500 }
    );
  }
}