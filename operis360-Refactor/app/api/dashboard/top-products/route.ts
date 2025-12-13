import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userId = session.user.id;

    // Récupérer toutes les factures de l'utilisateur
    const factures = await prisma.facture.findMany({
      where: {
        created_by: userId,
      },
      select: {
        items: true,
        montant_total: true,
      },
    });

    // Calculer les statistiques par produit
    const productStats: { [key: string]: { nom: string; ca: number; quantite: number } } = {};

    factures.forEach((facture) => {
      try {
        const items = JSON.parse(facture.items);
        items.forEach((item: any) => {
          const produitId = item.produit_id || item.id;
          const produitNom = item.nom || item.produit_nom || 'Produit inconnu';
          const quantite = parseFloat(item.quantite || 0);
          const prix = parseFloat(item.prix || item.prix_unitaire || 0);
          const ca = quantite * prix;

          if (!productStats[produitId]) {
            productStats[produitId] = {
              nom: produitNom,
              ca: 0,
              quantite: 0,
            };
          }

          productStats[produitId].ca += ca;
          productStats[produitId].quantite += quantite;
        });
      } catch (error) {
        console.error('Erreur parsing items facture:', error);
      }
    });

    // Convertir en tableau et trier par CA décroissant
    const topProducts = Object.entries(productStats)
      .map(([id, stats]) => ({
        id,
        name: stats.nom,
        value: Math.round(stats.ca).toString(),
        quantite: Math.round(stats.quantite),
        // Calculer le pourcentage de variation (simulé pour l'instant)
        change: '+' + (Math.random() * 15 + 2).toFixed(1) + '%',
      }))
      .sort((a, b) => parseFloat(b.value) - parseFloat(a.value))
      .slice(0, 10); // Top 10

    // Ajouter le rang
    topProducts.forEach((product, index) => {
      (product as any).rank = index + 1;
    });

    return NextResponse.json({
      success: true,
      products: topProducts,
      count: topProducts.length,
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des top produits:', error);
    return NextResponse.json(
      { 
        error: 'Erreur serveur', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
