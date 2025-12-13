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
    
    // Calculer la date il y a 24 heures
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 24);

    // Récupérer les activités des dernières 24h
    const activities = [];

    // 1. Nouvelles factures (dernières 24h)
    const factures = await prisma.facture.findMany({
      where: {
        created_by: userId,
        created_date: {
          gte: yesterday,
        },
      },
      select: {
        id: true,
        numero: true,
        montant_total: true,
        created_date: true,
        client: {
          select: {
            nom: true,
          },
        },
      },
      orderBy: {
        created_date: 'desc',
      },
      take: 10,
    });

    factures.forEach((facture) => {
      activities.push({
        id: `facture-${facture.id}`,
        type: 'facture',
        title: 'Nouvelle facture',
        description: `${facture.numero} - ${facture.client.nom}`,
        time: facture.created_date.toISOString(),
        amount: facture.montant_total.toString(),
      });
    });

    // 2. Paiements reçus (dernières 24h)
    const paiements = await prisma.paiement.findMany({
      where: {
        facture: {
          created_by: userId,
        },
        date_paiement: {
          gte: yesterday,
        },
      },
      select: {
        id: true,
        montant: true,
        date_paiement: true,
        facture: {
          select: {
            numero: true,
            client: {
              select: {
                nom: true,
              },
            },
          },
        },
      },
      orderBy: {
        date_paiement: 'desc',
      },
      take: 10,
    });

    paiements.forEach((paiement) => {
      activities.push({
        id: `paiement-${paiement.id}`,
        type: 'paiement',
        title: 'Paiement reçu',
        description: `${paiement.facture.client.nom} - ${paiement.facture.numero}`,
        time: paiement.date_paiement.toISOString(),
        amount: paiement.montant.toString(),
      });
    });

    // 3. Mouvements de stock (dernières 24h)
    const mouvements = await prisma.mouvementStock.findMany({
      where: {
        created_by: userId,
        date: {
          gte: yesterday,
        },
      },
      select: {
        id: true,
        type_mouvement: true,
        quantite: true,
        date: true,
        produit: {
          select: {
            nom: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
      take: 10,
    });

    mouvements.forEach((mouvement) => {
      const isEntree = mouvement.type_mouvement === 'entrée';
      activities.push({
        id: `stock-${mouvement.id}`,
        type: 'stock',
        title: isEntree ? 'Entrée stock' : 'Sortie stock',
        description: `${mouvement.produit?.nom || 'Produit'} (${Math.abs(mouvement.quantite)} unités)`,
        time: mouvement.date.toISOString(),
      });
    });

    // 4. Achats fournisseurs (dernières 24h)
    const achats = await prisma.achatFournisseur.findMany({
      where: {
        created_by: userId,
        created_date: {
          gte: yesterday,
        },
      },
      select: {
        id: true,
        numero: true,
        montant_total: true,
        created_date: true,
        fournisseur: {
          select: {
            nom: true,
          },
        },
      },
      orderBy: {
        created_date: 'desc',
      },
      take: 5,
    });

    achats.forEach((achat) => {
      activities.push({
        id: `achat-${achat.id}`,
        type: 'achat',
        title: 'Nouvel achat',
        description: `${achat.numero} - ${achat.fournisseur.nom}`,
        time: achat.created_date.toISOString(),
        amount: achat.montant_total.toString(),
      });
    });

    // Trier toutes les activités par date décroissante et limiter à 20
    activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    const recentActivities = activities.slice(0, 20);

    return NextResponse.json({
      success: true,
      activities: recentActivities,
      count: recentActivities.length,
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des activités:', error);
    return NextResponse.json(
      { 
        error: 'Erreur serveur', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
