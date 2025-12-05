'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Loader2, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

type Plan = 'monthly' | 'annual';

export default function CheckoutPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<Plan>('annual');
  const [isLoading, setIsLoading] = useState(false);

  const plans = [
    {
      id: 'monthly' as Plan,
      name: 'Mensuel',
      price: 5000,
      description: 'Paiement mensuel',
      features: [
        'Accès complet à toutes les fonctionnalités',
        'Gestion des clients illimitée',
        'Devis et factures illimités',
        'Gestion du stock en temps réel',
        'Rapports et statistiques',
        'Support technique prioritaire',
      ],
    },
    {
      id: 'annual' as Plan,
      name: 'Annuel',
      price: 50000,
      description: 'Paiement annuel (Économisez 17%)',
      popular: true,
      features: [
        'Accès complet à toutes les fonctionnalités',
        'Gestion des clients illimitée',
        'Devis et factures illimités',
        'Gestion du stock en temps réel',
        'Rapports et statistiques',
        'Support technique prioritaire',
        '💰 Économisez 10 000 FCFA',
        '🎁 2 mois offerts',
      ],
    },
  ];

  const handleProceedToPayment = async () => {
    setIsLoading(true);

    try {
      // Appeler l'API pour créer une session de checkout
      const response = await fetch('/api/payment/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan: selectedPlan }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du paiement');
      }

      // Rediriger vers FedaPay
      window.location.href = data.checkoutUrl;
    } catch (error: any) {
      console.error('Erreur:', error);
      toast.error(error.message || 'Une erreur est survenue');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Choisissez votre abonnement
          </h1>
          <p className="text-lg text-slate-600">
            Sélectionnez le plan qui vous convient et commencez à utiliser Operis360
          </p>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative cursor-pointer transition-all duration-300 ${
                selectedPlan === plan.id
                  ? 'border-4 border-blue-600 shadow-2xl scale-105'
                  : 'border-2 border-slate-200 hover:border-blue-300 hover:shadow-lg'
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                    ⭐ Recommandé
                  </span>
                </div>
              )}

              <CardHeader className={`${plan.popular ? 'pt-8' : 'pt-6'}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                    <CardDescription className="text-base">{plan.description}</CardDescription>
                  </div>
                  {selectedPlan === plan.id && (
                    <div className="bg-blue-600 text-white rounded-full p-2">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Prix */}
                <div className="border-t border-b border-slate-200 py-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold text-slate-900">
                      {plan.price.toLocaleString()}
                    </span>
                    <span className="text-2xl text-slate-600">FCFA</span>
                  </div>
                  <p className="text-slate-600 mt-2">
                    {plan.id === 'monthly' ? 'par mois' : 'par an'}
                  </p>
                  {plan.id === 'annual' && (
                    <p className="text-sm text-green-600 font-semibold mt-1">
                      Soit 4 167 FCFA/mois
                    </p>
                  )}
                </div>

                {/* Fonctionnalités */}
                <div className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bouton de paiement */}
        <div className="max-w-md mx-auto">
          <Card className="border-2 border-blue-600 shadow-xl">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-700 font-medium">Plan sélectionné :</span>
                    <span className="text-blue-900 font-bold">
                      {plans.find((p) => p.id === selectedPlan)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 font-medium">Montant à payer :</span>
                    <span className="text-2xl text-blue-900 font-bold">
                      {plans.find((p) => p.id === selectedPlan)?.price.toLocaleString()} FCFA
                    </span>
                  </div>
                </div>

                <Button
                  onClick={handleProceedToPayment}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-lg py-6 shadow-lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Redirection vers FedaPay...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-5 w-5" />
                      Procéder au paiement
                    </>
                  )}
                </Button>

                <div className="text-center space-y-2">
                  <p className="text-sm text-slate-600">
                    🔒 Paiement sécurisé par FedaPay
                  </p>
                  <p className="text-xs text-slate-500">
                    Mobile Money (MTN, Moov, TMoney) et Cartes bancaires acceptées
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
