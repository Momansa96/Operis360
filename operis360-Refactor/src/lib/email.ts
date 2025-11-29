import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@operis360.com';
const APP_NAME = 'Operis360';
const APP_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000';

// Types pour les emails
type EmailResult = {
  success: boolean;
  error?: string;
};

/**
 * Template de base pour les emails
 */
const getEmailTemplate = (content: string) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .content {
            background: #ffffff;
            padding: 30px;
            border: 1px solid #e5e7eb;
            border-top: none;
          }
          .button {
            display: inline-block;
            padding: 12px 30px;
            background: #2563eb;
            color: white !important;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
            font-weight: 600;
          }
          .footer {
            text-align: center;
            padding: 20px;
            color: #6b7280;
            font-size: 14px;
            border-top: 1px solid #e5e7eb;
          }
          .info-box {
            background: #f3f4f6;
            padding: 15px;
            border-left: 4px solid #2563eb;
            margin: 20px 0;
            border-radius: 4px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${APP_NAME}</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${APP_NAME}. Tous droits réservés.</p>
          <p style="font-size: 12px; color: #9ca3af;">
            Cet email a été envoyé automatiquement. Merci de ne pas y répondre.
          </p>
        </div>
      </body>
    </html>
  `;
};

/**
 * Envoyer un email de bienvenue lors de l'inscription
 */
export async function sendWelcomeEmail(
  email: string,
  name: string,
  verificationToken?: string
): Promise<EmailResult> {
  try {
    const verificationLink = verificationToken
      ? `${APP_URL}/verify-email?token=${verificationToken}`
      : null;

    const content = `
      <h2>Bienvenue sur ${APP_NAME} !</h2>
      <p>Bonjour ${name},</p>
      <p>Nous sommes ravis de vous accueillir sur ${APP_NAME}, votre solution complète de gestion d'entreprise.</p>

      ${verificationLink ? `
        <div class="info-box">
          <strong>📧 Vérifiez votre adresse email</strong>
          <p>Pour une meilleure sécurité de votre compte, nous vous recommandons de vérifier votre adresse email :</p>
          <a href="${verificationLink}" class="button">Vérifier mon email</a>
          <p style="font-size: 12px; color: #6b7280; margin-top: 10px;">
            Ce lien est valide pendant 24 heures.
          </p>
        </div>
      ` : ''}

      <h3>Prochaines étapes :</h3>
      <ol>
        <li><strong>Activez votre compte</strong> - Choisissez un plan d'abonnement ou attendez l'activation manuelle</li>
        <li><strong>Explorez la plateforme</strong> - Découvrez toutes les fonctionnalités disponibles</li>
        <li><strong>Contactez-nous</strong> - Notre équipe est là pour vous aider</li>
      </ol>

      <div class="info-box">
        <p><strong>Votre compte :</strong></p>
        <p>📧 Email : ${email}<br>
        📅 Date de création : ${new Date().toLocaleDateString('fr-FR')}</p>
      </div>

      <p>Pour activer votre compte et accéder à toutes les fonctionnalités :</p>
      <a href="${APP_URL}/pending-activation" class="button">Activer mon compte</a>

      <p>À très bientôt sur ${APP_NAME} !</p>
    `;

    const result = await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `Bienvenue sur ${APP_NAME} !`,
      html: getEmailTemplate(content),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur lors de l\'envoi de l\'email de bienvenue:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Envoyer un email de notification d'activation de compte
 */
export async function sendAccountActivationEmail(
  email: string,
  name: string,
  subscriptionExpiry: Date
): Promise<EmailResult> {
  try {
    const expiryDate = new Date(subscriptionExpiry).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const content = `
      <h2>🎉 Votre compte a été activé !</h2>
      <p>Bonjour ${name},</p>
      <p>Excellente nouvelle ! Votre compte ${APP_NAME} est maintenant <strong>actif</strong>.</p>

      <div class="info-box">
        <p><strong>Détails de votre abonnement :</strong></p>
        <p>
          📅 Date d'activation : ${new Date().toLocaleDateString('fr-FR')}<br>
          ⏰ Date d'expiration : ${expiryDate}<br>
          ✅ Statut : Actif
        </p>
      </div>

      <p>Vous avez maintenant accès à toutes les fonctionnalités de la plateforme :</p>
      <ul>
        <li>Gestion des clients et fournisseurs</li>
        <li>Facturation et devis</li>
        <li>Suivi des stocks</li>
        <li>Tableau de bord analytique</li>
        <li>Et bien plus encore...</li>
      </ul>

      <p>Connectez-vous dès maintenant pour commencer :</p>
      <a href="${APP_URL}/login" class="button">Se connecter</a>

      <p>Besoin d'aide ? Notre équipe support est à votre disposition.</p>
      <p>Bonne utilisation de ${APP_NAME} !</p>
    `;

    const result = await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `✅ Votre compte ${APP_NAME} est activé !`,
      html: getEmailTemplate(content),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur lors de l\'envoi de l\'email d\'activation:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Envoyer un email de réinitialisation de mot de passe
 */
export async function sendPasswordResetEmail(
  email: string,
  resetToken: string
): Promise<EmailResult> {
  try {
    const resetLink = `${APP_URL}/reset-password?token=${resetToken}`;

    const content = `
      <h2>🔐 Réinitialisation de votre mot de passe</h2>
      <p>Bonjour,</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe sur ${APP_NAME}.</p>

      <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
      <a href="${resetLink}" class="button">Réinitialiser mon mot de passe</a>

      <div class="info-box">
        <p><strong>⚠️ Important :</strong></p>
        <ul style="margin: 10px 0; padding-left: 20px;">
          <li>Ce lien est valide pendant <strong>1 heure</strong></li>
          <li>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email</li>
          <li>Votre mot de passe actuel reste inchangé tant que vous ne créez pas un nouveau</li>
        </ul>
      </div>

      <p style="font-size: 14px; color: #6b7280;">
        Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
        <code style="background: #f3f4f6; padding: 5px 10px; border-radius: 4px; display: inline-block; margin-top: 5px;">
          ${resetLink}
        </code>
      </p>
    `;

    const result = await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `Réinitialisation de votre mot de passe - ${APP_NAME}`,
      html: getEmailTemplate(content),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur lors de l\'envoi de l\'email de réinitialisation:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Envoyer un email de confirmation de changement de mot de passe
 */
export async function sendPasswordChangedEmail(
  email: string,
  name: string
): Promise<EmailResult> {
  try {
    const content = `
      <h2>✅ Mot de passe modifié avec succès</h2>
      <p>Bonjour ${name},</p>
      <p>Votre mot de passe ${APP_NAME} a été modifié avec succès.</p>

      <div class="info-box">
        <p><strong>📅 Date de modification :</strong> ${new Date().toLocaleString('fr-FR')}</p>
      </div>

      <p><strong>⚠️ Vous n'êtes pas à l'origine de ce changement ?</strong></p>
      <p>Si vous n'avez pas demandé cette modification, veuillez contacter immédiatement notre équipe support pour sécuriser votre compte.</p>

      <a href="${APP_URL}/login" class="button">Se connecter</a>
    `;

    const result = await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `Confirmation de changement de mot de passe - ${APP_NAME}`,
      html: getEmailTemplate(content),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur lors de l\'envoi de l\'email de confirmation:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Envoyer un email de vérification d'adresse email
 */
export async function sendEmailVerification(
  email: string,
  verificationToken: string
): Promise<EmailResult> {
  try {
    const verificationLink = `${APP_URL}/verify-email?token=${verificationToken}`;

    const content = `
      <h2>📧 Vérifiez votre adresse email</h2>
      <p>Bonjour,</p>
      <p>Merci de vérifier votre adresse email pour ${APP_NAME}.</p>

      <p>Cliquez sur le bouton ci-dessous pour confirmer votre adresse email :</p>
      <a href="${verificationLink}" class="button">Vérifier mon email</a>

      <div class="info-box">
        <p><strong>⏰ Ce lien expire dans 24 heures</strong></p>
      </div>

      <p style="font-size: 14px; color: #6b7280;">
        Si le bouton ne fonctionne pas, copiez ce lien :<br>
        <code style="background: #f3f4f6; padding: 5px 10px; border-radius: 4px; display: inline-block; margin-top: 5px;">
          ${verificationLink}
        </code>
      </p>
    `;

    const result = await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `Vérification de votre email - ${APP_NAME}`,
      html: getEmailTemplate(content),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur lors de l\'envoi de l\'email de vérification:', error);
    return { success: false, error: error.message };
  }
}
