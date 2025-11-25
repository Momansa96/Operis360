'use client';

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowRight, AlertCircle, Sparkles } from "lucide-react";

export default function PaymentSuccess() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, update } = useSession();
  const [checking, setChecking] = useState(true);

  const transactionId = searchParams.get('transaction_id') || searchParams.get('id');
  const isDev = searchParams.get('dev') === 'true';

  useEffect(() => {
    // Rafraîchir la session pour récupérer le nouveau statut
    const refreshSession = async () => {
      await update();
      setChecking(false);
    };

    // Simuler un délai pour l'animation
    setTimeout(refreshSession, 2000);
  }, [update]);

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
              <Sparkles className="w-6 h-6 text-purple-500 absolute top-0 right-1/3 animate-ping" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Activation de votre compte...
            </h2>
            <p className="text-slate-600">
              Veuillez patienter pendant que nous activons votre abonnement.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const user = session?.user;
  const isActive = user?.subscriptionStatus === 'active';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full border-none shadow-2xl">
        <CardContent className="p-12 text-center">
          <div className="relative mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-2xl">
              <CheckCircle2 className="w-14 h-14 text-white" />
            </div>
            <Sparkles className="w-8 h-8 text-yellow-400 absolute top-0 right-1/3 animate-bounce" />
            <Sparkles className="w-6 h-6 text-purple-400 absolute bottom-0 left-1/3 animate-pulse" />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {isActive ? '🎉 Compte activé !' : '📧 Demande enregistrée'}
          </h1>

          <p className="text-lg text-slate-600 mb-8">
            {isActive ? (
              <>
                Bienvenue sur Operis360 !<br/>
                Votre abonnement de 12 mois est maintenant actif.
              </>
            ) : (
              <>
                Votre demande d'activation a été enregistrée.<br/>
                Notre équipe activera votre compte sous 24h après vérification du paiement.
              </>
            )}
          </p>

          {isDev && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
              <p className="text-xs text-amber-800">
                <strong>Mode développement :</strong> Pour activer le compte en base de données, exécutez la commande SQL fournie.
              </p>
            </div>
          )}

          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 mb-8">
            <div className="text-left space-y-2">
              <p className="text-sm text-slate-600">
                <strong>Montant :</strong> 24 000 FCFA
              </p>
              {transactionId && (
                <p className="text-sm text-slate-600">
                  <strong>Transaction :</strong> {transactionId}
                </p>
              )}
              <p className="text-sm text-slate-600">
                <strong>Durée :</strong> 12 mois d'accès complet
              </p>
              <p className="text-sm text-slate-600">
                <strong>Statut :</strong> <span className={isActive ? 'text-green-600 font-semibold' : 'text-amber-600'}>{isActive ? 'Actif' : 'En attente'}</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {isActive ? (
              <>
                <Button
                  onClick={() => router.push('/tableau-bord-general')}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 py-6 text-lg font-semibold shadow-lg"
                >
                  Accéder à mon dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <Button
                  variant="outline"
                  onClick={() => router.push('/configuration')}
                  className="w-full"
                >
                  Configurer mon compte
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => router.push('/pending-activation')}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 py-6 text-lg font-semibold"
                >
                  Retour à mon espace
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </>
            )}
          </div>

          <p className="text-sm text-slate-500 mt-6">
            {isActive
              ? "Un email de confirmation a été envoyé à votre adresse."
              : "Vous recevrez un email de confirmation une fois votre compte activé."
            }
          </p>
        </CardContent>
      </Card>
    </div>
  );
}