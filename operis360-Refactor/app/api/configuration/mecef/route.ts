import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer la configuration MeCef (on utilise la table Configuration avec une clé spécifique)
    const mecefConfig = await prisma.configuration.findFirst({
      where: {
        cle: 'mecef_config',
      },
    });

    if (!mecefConfig) {
      // Retourner config par défaut si aucune configuration n'existe
      return NextResponse.json({
        mode: 'TEST',
        ifu: '',
        api_key: '',
        company_name: '',
        address: '',
      });
    }

    // Parser les données stockées en JSON dans un champ texte
    let configData = {};
    try {
      // Si les données sont stockées dans un champ JSON
      configData = mecefConfig.donnees_json 
        ? JSON.parse(mecefConfig.donnees_json as string)
        : {};
    } catch (e) {
      console.error('Erreur parsing config MeCef:', e);
    }

    return NextResponse.json({
      mode: configData.mode || 'TEST',
      ifu: configData.ifu || '',
      api_key: configData.api_key || '',
      company_name: configData.company_name || '',
      address: configData.address || '',
    });

  } catch (error) {
    console.error('Erreur GET mecef config:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { mode, ifu, api_key, company_name, address } = body;

    // Stocker la configuration MeCef
    const configData = JSON.stringify({
      mode,
      ifu,
      api_key,
      company_name,
      address,
      updated_at: new Date().toISOString(),
    });

    // Chercher si la config existe déjà
    const existingConfig = await prisma.configuration.findFirst({
      where: {
        cle: 'mecef_config',
      },
    });

    let result;
    if (existingConfig) {
      // Mettre à jour
      result = await prisma.configuration.update({
        where: {
          id: existingConfig.id,
        },
        data: {
          donnees_json: configData,
          updated_at: new Date(),
        },
      });
    } else {
      // Créer
      result = await prisma.configuration.create({
        data: {
          cle: 'mecef_config',
          nom_commerce: 'Config MeCef',
          devise: 'XOF',
          symbole_devise: 'FCFA',
          donnees_json: configData,
          created_by: session.user.id,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Configuration MeCef enregistrée',
    });

  } catch (error) {
    console.error('Erreur POST mecef config:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
