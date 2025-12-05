'use client';

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Shield, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

// Plans disponibles
const PLANS = {
  monthly: {
    id: 'monthly',
    name: 'Mensuel',
    price: 5000,
    duration: '1 mois',
    features: [
      "Accès complet à toutes les fonctionnalités",
      "Gestion des clients illimitée",
      "Devis et factures illimités",
      "Gestion du stock en temps réel",
      "Rapports et statistiques",
      "Support technique prioritaire",
    ]
  },
  annual: {
    id: 'annual',
    name: 'Annuel',
    price: 50000,
    duration: '12 mois',
    savings: '2 mois offerts',
    monthlyEquivalent: 4167,
    features: [
      "Accès complet à toutes les fonctionnalités",
      "Gestion des clients illimitée",
      "Devis et factures illimités",
      "Gestion du stock en temps réel",
      "Rapports et statistiques",
      "Support technique prioritaire",
      "💰 Économisez 17% sur l'année",
      "🎁 2 mois offerts",
    ]
  }
};

export default function Checkout() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [processing, setProcessing] = useState(false);
  const { data: session } = useSession();
  const user = session?.user;
  
  // Récupérer le plan depuis l'URL (par défaut: annual)
  const planParam = searchParams.get('plan');
  const [selectedPlan, setSelectedPlan] = useState(planParam || 'annual');
  
  // Mettre à jour le plan si le paramètre change
  useEffect(() => {
    if (planParam && PLANS[planParam]) {
      setSelectedPlan(planParam);
    }
  }, [planParam]);
  
  const plan = PLANS[selectedPlan] || PLANS.annual;

  const handlePayment = async () => {
    setProcessing(true);

    try {
      // Appeler l'API pour créer une session de checkout FedaPay
      const response = await fetch('/api/payment/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: selectedPlan,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du checkout');
      }

      // Rediriger vers FedaPay
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('URL de checkout non reçue');
      }

    } catch (error) {
      console.error("Erreur paiement:", error);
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

        {/* Sélection du plan */}
        <div className="flex justify-center gap-4 mb-6">
          <Button
            variant={selectedPlan === 'monthly' ? 'default' : 'outline'}
            onClick={() => setSelectedPlan('monthly')}
            className="px-8"
          >
            Mensuel - 5 000 FCFA
          </Button>
          <Button
            variant={selectedPlan === 'annual' ? 'default' : 'outline'}
            onClick={() => setSelectedPlan('annual')}
            className="px-8"
          >
            Annuel - 50 000 FCFA
            <Badge className="ml-2 bg-green-500">-17%</Badge>
          </Button>
        </div>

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
                  <Badge className="bg-white/20 text-white">{plan.name}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-slate-600">Prix {plan.name.toLowerCase()}</span>
                  <span className="text-3xl font-bold text-slate-900">
                    {plan.price.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                <Separator />

                <div>
                  <p className="font-medium text-slate-900 mb-3">Fonctionnalités incluses :</p>
                  <div className="space-y-2">
                    {plan.features.map((feat, idx) => (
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
                    {selectedPlan === 'annual' ? (
                      <>💰 Soit {plan.monthlyEquivalent.toLocaleString('fr-FR')} FCFA par mois</>
                    ) : (
                      <>📅 Engagement de {plan.duration}</>
                    )}
                  </p>
                  <p className="text-xs text-blue-700">
                    {selectedPlan === 'annual' 
                      ? `Un abonnement annuel pour un accès complet pendant 12 mois`
                      : `Renouvelable chaque mois`}
                  </p>
                  {plan.savings && (
                    <p className="text-xs text-green-700 font-semibold mt-1">
                      🎁 {plan.savings}
                    </p>
                  )}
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
                    <span className="text-slate-600">Abonnement ({plan.duration})</span>
                    <span className="font-medium">{plan.price.toLocaleString('fr-FR')} FCFA</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{plan.price.toLocaleString('fr-FR')} FCFA</span>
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
                    Moyens de paiement acceptés via FedaPay :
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