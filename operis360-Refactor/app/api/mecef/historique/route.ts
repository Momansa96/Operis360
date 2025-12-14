import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * API pour récupérer l'historique et les statistiques des factures normalisées MeCef
 */
export async function GET(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userId = session.user.id;

    // Récupérer toutes les factures normalisées de l'utilisateur
    const facturesNormalisees = await prisma.facture.findMany({
      where: {
        created_by: userId,
        mecef_nim: {
          not: null,
        },
      },
      include: {
        client: {
          select: {
            id: true,
            nom: true,
            telephone: true,
            ifu: true,
          },
        },
        paiements: true,
      },
      orderBy: {
        mecef_normalized_at: 'desc',
      },
    });

    // Calculer les statistiques
    const totalNormalisees = facturesNormalisees.length;
    
    const montantTotal = facturesNormalisees.reduce(
      (sum, facture) => sum + facture.montant_total,
      0
    );

    // Factures normalisées ce mois-ci
    const debutMois = new Date();
    debutMois.setDate(1);
    debutMois.setHours(0, 0, 0, 0);
    
    const normalisesCeMois = facturesNormalisees.filter(
      f => f.mecef_normalized_at && new Date(f.mecef_normalized_at) >= debutMois
    ).length;

    // Factures normalisées cette semaine
    const debutSemaine = new Date();
    debutSemaine.setDate(debutSemaine.getDate() - debutSemaine.getDay());
    debutSemaine.setHours(0, 0, 0, 0);
    
    const normalisesCetteSemaine = facturesNormalisees.filter(
      f => f.mecef_normalized_at && new Date(f.mecef_normalized_at) >= debutSemaine
    ).length;

    // Grouper par mois pour le graphique (12 derniers mois)
    const parMois: { [key: string]: number } = {};
    const maintenant = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(maintenant.getFullYear(), maintenant.getMonth() - i, 1);
      const moisKey = date.toISOString().substring(0, 7); // "2025-01"
      parMois[moisKey] = 0;
    }

    facturesNormalisees.forEach(facture => {
      if (facture.mecef_normalized_at) {
        const moisKey = new Date(facture.mecef_normalized_at).toISOString().substring(0, 7);
        if (parMois.hasOwnProperty(moisKey)) {
          parMois[moisKey]++;
        }
      }
    });

    // Convertir en tableau pour le graphique
    const graphiqueData = Object.entries(parMois).map(([mois, count]) => ({
      mois,
      count,
      label: new Date(mois + '-01').toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }),
    }));

    // Top 5 clients avec le plus de factures normalisées
    const clientsMap = new Map<string, { nom: string; count: number; montant: number }>();
    
    facturesNormalisees.forEach(facture => {
      const clientId = facture.client_id;
      const clientNom = facture.client?.nom || 'Client inconnu';
      
      if (clientsMap.has(clientId)) {
        const existing = clientsMap.get(clientId)!;
        existing.count++;
        existing.montant += facture.montant_total;
      } else {
        clientsMap.set(clientId, {
          nom: clientNom,
          count: 1,
          montant: facture.montant_total,
        });
      }
    });

    const topClients = Array.from(clientsMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Retourner les données
    return NextResponse.json({
      success: true,
      stats: {
        total: totalNormalisees,
        ceMois: normalisesCeMois,
        cetteSemaine: normalisesCetteSemaine,
        montantTotal: montantTotal,
      },
      graphique: graphiqueData,
      topClients,
      factures: facturesNormalisees.map(facture => ({
        id: facture.id,
        numero: facture.numero,
        client_id: facture.client_id,
        client_nom: facture.client?.nom || 'Client inconnu',
        client_ifu: facture.client?.ifu || null,
        date_emission: facture.date_emission,
        montant_total: facture.montant_total,
        mecef_nim: facture.mecef_nim,
        mecef_code: facture.mecef_code,
        mecef_qr_code: facture.mecef_qr_code,
        mecef_counters: facture.mecef_counters,
        mecef_date_time: facture.mecef_date_time,
        mecef_normalized_at: facture.mecef_normalized_at,
      })),
    });

  } catch (error) {
    console.error('❌ Erreur récupération historique MeCef:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur serveur' },
      { status: 500 }
    );
  }
}

