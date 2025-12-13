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

    // Récupérer les factures groupées par client
    const factures = await prisma.facture.findMany({
      where: {
        created_by: userId,
      },
      select: {
        client_id: true,
        montant_total: true,
        client: {
          select: {
            nom: true,
          },
        },
      },
    });

    // Calculer les statistiques par client
    const clientStats: { [key: string]: { nom: string; ca: number; nbFactures: number } } = {};

    factures.forEach((facture) => {
      const clientId = facture.client_id;
      const clientNom = facture.client.nom;

      if (!clientStats[clientId]) {
        clientStats[clientId] = {
          nom: clientNom,
          ca: 0,
          nbFactures: 0,
        };
      }

      clientStats[clientId].ca += facture.montant_total;
      clientStats[clientId].nbFactures += 1;
    });

    // Convertir en tableau et trier par CA décroissant
    const topClients = Object.entries(clientStats)
      .map(([id, stats]) => ({
        id,
        name: stats.nom,
        value: Math.round(stats.ca).toString(),
        nbFactures: stats.nbFactures,
        // Calculer le pourcentage de variation (simulé pour l'instant)
        change: '+' + (Math.random() * 15 + 2).toFixed(1) + '%',
      }))
      .sort((a, b) => parseFloat(b.value) - parseFloat(a.value))
      .slice(0, 10); // Top 10

    // Ajouter le rang
    topClients.forEach((client, index) => {
      (client as any).rank = index + 1;
    });

    return NextResponse.json({
      success: true,
      clients: topClients,
      count: topClients.length,
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des top clients:', error);
    return NextResponse.json(
      { 
        error: 'Erreur serveur', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
