import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendPasswordResetEmail } from '@/lib/email';
import { randomBytes } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validation
    if (!email) {
      return NextResponse.json(
        { error: 'Email requis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Pour des raisons de sécurité, on retourne toujours un succès
    // même si l'email n'existe pas (évite l'énumération d'utilisateurs)
    if (!user) {
      return NextResponse.json(
        {
          message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.',
          success: true
        },
        { status: 200 }
      );
    }

    // Générer un token de réinitialisation
    const resetToken = randomBytes(32).toString('hex');
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 1); // Valide 1h

    // Supprimer les anciens tokens de reset pour cet email
    await prisma.verificationToken.deleteMany({
      where: {
        identifier: `reset:${email}`,
      },
    });

    // Créer le nouveau token
    await prisma.verificationToken.create({
      data: {
        identifier: `reset:${email}`,
        token: resetToken,
        expires: tokenExpiry,
      },
    });

    // Envoyer l'email de réinitialisation
    const emailResult = await sendPasswordResetEmail(email, resetToken);

    if (!emailResult.success) {
      console.error('Erreur envoi email reset:', emailResult.error);
      // Ne pas révéler l'erreur à l'utilisateur pour des raisons de sécurité
    }

    return NextResponse.json(
      {
        message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.',
        success: true
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error in forgot-password:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la demande de réinitialisation' },
      { status: 500 }
    );
  }
}
