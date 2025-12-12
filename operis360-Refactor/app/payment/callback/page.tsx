'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [transaction, setTransaction] = useState<any>(null);

  const transactionId = searchParams.get('transaction_id');

  useEffect(() => {
    if (!transactionId) {
      setStatus('error');
      return;
    }

    // Attendre un peu pour laisser le webhook se traiter
    const timer = setTimeout(() => {
      checkTransactionStatus();
    }, 2000);

    return () => clearTimeout(timer);
  }, [transactionId]);

  const checkTransactionStatus = async () => {
    try {
      const response = await fetch(`/api/payment/transaction/${transactionId}`);

      if (!response.ok) {
        setStatus('error');
        return;
      }

      const data = await response.json();
      setTransaction(data);

      if (data.status === 'completed') {
        setStatus('success');
      } else if (data.status === 'failed' || data.status === 'expired') {
        setStatus('error');
      } else {
        // Réessayer dans 3 secondes si toujours en attente
        setTimeout(checkTransactionStatus, 3000);
      }
    } catch (error) {
      console.error('Erreur vérification transaction:', error);
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center flex items-center justify-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              Vérification du paiement...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-slate-600">
              Veuillez patienter pendant que nous vérifions votre paiement.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <Card className="w-full max-w-md border-2 border-green-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-center gap-3">
              <CheckCircle2 className="h-12 w-12" />
              <CardTitle className="text-2xl">Paiement réussi !</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="text-center space-y-2">
              <p className="text-lg text-slate-700">
                Votre abonnement a été activé avec succès !
              </p>
              <p className="text-sm text-slate-600">
                Vous avez maintenant accès à toutes les fonctionnalités d'Operis360.
              </p>
            </div>

            {transaction && (
              <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Plan :</span>
                  <span className="font-semibold">
                    {transaction.subscriptionPlan === 'monthly' ? 'Mensuel' : 'Annuel'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Montant :</span>
                  <span className="font-semibold">{transaction.amount.toLocaleString()} FCFA</span>
                </div>
                {transaction.subscriptionEnd && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Valable jusqu'au :</span>
                    <span className="font-semibold">
                      {new Date(transaction.subscriptionEnd).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={() => router.push('/dashboard')}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              Accéder au tableau de bord
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-md border-2 border-red-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-red-500 to-red-600 text-white">
          <div className="flex items-center justify-center gap-3">
            <XCircle className="h-12 w-12" />
            <CardTitle className="text-2xl">Paiement échoué</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="text-center space-y-2">
            <p className="text-lg text-slate-700">
              Votre paiement n'a pas pu être traité.
            </p>
            {transaction?.failureReason && (
              <p className="text-sm text-red-600">
                Raison : {transaction.failureReason}
              </p>
            )}
            <p className="text-sm text-slate-600">
              Vous pouvez réessayer ou contacter le support si le problème persiste.
            </p>
          </div>

          <div className="space-y-2">
            <Button
              onClick={() => router.push('/pricing')}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Réessayer
            </Button>
            <Button
              onClick={() => router.push('/dashboard')}
              variant="outline"
              className="w-full"
            >
              Retour au tableau de bord
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center flex items-center justify-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            Chargement...
          </CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}

export default function PaymentCallback() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentCallbackContent />
    </Suspense>
  );
}