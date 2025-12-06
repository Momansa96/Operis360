import Checkout from '@/views/Checkout';

export default function CheckoutPage() {
  return <Checkout />;
}

/* ANCIEN CODE - MAINTENANT DANS src/views/Checkout.jsx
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

function CheckoutOld() {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const { data: session } = useSession();
  const user = session?.user;

  const handlePayment = async () => {
    setProcessing(true);

    try {
      // TODO: Intégrer le module de paiement (FedaPay, Stripe, etc.)
      // Pour le moment, afficher un message
      toast.info("Module de paiement en cours d'intégration. Votre compte sera activé manuellement.");

      // Simuler un délai
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Rediriger vers la page de confirmation
      router.push('/payment-success');

    } catch (error) {
      console.error("Erreur paiement:", error);
      toast.error("Erreur lors de l'initialisation du paiement. Veuillez réessayer.");
    } finally {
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

        {/* Alerte module de paiement */}
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-amber-900 mb-1">Module de paiement en cours d'intégration</p>
              <p className="text-sm text-amber-700">
                Le système de paiement automatique sera bientôt disponible. Pour activer votre compte immédiatement,
                veuillez contacter notre support après avoir effectué le paiement.
              </p>
            </div>
          </CardContent>
        </Card>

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
                      Traitement en cours...
                    </div>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Procéder au paiement
                    </>
                  )}
                </Button>

                {/* Bouton temporaire pour test - À SUPPRIMER en production */}
                <div className="border-t pt-4">
                  <p className="text-xs text-center text-slate-500 mb-2">Mode développement uniquement</p>
                  <Button
                    onClick={() => router.push('/payment-success?dev=true')}
                    variant="outline"
                    className="w-full text-xs"
                  >
                    Simuler paiement réussi (DEV)
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-center text-slate-500">
                    Moyens de paiement acceptés :
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-600">
                    <span className="bg-slate-100 px-2 py-1 rounded">📱 MTN Mobile Money</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">📱 Moov Money</span>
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
*/