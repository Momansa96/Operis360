import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  MessageCircle, 
  Send, 
  FileText, 
  Receipt, 
  User, 
  Phone,
  CheckCircle2,
  AlertCircle,
  Settings,
  Clock,
  ExternalLink
} from 'lucide-react';

// Templates de messages predefinisjs
const MESSAGE_TEMPLATES = {
  facture_envoi: {
    label: 'Envoi de facture',
    template: `Bonjour {client_nom},

Veuillez trouver ci-joint votre facture n {numero_facture} d'un montant de {montant} FCFA.

Date d'echeance : {date_echeance}

Pour toute question, n'hesitez pas a nous contacter.

Cordialement,
{entreprise_nom}`,
  },
  facture_rappel: {
    label: 'Rappel de paiement',
    template: `Bonjour {client_nom},

Nous nous permettons de vous rappeler que la facture n {numero_facture} d'un montant de {montant} FCFA arrive a echeance le {date_echeance}.

Merci de proceder au reglement dans les meilleurs delais.

Cordialement,
{entreprise_nom}`,
  },
  facture_remerciement: {
    label: 'Remerciement paiement',
    template: `Bonjour {client_nom},

Nous accusons reception de votre paiement de {montant} FCFA pour la facture n {numero_facture}.

Merci pour votre confiance !

Cordialement,
{entreprise_nom}`,
  },
  devis_envoi: {
    label: 'Envoi de devis',
    template: `Bonjour {client_nom},

Suite a votre demande, veuillez trouver ci-joint notre devis n {numero_devis} d'un montant de {montant} FCFA.

Ce devis est valable jusqu'au {date_validite}.

N'hesitez pas a nous contacter pour toute question.

Cordialement,
{entreprise_nom}`,
  },
  commande_confirmation: {
    label: 'Confirmation commande',
    template: `Bonjour {client_nom},

Votre commande n {numero_commande} a bien ete enregistree.

Montant total : {montant} FCFA

Nous vous tiendrons informe de l'avancement.

Cordialement,
{entreprise_nom}`,
  },
  message_libre: {
    label: 'Message libre',
    template: '',
  },
};

export default function WhatsAppIntegration({
  client = null,
  facture = null,
  devis = null,
  onMessageSent,
  entrepriseNom = '',
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('message_libre');
  const [phoneNumber, setPhoneNumber] = useState(client?.telephone || '');
  const [message, setMessage] = useState('');
  const [includeDocument, setIncludeDocument] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentMessages, setSentMessages] = useState([]);

  // Remplacer les variables dans le template
  const processTemplate = (template) => {
    let processed = template;
    
    const variables = {
      client_nom: client?.nom || 'Client',
      numero_facture: facture?.numero || '',
      numero_devis: devis?.numero || '',
      numero_commande: facture?.numero || devis?.numero || '',
      montant: (facture?.montant_total || devis?.montant_total || 0).toLocaleString('fr-FR'),
      date_echeance: facture?.date_echeance ? new Date(facture.date_echeance).toLocaleDateString('fr-FR') : '',
      date_validite: devis?.date_validite ? new Date(devis.date_validite).toLocaleDateString('fr-FR') : '',
      entreprise_nom: entrepriseNom || 'Notre entreprise',
    };

    Object.entries(variables).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(`{${key}}`, 'g'), value);
    });

    return processed;
  };

  const handleTemplateChange = (templateKey) => {
    setSelectedTemplate(templateKey);
    const template = MESSAGE_TEMPLATES[templateKey];
    if (template) {
      setMessage(processTemplate(template.template));
    }
  };

  const formatPhoneForWhatsApp = (phone) => {
    // Nettoyer le numero
    let cleaned = phone.replace(/[\s\-\(\)]/g, '');
    
    // Ajouter l'indicatif si manquant (229 pour Benin par defaut)
    if (!cleaned.startsWith('+') && !cleaned.startsWith('00')) {
      if (cleaned.startsWith('0')) {
        cleaned = '229' + cleaned.substring(1);
      } else {
        cleaned = '229' + cleaned;
      }
    }
    
    // Supprimer le + ou 00 initial
    cleaned = cleaned.replace(/^(\+|00)/, '');
    
    return cleaned;
  };

  const sendViaWhatsApp = () => {
    if (!phoneNumber || !message) {
      alert('Veuillez remplir le numero et le message');
      return;
    }

    setIsSending(true);

    try {
      const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
      
      // Ouvrir WhatsApp
      window.open(whatsappUrl, '_blank');

      // Enregistrer l'envoi
      const newMessage = {
        id: Date.now(),
        phone: phoneNumber,
        template: selectedTemplate,
        date: new Date().toISOString(),
        client: client?.nom,
        facture: facture?.numero,
      };
      
      setSentMessages(prev => [newMessage, ...prev]);
      
      if (onMessageSent) {
        onMessageSent(newMessage);
      }

      // Fermer le dialog
      setTimeout(() => {
        setShowDialog(false);
        setIsSending(false);
      }, 1000);
    } catch (error) {
      console.error('Erreur envoi WhatsApp:', error);
      setIsSending(false);
      alert('Erreur lors de l\'envoi');
    }
  };

  const openDialog = () => {
    setPhoneNumber(client?.telephone || '');
    setSelectedTemplate('message_libre');
    setMessage('');
    setIncludeDocument(false);
    setShowDialog(true);
  };

  return (
    <>
      {/* Bouton d'envoi WhatsApp */}
      <Button
        onClick={openDialog}
        variant="outline"
        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
      >
        <MessageCircle className="w-4 h-4 mr-2" />
        WhatsApp
      </Button>

      {/* Dialog d'envoi */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              Envoyer via WhatsApp
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Destinataire */}
            <div>
              <Label htmlFor="phone">Numero de telephone</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+229 XX XX XX XX"
                  className="flex-1"
                />
                {client && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {client.nom}
                  </Badge>
                )}
              </div>
            </div>

            {/* Template */}
            <div>
              <Label>Type de message</Label>
              <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MESSAGE_TEMPLATES).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Message */}
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={8}
                className="mt-1 font-mono text-sm"
                placeholder="Saisissez votre message..."
              />
              <p className="text-xs text-slate-500 mt-1">
                {message.length} caracteres
              </p>
            </div>

            {/* Info document */}
            {(facture || devis) && (
              <Card className="bg-slate-50 border-slate-200">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {facture ? (
                        <Receipt className="w-4 h-4 text-blue-600" />
                      ) : (
                        <FileText className="w-4 h-4 text-amber-600" />
                      )}
                      <span className="text-sm font-medium">
                        {facture ? `Facture ${facture.numero}` : `Devis ${devis.numero}`}
                      </span>
                    </div>
                    <span className="text-sm font-bold">
                      {((facture?.montant_total || devis?.montant_total || 0)).toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Note */}
            <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
              <p className="text-amber-800">
                Le message sera ouvert dans WhatsApp Web ou l'application WhatsApp.
                Vous devrez confirmer l'envoi manuellement.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Annuler
            </Button>
            <Button
              onClick={sendViaWhatsApp}
              disabled={!phoneNumber || !message || isSending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isSending ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Ouverture...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer via WhatsApp
                  <ExternalLink className="w-3 h-3 ml-1" />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Composant pour envoyer un message rapide
export function WhatsAppQuickSend({ phoneNumber, message, buttonText = "WhatsApp", size = "default" }) {
  const formatPhoneForWhatsApp = (phone) => {
    let cleaned = phone.replace(/[\s\-\(\)]/g, '');
    if (!cleaned.startsWith('+') && !cleaned.startsWith('00')) {
      if (cleaned.startsWith('0')) {
        cleaned = '229' + cleaned.substring(1);
      } else {
        cleaned = '229' + cleaned;
      }
    }
    cleaned = cleaned.replace(/^(\+|00)/, '');
    return cleaned;
  };

  const handleClick = () => {
    if (!phoneNumber) return;
    
    const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
    const encodedMessage = message ? encodeURIComponent(message) : '';
    const url = `https://wa.me/${formattedPhone}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
    
    window.open(url, '_blank');
  };

  return (
    <Button
      onClick={handleClick}
      variant="outline"
      size={size}
      className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
      disabled={!phoneNumber}
    >
      <MessageCircle className="w-4 h-4 mr-1" />
      {buttonText}
    </Button>
  );
}

