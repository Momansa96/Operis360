'use client';

import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowRight, AlertCircle } from "lucide-react";

export default function PaymentSuccess() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [error, setError] = useState(null);

  const urlParams = new URLSearchParams(window.location.search);
  const transactionId = urlParams.get('transaction_id') || urlParams.get('id');

  useEffect(() => {
    if (transactionId) {
      checkPaymentStatus();
    } else {
      setChecking(false);
      setError("ID de transaction manquant");
    }
  }, [transactionId]);

  const checkPaymentStatus = async () => {
    try {
      const response = await base44.functions.invoke('fedapayPayment', {
        action: 'checkTransaction',
        transaction_id: transactionId
      });

      if (response.data.success) {
        setPaymentStatus(response.data);
        if (!response.data.isPaid) {
          // Si le paiement n'est pas encore validé, réessayer après quelques secondes
          setTimeout(checkPaymentStatus, 3000);
        }
      } else {
        setError("Erreur lors de la vérification du paiement");
      }
    } catch (err) {
      console.error("Erreur:", err);
      setError("Impossible de vérifier le statut du paiement");
    } finally {
      setChecking(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Vérification du paiement...
            </h2>
            <p className="text-slate-600">
              Veuillez patienter pendant que nous confirmons votre paiement.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Erreur
            </h2>
            <p className="text-slate-600 mb-6">
              {error}
            </p>
            <Button
              onClick={() => router.push(createPageUrl("Checkout"))}
              variant="outline"
            >
              Réessayer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!paymentStatus?.isPaid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <Loader2 className="w-16 h-16 text-amber-600 animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Paiement en cours...
            </h2>
            <p className="text-slate-600">
              Votre paiement est en cours de traitement. Statut : {paymentStatus?.status}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full border-none shadow-2xl">
        <CardContent className="p-12 text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl animate-bounce">
            <CheckCircle2 className="w-14 h-14 text-white" />
          </div>

          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            🎉 Paiement réussi !
          </h1>

          <p className="text-lg text-slate-600 mb-8">
            Bienvenue sur Operis360 !<br/>
            Votre abonnement de 12 mois est maintenant actif.
          </p>

          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 mb-8">
            <div className="text-left space-y-2">
              <p className="text-sm text-slate-600">
                <strong>Montant payé :</strong> {paymentStatus?.amount?.toLocaleString('fr-FR')} FCFA
              </p>
              <p className="text-sm text-slate-600">
                <strong>Transaction :</strong> {transactionId}
              </p>
              <p className="text-sm text-slate-600">
                <strong>Durée :</strong> 12 mois d'accès complet
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => router.push(createPageUrl("TableauBordGeneral"))}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 py-6 text-lg"
            >
              Accéder à mon dashboard
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push(createPageUrl("Configuration"))}
              className="w-full"
            >
              Configurer mon compte
            </Button>
          </div>

          <p className="text-sm text-slate-500 mt-6">
            Un email de confirmation a été envoyé à votre adresse.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}