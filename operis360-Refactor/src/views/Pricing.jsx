'use client';

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Shield, Clock, ArrowLeft, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const PLAN = {
  id: "annual",
  nom: "Version Complète",
  prix: 24000,
  prixMensuel: 2000,
  devise: "FCFA",
  duree: "par an",
  description: "Accès illimité à toutes les fonctionnalités",
  icon: Zap,
  color: "from-blue-600 to-blue-500",
  fonctionnalites: [
    "Accès illimité à toutes les fonctionnalités",
    "Factures et devis illimités",
    "Gestion complète des stocks",
    "Module de production",
    "Analyses et rapports avancés",
    "Multi-utilisateurs",
    "Support prioritaire",
    "Mises à jour automatiques"
  ]
};

export default function Pricing() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const user = session?.user;
  const loading = status === "loading";

  // Vérifications de l'état du compte
  const subscriptionStatus = user?.subscriptionStatus;
  const subscriptionExpiry = user?.subscriptionExpiry ? new Date(user.subscriptionExpiry) : null;
  const isActive = subscriptionStatus === 'active';
  const isPending = subscriptionStatus === 'pending';
  const isSuspended = subscriptionStatus === 'suspended';
  const isExpired = subscriptionExpiry && subscriptionExpiry < new Date();
  const canSubscribe = !isActive || isExpired;

  // Redirection automatique si déjà actif et non expiré
  useEffect(() => {
    if (user && isActive && !isExpired && !isRedirecting) {
      setIsRedirecting(true);
      setTimeout(() => {
        router.push('/tableau-bord-general');
      }, 2000);
    }
  }, [user, isActive, isExpired, router, isRedirecting]);

  const handleSelectPlan = () => {
    if (!user) {
      router.push('/login?callbackUrl=/pricing');
      return;
    }

    // Vérifications supplémentaires
    if (isSuspended) {
      return; // Afficher message, ne pas permettre
    }

    router.push('/checkout');
  };

  const Icon = PLAN.icon;

  // État de chargement
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement...</p>
        </div>
      </div>
    );
  }

  // Si déjà actif et non expiré, afficher message de redirection
  if (user && isActive && !isExpired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center px-4">
        <Card className="max-w-md w-full border-2 border-green-500">
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Abonnement déjà actif !
            </h2>
            <p className="text-slate-600 mb-2">
              Votre abonnement est actif jusqu'au{' '}
              {subscriptionExpiry && format(subscriptionExpiry, 'dd MMMM yyyy', { locale: fr })}
            </p>
            <p className="text-sm text-slate-500 mb-6">
              Redirection vers le tableau de bord...
            </p>
            <Button onClick={() => router.push('/tableau-bord-general')} className="w-full">
              Aller au Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Bouton retour si connecté */}
        {user && (
          <div className="mb-6">
            <Link href={isPending ? "/pending-activation" : "/"}>
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </Button>
            </Link>
          </div>
        )}

        {/* Alertes d'état du compte */}
        {user && (
          <>
            {isPending && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-amber-900 mb-1">
                    Compte en attente d'activation
                  </h3>
                  <p className="text-sm text-amber-800">
                    Votre compte sera activé sous 24h après vérification du paiement.
                  </p>
                </div>
              </div>
            )}

            {isSuspended && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">
                    Compte suspendu
                  </h3>
                  <p className="text-sm text-red-800">
                    Votre compte a été suspendu. Veuillez contacter le support pour plus d'informations.
                  </p>
                </div>
              </div>
            )}

            {isExpired && subscriptionExpiry && (
              <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-orange-900 mb-1">
                    Abonnement expiré
                  </h3>
                  <p className="text-sm text-orange-800">
                    Votre abonnement a expiré le {format(subscriptionExpiry, 'dd MMMM yyyy', { locale: fr })}.
                    Renouvelez-le pour continuer à utiliser toutes les fonctionnalités.
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* En-tête */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-100 text-blue-800 text-sm px-4 py-1">
            {isExpired ? 'Renouvellement' : 'Offre unique'}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {isExpired ? 'Renouvelez votre abonnement' : 'Ta comptabilité à 2 000 FCFA par mois'}
          </h1>
          <p className="text-xl text-slate-600">
            24 000 FCFA pour 12 mois d'accès complet
          </p>
        </div>

        {/* Carte du plan */}
        <Card className="relative border-2 border-blue-500 shadow-2xl">
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <Badge className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-2 text-sm font-semibold">
              ⭐ Recommandé
            </Badge>
          </div>

          <CardHeader className="pb-6 pt-10">
            <div className={`w-20 h-20 bg-gradient-to-br ${PLAN.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg mx-auto`}>
              <Icon className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2 text-center">{PLAN.nom}</h2>
            <p className="text-slate-600 text-center text-lg">{PLAN.description}</p>

            <div className="mt-6 text-center">
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-6xl font-bold text-slate-900">
                  {PLAN.prix.toLocaleString('fr-FR')}
                </span>
                <div className="flex flex-col items-start">
                  <span className="text-slate-600 font-medium">{PLAN.devise}</span>
                  <span className="text-sm text-slate-500">{PLAN.duree}</span>
                </div>
              </div>
              <p className="text-xl text-emerald-600 font-bold mt-3">
                Soit {PLAN.prixMensuel.toLocaleString('fr-FR')} FCFA/mois
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 px-8 pb-8">
            <Button
              onClick={handleSelectPlan}
              disabled={!canSubscribe || isSuspended || isPending}
              size="lg"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-6 text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending && '⏳ En attente d\'activation'}
              {isSuspended && '🚫 Compte suspendu'}
              {isActive && !isExpired && '✓ Déjà activé'}
              {isExpired && 'Renouveler maintenant'}
              {!user && 'Activer maintenant'}
              {user && !isPending && !isSuspended && !isActive && !isExpired && 'Activer maintenant'}
            </Button>

            {isSuspended && (
              <p className="text-center text-sm text-red-600">
                Contactez le support pour réactiver votre compte
              </p>
            )}

            {isPending && (
              <p className="text-center text-sm text-amber-600">
                Votre paiement est en cours de vérification
              </p>
            )}

            <div className="space-y-4 pt-6">
              <p className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                Fonctionnalités incluses
              </p>
              {PLAN.fonctionnalites.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-700">{feat}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Garanties */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="text-center p-6 bg-white rounded-xl shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Paiement sécurisé</h3>
            <p className="text-sm text-slate-600">
              Transactions protégées et données cryptées
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-xl shadow-md">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Activation immédiate</h3>
            <p className="text-sm text-slate-600">
              Accès instantané après validation du paiement
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-xl shadow-md">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Support réactif</h3>
            <p className="text-sm text-slate-600">
              Équipe disponible pour vous accompagner
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
