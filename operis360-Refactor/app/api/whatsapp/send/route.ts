import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

const WHATSAPP_API_URL = 'https://graph.facebook.com/v22.0';
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '820586364480186';
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
// Mode test: utilise uniquement les templates approuves
const TEST_MODE = process.env.WHATSAPP_TEST_MODE !== 'false';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 });
    }

    const body = await request.json();
    const { to, type, message, template, useTemplate } = body;

    if (!to) {
      return NextResponse.json({ error: 'Numero de telephone requis' }, { status: 400 });
    }

    // Formater le numero (supprimer espaces, tirets, etc.)
    let phoneNumber = to.replace(/[\s\-\(\)]/g, '');
    
    // Ajouter l'indicatif si manquant
    if (!phoneNumber.startsWith('+') && !phoneNumber.startsWith('00')) {
      if (phoneNumber.startsWith('0')) {
        phoneNumber = '229' + phoneNumber.substring(1);
      } else if (!phoneNumber.startsWith('229')) {
        phoneNumber = '229' + phoneNumber;
      }
    }
    phoneNumber = phoneNumber.replace(/^(\+|00)/, '');

    let requestBody: any = {
      messaging_product: 'whatsapp',
      to: phoneNumber,
    };

    // En mode test, utiliser le template hello_world par defaut
    if (TEST_MODE || useTemplate || (type === 'template')) {
      requestBody.type = 'template';
      requestBody.template = {
        name: template?.name || 'hello_world',
        language: {
          code: template?.language || 'en_US',
        },
      };

      // Ajouter les composants si presents (pour les variables du template)
      if (template?.components) {
        requestBody.template.components = template.components;
      }
    } else {
      // Envoi de message texte simple (production uniquement)
      requestBody.type = 'text';
      requestBody.text = {
        body: message || 'Message de test',
        preview_url: false,
      };
    }

    const response = await fetch(`${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('WhatsApp API Error:', data);
      return NextResponse.json(
        { 
          error: data.error?.message || 'Erreur envoi WhatsApp',
          details: data.error 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      message_id: data.messages?.[0]?.id,
      status: 'sent',
      to: phoneNumber,
      test_mode: TEST_MODE,
      note: TEST_MODE ? 'Mode test: template hello_world envoye. Message prevu: ' + (message || '').substring(0, 100) : undefined,
    });

  } catch (error) {
    console.error('Erreur WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erreur serveur WhatsApp' },
      { status: 500 }
    );
  }
}
