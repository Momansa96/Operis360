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
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState(null);
  const hasPolled = React.useRef(false);
  const isMountedRef = React.useRef(true);
  const intervalRef = React.useRef(null);
  const lastTransactionId = React.useRef(null);

  const transactionId = searchParams.get('transaction_id') || searchParams.get('id');
  
  // Réinitialiser hasPolled si le transactionId change
  if (transactionId !== lastTransactionId.current) {
    console.log('🔄 [PaymentSuccess] Nouvelle transaction détectée, reset hasPolled');
    hasPolled.current = false;
    lastTransactionId.current = transactionId;
  }

  useEffect(() => {
    console.log('🎬 [PaymentSuccess] useEffect démarré');
    console.log('📝 [PaymentSuccess] Transaction ID:', transactionId);
    console.log('🔒 [PaymentSuccess] hasPolled.current:', hasPolled.current);
    
    // Réinitialiser hasPolled si le transactionId change (nouveau paiement)
    if (hasPolled.current) {
      console.log('⚠️ [PaymentSuccess] Polling déjà effectué, skip');
      return;
    }
    
    console.log('✅ [PaymentSuccess] Premier polling pour cette transaction');
    hasPolled.current = true;
    
    if (!transactionId) {
      console.log('❌ [PaymentSuccess] Pas de transaction ID');
      setError('ID de transaction manquant');
      setChecking(false);
      return;
    }

    isMountedRef.current = true;
    let currentPollingCount = 0;

    // Fonction pour vérifier le statut de la transaction
    const checkTransactionStatus = async () => {
      if (!isMountedRef.current) {
        console.log('⚠️ [PaymentSuccess] Composant non monté, skip');
        return;
      }

      try {
        console.log('🔍 [PaymentSuccess] Vérification du statut...');
        const response = await fetch(`/api/payment/transaction/${transactionId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erreur lors de la récupération de la transaction');
        }

        if (!isMountedRef.current) {
          console.log('⚠️ [PaymentSuccess] Composant démonté pendant la requête, skip');
          return;
        }

        console.log('📊 [PaymentSuccess] Statut de la transaction:', data.status);
        setTransaction(data);

        // Si la transaction est complétée, arrêter le polling immédiatement
        if (data.status === 'completed') {
          console.log('✅ [PaymentSuccess] Transaction complétée détectée !');
          console.log('🛑 [PaymentSuccess] Arrêt du polling...');
          setChecking(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
          
          console.log('🔄 [PaymentSuccess] Rafraîchissement de la session...');
          // Rafraîchir la session en arrière-plan (ne pas bloquer)
          update().catch(err => console.error('❌ Erreur refresh session:', err));
          
          console.log('⏱️ [PaymentSuccess] Redirection programmée dans 3 secondes...');
          // Redirection automatique vers le dashboard après 3 secondes
          setTimeout(() => {
            console.log('🚀 [PaymentSuccess] REDIRECTION MAINTENANT vers /tableau-bord-general');
            router.push('/tableau-bord-general');
          }, 3000);
          
          return;
        } 
        
        // Si la transaction a échoué, arrêter le polling
        if (data.status === 'failed') {
          setChecking(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
          return;
        }

        // Si on a atteint le nombre max de tentatives, arrêter
        currentPollingCount++;
        if (currentPollingCount >= 20) {
          setChecking(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
        }
      } catch (error) {
        console.error('❌ [PaymentSuccess] Erreur vérification transaction:', error);
        console.error('❌ [PaymentSuccess] Détails:', error.message);
        if (isMountedRef.current) {
          // Si erreur 403, c'est un problème d'authentification
          if (error.message === 'Accès refusé') {
            setError('Session expirée. Veuillez vous reconnecter.');
          } else {
            setError(error.message);
          }
          setChecking(false);
        }
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };

    // Vérifier immédiatement
    console.log('🚀 [PaymentSuccess] Démarrage de la vérification immédiate');
    checkTransactionStatus();

    // Puis vérifier toutes les 5 secondes pendant 100 secondes max
    console.log('⏰ [PaymentSuccess] Configuration de l\'intervalle de polling (5s)');
    intervalRef.current = setInterval(() => {
      if (currentPollingCount < 20) {
        console.log(`🔄 [PaymentSuccess] Polling ${currentPollingCount + 1}/20`);
        checkTransactionStatus();
      } else {
        console.log('⏰ [PaymentSuccess] Délai max atteint (100s)');
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    }, 5000);

    // Cleanup à la destruction du composant
    return () => {
      console.log('🧹 [PaymentSuccess] Cleanup du composant');
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [transactionId]); // Enlever 'update' des dépendances

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Erreur
            </h2>
            <p className="text-slate-600 mb-6">
              {error}
            </p>
            <Button onClick={() => router.push('/checkout')} className="w-full">
              Retour au paiement
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (checking || !transaction) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
              <Sparkles className="w-6 h-6 text-purple-500 absolute top-0 right-1/3 animate-ping" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Vérification du paiement...
            </h2>
            <p className="text-slate-600 mb-2">
              Veuillez patienter pendant que nous confirmons votre paiement.
            </p>
            <p className="text-sm text-slate-500">
              Cela peut prendre quelques secondes...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const user = session?.user;
  // Se baser uniquement sur le statut de la transaction (pas la session qui peut être en retard)
  const isActive = transaction.status === 'completed';
  const isPending = transaction.status === 'pending';
  const isFailed = transaction.status === 'failed';

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      isActive ? 'bg-gradient-to-br from-green-50 via-blue-50 to-purple-50' : 
      isFailed ? 'bg-gradient-to-br from-red-50 via-orange-50 to-slate-100' :
      'bg-gradient-to-br from-amber-50 via-yellow-50 to-slate-100'
    }`}>
      <Card className="max-w-2xl w-full border-none shadow-2xl">
        <CardContent className="p-12 text-center">
          <div className="relative mb-6">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-2xl ${
              isActive ? 'bg-gradient-to-br from-green-500 to-emerald-400' :
              isFailed ? 'bg-gradient-to-br from-red-500 to-rose-400' :
              'bg-gradient-to-br from-amber-500 to-yellow-400'
            }`}>
              {isActive && <CheckCircle2 className="w-14 h-14 text-white" />}
              {isFailed && <AlertCircle className="w-14 h-14 text-white" />}
              {isPending && <Loader2 className="w-14 h-14 text-white animate-spin" />}
            </div>
            {isActive && (
              <>
                <Sparkles className="w-8 h-8 text-yellow-400 absolute top-0 right-1/3 animate-bounce" />
                <Sparkles className="w-6 h-6 text-purple-400 absolute bottom-0 left-1/3 animate-pulse" />
              </>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {isActive && '🎉 Compte activé !'}
            {isPending && '⏳ Paiement en cours'}
            {isFailed && '❌ Paiement échoué'}
          </h1>

          <p className="text-lg text-slate-600 mb-8">
            {isActive && (
              <>
                Bienvenue sur Operis360 !<br/>
                Votre abonnement de 12 mois est maintenant actif.
              </>
            )}
            {isPending && (
              <>
                Votre paiement est en cours de traitement.<br/>
                Vous recevrez une confirmation par email une fois le paiement validé.
              </>
            )}
            {isFailed && (
              <>
                Votre paiement n'a pas pu être traité.<br/>
                {transaction.failureReason && `Raison : ${transaction.failureReason}`}
              </>
            )}
          </p>

          <div className={`rounded-2xl p-6 mb-8 ${
            isActive ? 'bg-gradient-to-r from-blue-50 to-green-50' :
            isFailed ? 'bg-gradient-to-r from-red-50 to-orange-50' :
            'bg-gradient-to-r from-amber-50 to-yellow-50'
          }`}>
            <div className="text-left space-y-2">
              <p className="text-sm text-slate-600">
                <strong>Montant :</strong> {transaction.amount} {transaction.currency}
              </p>
              {transactionId && (
                <p className="text-sm text-slate-600">
                  <strong>Transaction :</strong> {transactionId}
                </p>
              )}
              <p className="text-sm text-slate-600">
                <strong>Plan :</strong> {transaction.subscriptionPlan === 'fixed' ? 'Abonnement 12 mois' : transaction.subscriptionPlan}
              </p>
              <p className="text-sm text-slate-600">
                <strong>Statut :</strong> <span className={
                  isActive ? 'text-green-600 font-semibold' : 
                  isFailed ? 'text-red-600 font-semibold' :
                  'text-amber-600 font-semibold'
                }>{
                  isActive ? 'Actif' : 
                  isFailed ? 'Échoué' :
                  'En attente'
                }</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {isActive && (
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
            )}
            {isPending && (
              <>
                <Button
                  onClick={() => router.push('/pending-activation')}
                  className="w-full bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-700 hover:to-yellow-600 py-6 text-lg font-semibold"
                >
                  Retour à mon espace
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </>
            )}
            {isFailed && (
              <>
                <Button
                  onClick={() => router.push('/checkout')}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 py-6 text-lg font-semibold"
                >
                  Réessayer le paiement
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push('/pending-activation')}
                  className="w-full"
                >
                  Retour à mon espace
                </Button>
              </>
            )}
          </div>

          <p className="text-sm text-slate-500 mt-6">
            {isActive && "Un email de confirmation a été envoyé à votre adresse."}
            {isPending && "Vous recevrez un email de confirmation une fois votre paiement validé."}
            {isFailed && "Si vous rencontrez des difficultés, contactez notre support."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}