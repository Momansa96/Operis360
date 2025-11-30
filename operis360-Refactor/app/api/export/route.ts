import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Configuration des exports par entite
const ENTITY_CONFIGS: Record<string, {
  model: string;
  columns: { key: string; label: string; type?: string }[];
  include?: object;
}> = {
  produits: {
    model: 'Produit',
    columns: [
      { key: 'nom', label: 'Nom' },
      { key: 'sku', label: 'SKU' },
      { key: 'code_barres', label: 'Code-barres' },
      { key: 'categorie', label: 'Categorie' },
      { key: 'prix_achat', label: 'Prix achat', type: 'number' },
      { key: 'prix_vente', label: 'Prix vente', type: 'number' },
      { key: 'stock', label: 'Stock', type: 'number' },
      { key: 'stock_minimum', label: 'Stock minimum', type: 'number' },
      { key: 'unite', label: 'Unite' },
      { key: 'actif', label: 'Actif' },
    ],
  },
  clients: {
    model: 'Client',
    columns: [
      { key: 'nom', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'telephone', label: 'Telephone' },
      { key: 'adresse', label: 'Adresse' },
      { key: 'created_date', label: 'Date creation', type: 'date' },
    ],
  },
  fournisseurs: {
    model: 'Fournisseur',
    columns: [
      { key: 'nom', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'telephone', label: 'Telephone' },
      { key: 'ville', label: 'Ville' },
      { key: 'pays', label: 'Pays' },
      { key: 'rccm', label: 'RCCM' },
      { key: 'ifu', label: 'IFU' },
    ],
  },
  factures: {
    model: 'Facture',
    columns: [
      { key: 'numero', label: 'Numero' },
      { key: 'date_emission', label: 'Date emission', type: 'date' },
      { key: 'date_echeance', label: 'Echeance', type: 'date' },
      { key: 'montant_total', label: 'Montant TTC', type: 'number' },
      { key: 'montant_paye', label: 'Montant paye', type: 'number' },
      { key: 'statut', label: 'Statut' },
    ],
    include: { client: true },
  },
  depenses: {
    model: 'Depense',
    columns: [
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'designation', label: 'Designation' },
      { key: 'fournisseur', label: 'Fournisseur' },
      { key: 'categorie', label: 'Categorie' },
      { key: 'quantite', label: 'Quantite', type: 'number' },
      { key: 'prix_unitaire', label: 'Prix unitaire', type: 'number' },
      { key: 'montant', label: 'Montant', type: 'number' },
      { key: 'classification_abc', label: 'Classification ABC' },
    ],
  },
};

function formatValue(value: any, type?: string): string {
  if (value === null || value === undefined) return '';
  
  if (type === 'date' && value) {
    return new Date(value).toLocaleDateString('fr-FR');
  }
  if (type === 'number') {
    return String(Number(value) || 0);
  }
  
  return String(value).replace(/"/g, '""');
}

function generateCSV(data: any[], columns: { key: string; label: string; type?: string }[]): string {
  const BOM = '\uFEFF';
  const headers = columns.map(col => `"${col.label}"`).join(',');
  
  const rows = data.map(item => {
    return columns.map(col => {
      const value = formatValue(item[col.key], col.type);
      return `"${value}"`;
    }).join(',');
  });
  
  return BOM + [headers, ...rows].join('\n');
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const entity = searchParams.get('entity');
    const format = searchParams.get('format') || 'csv';

    if (!entity || !ENTITY_CONFIGS[entity]) {
      return NextResponse.json(
        { error: 'Entite non valide. Entites disponibles: ' + Object.keys(ENTITY_CONFIGS).join(', ') },
        { status: 400 }
      );
    }

    const config = ENTITY_CONFIGS[entity];
    
    // Recuperer les donnees depuis Prisma
    const modelName = config.model.toLowerCase();
    const prismaModel = (prisma as any)[modelName];
    
    if (!prismaModel) {
      return NextResponse.json({ error: 'Modele non trouve' }, { status: 500 });
    }

    const data = await prismaModel.findMany({
      where: { created_by: session.user.id },
      ...(config.include && { include: config.include }),
      orderBy: { created_date: 'desc' },
    });

    if (format === 'csv') {
      const csv = generateCSV(data, config.columns);
      
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${entity}_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    // Pour JSON (debug/API)
    return NextResponse.json({
      entity,
      count: data.length,
      columns: config.columns,
      data,
    });

  } catch (error) {
    console.error('Erreur export:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'export' },
      { status: 500 }
    );
  }
}

