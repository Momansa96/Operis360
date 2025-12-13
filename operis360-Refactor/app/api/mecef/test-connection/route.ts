import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { api_url, api_token } = body;

    if (!api_url || !api_token) {
      return NextResponse.json(
        { error: 'URL et Token requis' },
        { status: 400 }
      );
    }

    // Tester la connexion à l'API MeCef en appelant /api/info/status
    const testUrl = `${api_url}/api/info/status`;
    
    const response = await fetch(testUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${api_token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json({
        success: true,
        message: 'Connexion réussie à l\'API MeCef',
        status: data,
      });
    } else {
      const errorText = await response.text();
      return NextResponse.json({
        success: false,
        error: `Erreur ${response.status}: ${errorText}`,
      }, { status: 200 }); // On retourne 200 mais avec success:false
    }

  } catch (error) {
    console.error('Erreur test connexion MeCef:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Erreur de connexion',
    }, { status: 200 });
  }
}
