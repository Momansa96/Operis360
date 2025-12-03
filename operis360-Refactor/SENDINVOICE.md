📋 Plan d'implémentation - Envoi de factures/devis par
email

🎯 Phase 1 : Base de données et modèles (2-3h)

1.1 Étendre le schéma Prisma

Fichier : prisma/schema.prisma

model Configuration {
// Champs existants...

    // 🆕 Configuration SMTP
    smtp_host          String?   // smtp.gmail.com, 
smtp.office365.com
smtp_port          Int?      @default(587)
smtp_secure        Boolean?  @default(false) // true
pour port 465 (SSL)
smtp_user          String?   // Email de connexion
smtp_password      String?   // Mot de passe chiffré
smtp_from_name     String?   // "Mon Entreprise SARL"
smtp_enabled       Boolean?  @default(false)

    // 🆕 Paramètres email
    email_signature    String?   // Signature HTML pour 
les emails
email_logo_url     String?   // Logo dans les emails
(peut être différent)

    @@index([smtp_enabled])
}

// 🆕 Historique des envois
model EmailLog {
id              String    @id @default(cuid())
type            String    // 'facture' | 'devis' |
'rappel' | 'remerciement'
document_type   String    // 'facture' | 'devis'
document_id     String    // ID du document
recipient_email String
recipient_name  String?
subject         String
status          String    @default('pending') //
'pending' | 'sent' | 'failed' | 'bounced'
message_id      String?   // ID du message SMTP
error_message   String?
sent_at         DateTime?
created_by      String
created_date    DateTime  @default(now())

    @@index([document_id])
    @@index([document_type])
    @@index([created_by])
    @@index([status])
    @@index([created_date])
}

Tâches :
- Modifier prisma/schema.prisma
- Créer la migration : npx prisma migrate dev --name
  add_smtp_and_email_log
- Générer le client Prisma : npx prisma generate

  ---
🎯 Phase 2 : Utilitaires et sécurité (2-3h)

2.1 Système de chiffrement des mots de passe

Fichier : src/lib/encryption.ts

import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY =
process.env.SMTP_ENCRYPTION_KEY!; // 64 hex chars (32
bytes)
const IV_LENGTH = 16;

export function encryptPassword(password: string):
string {
const iv = crypto.randomBytes(IV_LENGTH);
const cipher = crypto.createCipheriv(
ALGORITHM,
Buffer.from(ENCRYPTION_KEY, 'hex'),
iv
);
let encrypted = cipher.update(password, 'utf8',
'hex');
encrypted += cipher.final('hex');
return iv.toString('hex') + ':' + encrypted;
}

export function decryptPassword(encryptedData: string):
string {
const parts = encryptedData.split(':');
const iv = Buffer.from(parts[0], 'hex');
const encryptedText = parts[1];
const decipher = crypto.createDecipheriv(
ALGORITHM,
Buffer.from(ENCRYPTION_KEY, 'hex'),
iv
);
let decrypted = decipher.update(encryptedText, 'hex',
'utf8');
decrypted += decipher.final('utf8');
return decrypted;
}

// Générer une clé pour .env
export function generateEncryptionKey(): string {
return crypto.randomBytes(32).toString('hex');
}

Tâches :
- Créer src/lib/encryption.ts
- Ajouter SMTP_ENCRYPTION_KEY dans .env : node -e
  "console.log(require('crypto').randomBytes(32).toString
  ('hex'))"

2.2 Service d'envoi d'emails (Nodemailer)

Fichier : src/lib/emailSender.ts

import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';
import { decryptPassword } from './encryption';

export async function getSmtpTransporter(userId:
string) {
const config = await prisma.configuration.findFirst({
where: { created_by: userId },
});

    if (!config?.smtp_enabled || !config.smtp_host) {
      throw new Error('Configuration SMTP non activée ou 
incomplète');
}

    const password = config.smtp_password
      ? decryptPassword(config.smtp_password)
      : '';

    return nodemailer.createTransport({
      host: config.smtp_host,
      port: config.smtp_port || 587,
      secure: config.smtp_secure || false,
      auth: {
        user: config.smtp_user,
        pass: password,
      },
    });
}

export async function testSmtpConnection(userId:
string) {
const transporter = await getSmtpTransporter(userId);
return await transporter.verify();
}

export async function sendEmail(
userId: string,
options: {
to: string;
toName?: string;
subject: string;
html: string;
attachments?: any[];
}
) {
const transporter = await getSmtpTransporter(userId);
const config = await prisma.configuration.findFirst({
where: { created_by: userId },
});

    const mailOptions = {
      from: `"${config.smtp_from_name || 
config.nom_entreprise}" <${config.smtp_user}>`,
      to: options.toName ? `"${options.toName}"
<${options.to}>` : options.to,
subject: options.subject,
html: options.html,
attachments: options.attachments || [],
};

    return await transporter.sendMail(mailOptions);
}

Tâches :
- Installer Nodemailer : npm install nodemailer
  @types/nodemailer
- Créer src/lib/emailSender.ts

2.3 Générateur de templates email HTML

Fichier : src/lib/emailTemplates.ts

export function getFactureEmailTemplate(data: {
clientNom: string;
numeroFacture: string;
montantTotal: string;
dateEmission: string;
dateEcheance?: string;
entrepriseNom: string;
entrepriseLogo?: string;
signature?: string;
}) {
return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; line-height:
   1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; 
  padding: 20px; }
      .header { background: linear-gradient(135deg, 
  #1e3a8a 0%, #1e40af 100%); color: white; padding: 30px;
   text-align: center; }
      .logo { max-width: 150px; margin-bottom: 15px; }
      .content { background: #f8fafc; padding: 30px; 
  border-radius: 8px; margin: 20px 0; }
      .info-box { background: white; padding: 15px; 
  border-left: 4px solid #1e3a8a; margin: 15px 0; }
      .footer { text-align: center; color: #64748b; 
  font-size: 12px; margin-top: 30px; }
      .button { display: inline-block; background: 
  #1e3a8a; color: white; padding: 12px 30px; 
  text-decoration: none; border-radius: 5px; margin: 20px
   0; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        ${data.entrepriseLogo ? `<img 
  src="${data.entrepriseLogo}" alt="Logo" class="logo">` 
  : ''}
        <h1>${data.entrepriseNom}</h1>
      </div>

      <div class="content">
        <h2>Bonjour ${data.clientNom},</h2>
        <p>Veuillez trouver ci-joint votre facture.</p>
        
        <div class="info-box">
          <strong>Facture N°:</strong> 
${data.numeroFacture}<br>
<strong>Date d'émission:</strong>
${data.dateEmission}<br>
${data.dateEcheance ? `<strong>Date 
  d'échéance:</strong> ${data.dateEcheance}<br>` : ''}
<strong>Montant total:</strong> <span
style="font-size: 18px; color:
#1e3a8a;">${data.montantTotal}</span>
</div>

        <p>Le PDF de la facture est joint à cet 
email.</p>
<p>Pour toute question, n'hésitez pas à nous
contacter.</p>

        ${data.signature || `<p>Cordialement,<br><strong>
${data.entrepriseNom}</strong></p>`}
</div>

      <div class="footer">
        <p>Cet email a été envoyé automatiquement depuis 
Operis360</p>
</div>
</div>
  </body>
  </html>
    `;
  }

export function getDevisEmailTemplate(/* similaire */)
{ /* ... */ }
export function getRappelPaiementTemplate(/* similaire
*/) { /* ... */ }
export function getRemerciementPaiementTemplate(/*
similaire */) { /* ... */ }

Tâches :
- Créer src/lib/emailTemplates.ts avec 4 templates

  ---
🎯 Phase 3 : API Routes (3-4h)

3.1 Route de configuration SMTP

Fichier : app/api/configuration/smtp/route.ts

import { NextRequest, NextResponse } from
'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { encryptPassword, decryptPassword } from
'@/lib/encryption';
import { testSmtpConnection } from '@/lib/emailSender';

export async function GET(request: NextRequest) {
const session = await auth();
if (!session?.user?.id) {
return NextResponse.json({ error: 'Non autorisé' },
{ status: 401 });
}

    const config = await prisma.configuration.findFirst({
      where: { created_by: session.user.id },
      select: {
        smtp_host: true,
        smtp_port: true,
        smtp_secure: true,
        smtp_user: true,
        smtp_from_name: true,
        smtp_enabled: true,
        // Ne jamais renvoyer le mot de passe
      },
    });

    return NextResponse.json(config || {});
}

export async function POST(request: NextRequest) {
const session = await auth();
if (!session?.user?.id) {
return NextResponse.json({ error: 'Non autorisé' },
{ status: 401 });
}

    const body = await request.json();
    const {
      smtp_host,
      smtp_port,
      smtp_secure,
      smtp_user,
      smtp_password,
      smtp_from_name,
      smtp_enabled
    } = body;

    // Chiffrer le mot de passe
    const encryptedPassword = smtp_password
      ? encryptPassword(smtp_password)
      : undefined;

    const config = await prisma.configuration.upsert({
      where: {
        cle: `config_${session.user.id}`,
      },
      update: {
        smtp_host,
        smtp_port: parseInt(smtp_port),
        smtp_secure,
        smtp_user,
        ...(encryptedPassword && { smtp_password:
encryptedPassword }),
smtp_from_name,
smtp_enabled,
},
create: {
cle: `config_${session.user.id}`,
created_by: session.user.id,
smtp_host,
smtp_port: parseInt(smtp_port),
smtp_secure,
smtp_user,
smtp_password: encryptedPassword,
smtp_from_name,
smtp_enabled,
},
});

    return NextResponse.json({ success: true, config });
}

Fichier : app/api/configuration/smtp/test/route.ts

export async function POST(request: NextRequest) {
const session = await auth();
if (!session?.user?.id) {
return NextResponse.json({ error: 'Non autorisé' },
{ status: 401 });
}

    try {
      await testSmtpConnection(session.user.id);
      return NextResponse.json({ success: true, message:
'Connexion SMTP réussie !' });
} catch (error: any) {
return NextResponse.json(
{ success: false, error: error.message },
{ status: 400 }
);
}
}

Tâches :
- Créer app/api/configuration/smtp/route.ts
- Créer app/api/configuration/smtp/test/route.ts

3.2 Route d'envoi de factures/devis par email

Fichier : app/api/documents/send-email/route.ts

import { NextRequest, NextResponse } from
'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/emailSender';
import { getFactureEmailTemplate, getDevisEmailTemplate
} from '@/lib/emailTemplates';
import { generatePDFBuffer } from
'@/lib/pdfServerGenerator';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export async function POST(request: NextRequest) {
const session = await auth();
if (!session?.user?.id) {
return NextResponse.json({ error: 'Non autorisé' },
{ status: 401 });
}

    const body = await request.json();
    const { documentId, documentType, recipientEmail,
recipientName, templateType } = body;

    try {
      // Récupérer le document
      let document, client, config;

      if (documentType === 'facture') {
        document = await prisma.facture.findUnique({
          where: { id: documentId },
          include: { client: true },
        });
        client = document.client;
      } else {
        document = await prisma.devis.findUnique({
          where: { id: documentId },
          include: { client: true },
        });
        client = document.client;
      }

      if (!document) {
        return NextResponse.json({ error: 'Document non 
trouvé' }, { status: 404 });
}

      config = await prisma.configuration.findFirst({
        where: { created_by: session.user.id },
      });

      // Générer le PDF
      const pdfBuffer = await generatePDFBuffer(document,
documentType, config);

      // Préparer les données pour le template email
      const emailData = {
        clientNom: recipientName || client.nom,
        numeroFacture: document.numero,
        montantTotal:
`${document.montant_total.toLocaleString('fr-FR')} 
${config.devise || 'FCFA'}`,
dateEmission: format(new
Date(document.date_emission), 'dd MMMM yyyy', { locale:
fr }),
dateEcheance: document.date_echeance
? format(new Date(document.date_echeance), 'dd
MMMM yyyy', { locale: fr })
: undefined,
entrepriseNom: config.nom_entreprise || 'Notre
entreprise',
entrepriseLogo: config.logo_url,
signature: config.email_signature,
};

      // Générer le HTML
      const htmlContent = documentType === 'facture'
        ? getFactureEmailTemplate(emailData)
        : getDevisEmailTemplate(emailData);

      // Envoyer l'email
      const result = await sendEmail(session.user.id, {
        to: recipientEmail || client.email,
        toName: recipientName || client.nom,
        subject: `${documentType === 'facture' ? 
'Facture' : 'Devis'} ${document.numero}`,
        html: htmlContent,
        attachments: [
          {
            filename: `${documentType === 'facture' ?
'Facture' : 'Devis'}-${document.numero}.pdf`,
content: pdfBuffer,
contentType: 'application/pdf',
},
],
});

      // Logger l'envoi
      await prisma.emailLog.create({
        data: {
          type: templateType || 'envoi',
          document_type: documentType,
          document_id: documentId,
          recipient_email: recipientEmail ||
client.email,
recipient_name: recipientName || client.nom,
subject: `${documentType === 'facture' ? 
  'Facture' : 'Devis'} ${document.numero}`,
status: 'sent',
message_id: result.messageId,
sent_at: new Date(),
created_by: session.user.id,
},
});

      return NextResponse.json({
        success: true,
        messageId: result.messageId,
      });

    } catch (error: any) {
      console.error('Erreur envoi email:', error);

      // Logger l'échec
      await prisma.emailLog.create({
        data: {
          type: 'envoi',
          document_type: documentType,
          document_id: documentId,
          recipient_email: recipientEmail,
          recipient_name: recipientName,
          subject: `${documentType} ${documentId}`,
          status: 'failed',
          error_message: error.message,
          created_by: session.user.id,
        },
      });

      return NextResponse.json(
        { error: error.message || 'Erreur lors de 
l\'envoi' },
{ status: 500 }
);
}
}

Tâches :
- Créer app/api/documents/send-email/route.ts
- Créer src/lib/pdfServerGenerator.ts (génération PDF
  côté serveur avec Puppeteer ou jsPDF)

  ---
🎯 Phase 4 : Interface utilisateur (4-5h)

4.1 Page de configuration SMTP

Fichier : src/components/configuration/SmtpConfig.tsx

Composant avec :
- Formulaire de configuration SMTP
- Bouton "Tester la connexion"
- Instructions par fournisseur (Gmail, Outlook, etc.)
- Champs : host, port, user, password, secure,
  from_name

4.2 Composant d'envoi d'email dans Documents

Fichier : src/components/documents/EmailSendDialog.tsx

Composant avec :
- Sélection destinataire (email du client par défaut)
- Prévisualisation du template email
- Sélection type de message (envoi, rappel,
  remerciement)
- Bouton d'envoi avec état de chargement
- Affichage succès/erreur

4.3 Modifier Documents.jsx

Ajouter bouton "Envoyer par email" à côté du bouton
WhatsApp

4.4 Historique des envois

Fichier : src/components/documents/EmailHistory.tsx

Liste des emails envoyés pour un document avec :
- Date d'envoi
- Destinataire
- Type de message
- Statut (envoyé/échoué)

Tâches :
- Créer src/components/configuration/SmtpConfig.tsx
- Créer src/components/documents/EmailSendDialog.tsx
- Créer src/components/documents/EmailHistory.tsx
- Modifier src/views/Documents.jsx pour ajouter le
  bouton email
- Ajouter section SMTP dans src/views/Configuration.jsx

  ---
🎯 Phase 5 : Tests et documentation (2h)

5.1 Tests

- Tester connexion SMTP avec Gmail
- Tester connexion SMTP avec Outlook
- Tester envoi facture avec PDF
- Tester envoi devis
- Tester les différents templates
- Tester le chiffrement/déchiffrement
- Tester les logs d'envoi

5.2 Documentation

- Guide de configuration SMTP (Gmail, Outlook)
- Instructions pour créer un mot de passe d'application
- Mettre à jour README.md avec la nouvelle
  fonctionnalité

  ---
📦 Résumé des fichiers à créer/modifier

Nouveaux fichiers (13)

1. src/lib/encryption.ts
2. src/lib/emailSender.ts
3. src/lib/emailTemplates.ts
4. src/lib/pdfServerGenerator.ts
5. app/api/configuration/smtp/route.ts
6. app/api/configuration/smtp/test/route.ts
7. app/api/documents/send-email/route.ts
8. src/components/configuration/SmtpConfig.tsx
9. src/components/documents/EmailSendDialog.tsx
10. src/components/documents/EmailHistory.tsx

Fichiers à modifier (3)

11. prisma/schema.prisma
12. src/views/Documents.jsx
13. src/views/Configuration.jsx

Variables d'environnement

14. .env - Ajouter SMTP_ENCRYPTION_KEY

  ---
⏱️ Estimation totale : 13-17 heures
