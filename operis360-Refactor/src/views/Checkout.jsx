'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Shield, CheckCircle2, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const PLAN_PRICE = 24000; // Prix unique de 24000 FCFA pour 12 mois

export default function Checkout() {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const { data: session } = useSession();
  const user = session?.user;

  const handlePayment = async () => {
    setProcessing(true);

    try {
      console.log('🚀 Enregistrement de la transaction en base de données...');
      
      // Créer une transaction en DB pour le suivi
      const response = await fetch('/api/payment/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan: 'fixed' }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du paiement');
      }

      console.log('✅ Transaction enregistrée:', data.transactionId);

      // Vérifier que FedaPay Checkout.js est chargé
      if (typeof window.FedaPay === 'undefined') {
        throw new Error('FedaPay Checkout.js n\'est pas chargé. Veuillez rafraîchir la page.');
      }

      console.log('🚀 Ouverture de FedaPay Checkout...');

      // Utiliser la méthode Checkout.js officielle (voir doc: https://docs.fedapay.com/introduction/fr/checkoutjs-fr)
      const widget = window.FedaPay.init({
        public_key: data.publicKey,
        transaction: {
          amount: data.amount,
          description: 'Abonnement Operis360 - 12 mois',
        },
        customer: {
          email: user?.email,
          firstname: user?.name?.split(' ')[0] || 'Utilisateur',
          lastname: user?.name?.split(' ').slice(1).join(' ') || '',
        },
        onComplete: async function(resp) {
          console.log('✅ Callback FedaPay reçu:', resp);
          console.log('  - Raison:', resp.reason);
          console.log('  - Transaction FedaPay:', resp.transaction);
          
          // resp.reason peut être:
          // - FedaPay.CHECKOUT_COMPLETED (paiement réussi)
          // - FedaPay.DIALOG_DISMISSED (modal fermée par l'utilisateur)
          
          if (resp.reason === window.FedaPay.CHECKOUT_COMPLETED && resp.transaction) {
            // Sauvegarder les infos FedaPay dans notre transaction
            try {
              console.log('💾 Sauvegarde des infos FedaPay...');
              await fetch(`/api/payment/update-transaction`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  transactionId: data.transactionId,
                  fedapayTransactionId: resp.transaction.id,
                  fedapayReference: resp.transaction.reference,
                  status: resp.transaction.status,
                }),
              });
              console.log('✅ Infos FedaPay sauvegardées');
            } catch (error) {
              console.error('❌ Erreur sauvegarde:', error);
            }

            toast.success('Paiement réussi ! Redirection...');
            setTimeout(() => {
              router.push(`/payment-success?transaction_id=${data.transactionId}`);
            }, 1500);
          } else {
            toast.info('Paiement annulé');
            setProcessing(false);
          }
        }
      });

      // Ouvrir la modal de paiement
      widget.open();
      
      console.log('✅ Modal FedaPay ouverte avec succès !');

    } catch (error) {
      console.error("❌ Erreur paiement:", error);
      toast.error(error.message || "Erreur lors de l'initialisation du paiement. Veuillez réessayer.");
      setProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const isActive = user?.subscriptionStatus === 'active';

  // Rediriger si déjà actif
  if (isActive) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Compte déjà activé</h2>
            <p className="text-slate-600 mb-6">
              Votre abonnement est déjà actif. Vous avez accès à toutes les fonctionnalités.
            </p>
            <Link href="/tableau-bord-general">
              <Button className="w-full">
                Aller au tableau de bord
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <Link href="/pricing">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
        </Link>


        <div className="grid lg:grid-cols-2 gap-8">
          {/* Récapitulatif de la commande */}
          <div className="space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <CreditCard className="w-6 h-6" />
                    Abonnement Operis360
                  </CardTitle>
                  <Badge className="bg-white/20 text-white">Annuel</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-slate-600">Prix annuel</span>
                  <span className="text-3xl font-bold text-slate-900">
                    {PLAN_PRICE.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                <Separator />

                <div>
                  <p className="font-medium text-slate-900 mb-3">Fonctionnalités incluses :</p>
                  <div className="space-y-2">
                    {[
                      "Accès illimité à toutes les fonctionnalités",
                      "Factures et devis illimités",
                      "Gestion complète des stocks",
                      "Module de production",
                      "Analyses et rapports avancés",
                      "Multi-utilisateurs",
                      "Support prioritaire",
                      "Mises à jour automatiques"
                    ].map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        <span className="text-sm">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-900 font-medium mb-1">
                    💰 Soit 2 000 FCFA par mois
                  </p>
                  <p className="text-xs text-blue-700">
                    Un abonnement annuel pour un accès complet pendant 12 mois
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Sécurité */}
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 text-slate-600">
                  <Shield className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-slate-900">Paiement sécurisé</p>
                    <p className="text-sm">Propulsé par FedaPay - Vos données sont protégées</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Informations de facturation */}
          <div className="space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-slate-600">Nom</p>
                  <p className="font-medium text-slate-900">{user?.name || 'Non renseigné'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Email</p>
                  <p className="font-medium text-slate-900">{user?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Statut actuel</p>
                  <Badge variant="outline" className="text-amber-700 border-amber-300">
                    {user?.subscriptionStatus || 'pending'}
                  </Badge>
                </div>

                <Separator />

                <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Abonnement (12 mois)</span>
                    <span className="font-medium">{PLAN_PRICE.toLocaleString('fr-FR')} FCFA</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{PLAN_PRICE.toLocaleString('fr-FR')} FCFA</span>
                  </div>
                </div>

                {/* Bouton de paiement */}
                <Button
                  onClick={handlePayment}
                  disabled={processing}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 py-6 text-lg font-semibold shadow-lg"
                >
                  {processing ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Redirection vers FedaPay...
                    </div>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Procéder au paiement
                    </>
                  )}
                </Button>

                <div className="space-y-2">
                  <p className="text-xs text-center text-slate-500">
                    🔒 Paiement sécurisé par FedaPay
                  </p>
                  <p className="text-xs text-center text-slate-500">
                    Moyens de paiement acceptés :
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-600">
                    <span className="bg-slate-100 px-2 py-1 rounded">📱 MTN Mobile Money</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">📱 Moov Money</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">📱 TMoney</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">💳 Cartes bancaires</span>
                  </div>
                </div>

                <p className="text-xs text-center text-slate-500">
                  En continuant, vous acceptez nos{' '}
                  <Link href="/cgu" className="text-blue-600 hover:underline">
                    conditions générales d'utilisation
                  </Link>
                  . Votre compte sera automatiquement activé après validation du paiement.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}