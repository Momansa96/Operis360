import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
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
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  Loader2
} from 'lucide-react';

// Templates de messages predefinis
const MESSAGE_TEMPLATES = {
  facture_envoi: {
    label: 'Envoi de facture',
    template: `Bonjour {client_nom},

Veuillez trouver ci-joint votre facture n {numero_facture} d'un montant de {montant} FCFA.

Date d'echeance : {date_echeance}

Voir la facture : {lien_facture}

Pour toute question, n'hesitez pas a nous contacter.

Cordialement,
{entreprise_nom}`,
  },
  facture_rappel: {
    label: 'Rappel de paiement',
    template: `Bonjour {client_nom},

Nous nous permettons de vous rappeler que la facture n {numero_facture} d'un montant de {montant} FCFA arrive a echeance le {date_echeance}.

Voir la facture : {lien_facture}

Merci de proceder au reglement dans les meilleurs delais.

Cordialement,
{entreprise_nom}`,
  },
  facture_retard: {
    label: 'Facture en retard',
    template: `Bonjour {client_nom},

Nous constatons que la facture n {numero_facture} d'un montant de {montant} FCFA est en retard de paiement (echeance: {date_echeance}).

Voir la facture : {lien_facture}

Nous vous prions de bien vouloir regulariser votre situation dans les plus brefs delais.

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

Voir le devis : {lien_devis}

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
  const [useApi, setUseApi] = useState(true); // Utiliser l'API Meta par defaut
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);

  // Remplacer les variables dans le template
  const processTemplate = (template) => {
    let processed = template;
    
    // Generer les liens vers les documents
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const lienFacture = facture?.id ? `${baseUrl}/documents?facture=${facture.id}` : '';
    const lienDevis = devis?.id ? `${baseUrl}/documents?devis=${devis.id}` : '';
    
    const variables = {
      client_nom: client?.nom || 'Client',
      numero_facture: facture?.numero || '',
      numero_devis: devis?.numero || '',
      numero_commande: facture?.numero || devis?.numero || '',
      montant: (facture?.montant_total || devis?.montant_total || 0).toLocaleString('fr-FR'),
      date_echeance: facture?.date_echeance ? new Date(facture.date_echeance).toLocaleDateString('fr-FR') : '',
      date_validite: devis?.date_validite ? new Date(devis.date_validite).toLocaleDateString('fr-FR') : '',
      entreprise_nom: entrepriseNom || 'Notre entreprise',
      lien_facture: lienFacture,
      lien_devis: lienDevis,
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
    setSendResult(null);
  };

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

  // Envoi via API Meta WhatsApp Business
  const sendViaApi = async () => {
    setIsSending(true);
    setSendResult(null);

    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phoneNumber,
          type: 'text',
          message: message,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSendResult({ 
          success: true, 
          message: 'Message envoye avec succes !'
        });
        
        if (onMessageSent) {
          onMessageSent({
            id: data.message_id,
            phone: phoneNumber,
            template: selectedTemplate,
            date: new Date().toISOString(),
            client: client?.nom,
            facture: facture?.numero,
            method: 'api',
            originalMessage: message, // Garder le message original
          });
        }
      } else {
        setSendResult({ 
          success: false, 
          message: data.error || 'Erreur lors de l\'envoi',
          details: data.details 
        });
      }
    } catch (error) {
      console.error('Erreur envoi WhatsApp:', error);
      setSendResult({ success: false, message: 'Erreur de connexion' });
    } finally {
      setIsSending(false);
    }
  };

  // Envoi via lien wa.me (fallback)
  const sendViaLink = () => {
    const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    
    setSendResult({ success: true, message: 'WhatsApp ouvert dans un nouvel onglet' });
    
    if (onMessageSent) {
      onMessageSent({
        id: Date.now(),
        phone: phoneNumber,
        template: selectedTemplate,
        date: new Date().toISOString(),
        client: client?.nom,
        facture: facture?.numero,
        method: 'link',
      });
    }
  };

  const handleSend = () => {
    if (!phoneNumber || !message) {
      setSendResult({ success: false, message: 'Numero et message requis' });
      return;
    }

    if (useApi) {
      sendViaApi();
    } else {
      sendViaLink();
    }
  };

  const openDialog = () => {
    setPhoneNumber(client?.telephone || '');
    setSelectedTemplate('message_libre');
    setMessage('');
    setSendResult(null);
    setShowDialog(true);
  };

  const handleClose = () => {
    setShowDialog(false);
    setSendResult(null);
  };

  return (
    <>
      {/* Bouton d'envoi WhatsApp */}
      <Button
        onClick={openDialog}
        variant="outline"
        size="sm"
        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
      >
        <MessageCircle className="w-4 h-4 mr-1" />
        WhatsApp
      </Button>

      {/* Dialog d'envoi */}
      <Dialog open={showDialog} onOpenChange={handleClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              Envoyer via WhatsApp Business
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

            {/* Mode d'envoi */}
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div>
                <Label className="text-sm font-medium">Envoi direct via API</Label>
                <p className="text-xs text-slate-500">
                  {useApi ? 'Le message sera envoye directement' : 'Ouvre WhatsApp Web/App'}
                </p>
              </div>
              <Switch
                checked={useApi}
                onCheckedChange={setUseApi}
              />
            </div>

            {/* Info mode test */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-800 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Mode Test
              </p>
              <p className="text-xs text-blue-700 mt-1">
                Le destinataire doit etre ajoute comme testeur dans Meta Business 
                ou avoir initie une conversation dans les 24h.
              </p>
            </div>

            {/* Resultat */}
            {sendResult && (
              <Card className={sendResult.success ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    {sendResult.success ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    )}
                    <p className={`text-sm font-medium ${sendResult.success ? 'text-emerald-800' : 'text-red-800'}`}>
                      {sendResult.message}
                    </p>
                  </div>
                  {sendResult.details && (
                    <p className="text-xs text-red-600 mt-1">
                      {sendResult.details.message || JSON.stringify(sendResult.details)}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>
              Fermer
            </Button>
            <Button
              onClick={handleSend}
              disabled={!phoneNumber || !message || isSending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isSending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Envoi...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer
                  {!useApi && <ExternalLink className="w-3 h-3 ml-1" />}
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
  const [isSending, setIsSending] = useState(false);

  const handleClick = async () => {
    if (!phoneNumber) return;
    
    setIsSending(true);
    
    try {
      // Essayer l'API d'abord
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phoneNumber,
          type: 'text',
          message: message || 'Bonjour !',
        }),
      });

      if (!response.ok) {
        // Fallback vers wa.me
        let cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');
        if (!cleaned.startsWith('+') && !cleaned.startsWith('00')) {
          if (cleaned.startsWith('0')) {
            cleaned = '229' + cleaned.substring(1);
          } else {
            cleaned = '229' + cleaned;
          }
        }
        cleaned = cleaned.replace(/^(\+|00)/, '');
        
        const encodedMessage = message ? encodeURIComponent(message) : '';
        const url = `https://wa.me/${cleaned}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
        window.open(url, '_blank');
      }
    } catch (error) {
      // Fallback vers wa.me en cas d'erreur
      let cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');
      if (!cleaned.startsWith('229')) {
        cleaned = '229' + cleaned.replace(/^0/, '');
      }
      window.open(`https://wa.me/${cleaned}`, '_blank');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Button
      onClick={handleClick}
      variant="outline"
      size={size}
      className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
      disabled={!phoneNumber || isSending}
    >
      {isSending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          <MessageCircle className="w-4 h-4" />
          {buttonText && <span className="ml-1">{buttonText}</span>}
        </>
      )}
    </Button>
  );
}
