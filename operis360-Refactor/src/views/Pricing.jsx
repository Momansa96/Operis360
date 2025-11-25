'use client';

import React from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Shield, Clock, ArrowLeft } from "lucide-react";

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
  const { data: session } = useSession();
  const user = session?.user;
  const isActive = user?.subscriptionStatus === 'active';

  const handleSelectPlan = () => {
    if (!user) {
      router.push('/login?callbackUrl=/pricing');
      return;
    }

    router.push('/checkout');
  };

  const Icon = PLAN.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Bouton retour si connecté */}
        {user && (
          <div className="mb-6">
            <Link href="/pending-activation">
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </Button>
            </Link>
          </div>
        )}

        {/* En-tête */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-100 text-blue-800 text-sm px-4 py-1">
            Offre unique
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Ta comptabilité à 2 000 FCFA par mois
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
              disabled={isActive}
              size="lg"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-6 text-lg shadow-lg"
            >
              {isActive ? '✓ Déjà activé' : 'Activer maintenant'}
            </Button>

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
