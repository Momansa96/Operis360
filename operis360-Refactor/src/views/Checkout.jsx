'use client';

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Shield, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

const PLAN_PRICE = 24000; // Prix unique de 24000 FCFA pour 12 mois

export default function Checkout() {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me(),
  });

  const handlePayment = async () => {
    setProcessing(true);
    
    try {
      // Créer la transaction FedaPay
      const response = await base44.functions.invoke('fedapayPayment', {
        action: 'createTransaction',
        amount: PLAN_PRICE,
        description: 'Abonnement Operis360 - 12 mois',
        planId: 'annual'
      });

      if (response.data.success) {
        // Rediriger vers la page de paiement FedaPay
        window.location.href = response.data.payment_url;
      } else {
        throw new Error('Erreur lors de la création de la transaction');
      }
      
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => router.push(createPageUrl("HomePage"))}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Récapitulatif de la commande */}
          <div className="space-y-6">
            <Card className="border-none shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <CreditCard className="w-6 h-6" />
                  Abonnement Operis360
                </CardTitle>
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
                  <p className="text-sm text-slate-600">Utilisateur</p>
                  <p className="font-medium text-slate-900">{user.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Email</p>
                  <p className="font-medium text-slate-900">{user.email}</p>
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
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 py-6 text-lg"
                >
                  {processing ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Initialisation du paiement...
                    </div>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Payer avec FedaPay
                    </>
                  )}
                </Button>

                <div className="space-y-2">
                  <p className="text-xs text-center text-slate-500">
                    Moyens de paiement acceptés :
                  </p>
                  <div className="flex justify-center gap-3 text-xs text-slate-600">
                    <span>🏦 Carte bancaire</span>
                    <span>📱 Mobile Money</span>
                    <span>💳 Visa/Mastercard</span>
                  </div>
                </div>

                <p className="text-xs text-center text-slate-500">
                  En continuant, vous acceptez nos conditions d'utilisation. Votre compte sera automatiquement activé après validation du paiement.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}