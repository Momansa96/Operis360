'use client';

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Mail, RefreshCw, LogOut, Building2, CreditCard, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function PendingActivation() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const { data: session, update } = useSession();

  const user = session?.user;
  const subscriptionStatus = user?.subscriptionStatus;

  useEffect(() => {
    // Vérifier périodiquement si le compte a été activé
    const interval = setInterval(async () => {
      const updatedSession = await update();
      if (updatedSession?.user?.subscriptionStatus === 'active') {
        router.push('/tableau-bord-general');
      }
    }, 30000); // Vérifier toutes les 30 secondes

    return () => clearInterval(interval);
  }, [update, router]);

  const handleRefresh = async () => {
    setRefreshing(true);
    const updatedSession = await update();
    if (updatedSession?.user?.subscriptionStatus === 'active') {
      router.push('/tableau-bord-general');
    }
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-6">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Operis360</h1>
          </div>
        </div>

        <Card className="border-none shadow-xl">
          <CardHeader className="text-center border-b bg-gradient-to-r from-amber-50 to-orange-50">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-amber-600" />
            </div>
            <CardTitle className="text-2xl text-slate-900">
              Compte en attente d'activation
            </CardTitle>
            <p className="text-sm text-slate-600 mt-2">
              Statut actuel: <span className="font-semibold text-amber-600">{subscriptionStatus}</span>
            </p>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Bienvenue sur Operis360 !
              </h3>
              <p className="text-blue-800 text-sm">
                Votre compte a été créé avec succès. Pour accéder à toutes les fonctionnalités de la plateforme,
                veuillez activer votre abonnement en choisissant un plan qui vous convient.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold">1</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">Choisissez votre plan</p>
                  <p className="text-sm text-slate-600 mb-2">Sélectionnez l'abonnement qui correspond à vos besoins</p>
                  <Link href="/pricing">
                    <Button variant="outline" size="sm" className="w-full sm:w-auto">
                      Voir les plans
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold">2</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">Finalisez le paiement</p>
                  <p className="text-sm text-slate-600 mb-2">
                    Procédez au paiement de manière sécurisée
                  </p>
                  <Link href="/checkout">
                    <Button size="sm" className="w-full sm:w-auto bg-green-600 hover:bg-green-700">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Aller au paiement
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Activation immédiate</p>
                  <p className="text-sm text-slate-600">
                    Accédez instantanément à toutes les fonctionnalités après validation du paiement
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6 space-y-3">
              <p className="text-sm text-slate-600 mb-3 font-semibold">
                Informations du compte
              </p>
              <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span className="font-medium">Email:</span>
                  <span>{user?.email}</span>
                </div>
                {user?.name && (
                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <Building2 className="w-4 h-4 text-slate-500" />
                    <span className="font-medium">Nom:</span>
                    <span>{user?.name}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <Button
                onClick={handleRefresh}
                variant="outline"
                className="w-full border-blue-200 hover:bg-blue-50"
                disabled={refreshing}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Vérification en cours...' : 'Vérifier le statut du compte'}
              </Button>

              <Button
                onClick={handleLogout}
                variant="ghost"
                className="w-full text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Se déconnecter
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-slate-600">
          <p>Vous avez déjà payé ? Cliquez sur "Vérifier le statut du compte" ci-dessus</p>
        </div>
      </div>
    </div>
  );
}