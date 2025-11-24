'use client';


import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Zap, Rocket, Building2, TrendingUp } from "lucide-react";

const PLANS = [
  {
    id: "gratuit",
    nom: "Gratuit",
    prix: 0,
    devise: "FCFA",
    periode: "mois",
    description: "Parfait pour démarrer",
    icon: TrendingUp,
    color: "from-slate-600 to-slate-500",
    populaire: false,
    fonctionnalites: [
      { nom: "Dashboard de base", inclus: true },
      { nom: "50 factures/mois", inclus: true },
      { nom: "100 produits max", inclus: true },
      { nom: "3 mois d'historique", inclus: true },
      { nom: "Gestion clients & fournisseurs", inclus: true },
      { nom: "1 utilisateur", inclus: true },
      { nom: "Support par email", inclus: true },
      { nom: "Analyses IA avancées", inclus: false },
      { nom: "Prévisions budgétaires", inclus: false },
      { nom: "Multi-utilisateurs", inclus: false },
      { nom: "Intégrations premium", inclus: false },
      { nom: "Historique illimité", inclus: false }
    ]
  },
  {
    id: "pro",
    nom: "Pro",
    prix: 25000,
    devise: "FCFA",
    periode: "mois",
    description: "Pour les entreprises en croissance",
    icon: Zap,
    color: "from-blue-600 to-blue-500",
    populaire: true,
    fonctionnalites: [
      { nom: "Tout du plan Gratuit", inclus: true },
      { nom: "Factures illimitées", inclus: true },
      { nom: "Produits illimités", inclus: true },
      { nom: "Historique illimité", inclus: true },
      { nom: "Analyses IA avancées", inclus: true },
      { nom: "Prévisions budgétaires", inclus: true },
      { nom: "Rapports personnalisés", inclus: true },
      { nom: "3 utilisateurs inclus", inclus: true },
      { nom: "Support prioritaire", inclus: true },
      { nom: "Workflows d'approbation", inclus: true },
      { nom: "Intégrations avancées", inclus: true },
      { nom: "Multi-entrepôts", inclus: false },
      { nom: "API d'intégration", inclus: false }
    ]
  },
  {
    id: "entreprise",
    nom: "Entreprise",
    prix: 75000,
    devise: "FCFA",
    periode: "mois",
    description: "Solution complète pour grandes structures",
    icon: Building2,
    color: "from-purple-600 to-purple-500",
    populaire: false,
    fonctionnalites: [
      { nom: "Tout du plan Pro", inclus: true },
      { nom: "Utilisateurs illimités", inclus: true },
      { nom: "Multi-entrepôts", inclus: true },
      { nom: "API d'intégration", inclus: true },
      { nom: "Gestion des contrats", inclus: true },
      { nom: "Ordonnancement production", inclus: true },
      { nom: "Rapprochement bancaire auto", inclus: true },
      { nom: "Support dédié 24/7", inclus: true },
      { nom: "Formation personnalisée", inclus: true },
      { nom: "Personnalisation complète", inclus: true },
      { nom: "Gestionnaire de compte", inclus: true },
      { nom: "SLA garanti", inclus: true }
    ]
  }
];

export default function Pricing() {
  const router = useRouter();

  const { data: user } = useQuery({
    queryKey: ['current_user'],
    queryFn: async () => {
      try {
        return await base44.auth.me();
      } catch {
        return null;
      }
    },
  });

  const handleSelectPlan = async (planId) => {
    if (!user) {
      // Rediriger vers la connexion
      base44.auth.redirectToLogin(createPageUrl("Pricing"));
      return;
    }

    if (planId === "gratuit") {
      // Plan gratuit - juste mettre à jour
      await base44.auth.updateMe({
        plan_abonnement: "gratuit",
        fonctionnalites_premium: []
      });
      router.push(createPageUrl("TableauBordGeneral"));
    } else {
      // Plans payants - rediriger vers la page de paiement
      router.push(createPageUrl("Checkout") + `?plan=${planId}`);
    }
  };

  const currentPlan = user?.plan_abonnement || "gratuit";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-blue-100 text-blue-800">Tarification</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Choisissez votre plan
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Des solutions adaptées à la taille de votre entreprise africaine
          </p>
        </div>

        {/* Grille des plans */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isCurrentPlan = currentPlan === plan.id;

            return (
              <Card
                key={plan.id}
                className={`relative border-2 transition-all duration-300 hover:shadow-2xl ${
                  plan.populaire
                    ? 'border-blue-600 shadow-xl scale-105'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {plan.populaire && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-1">
                      ⭐ Plus populaire
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-6">
                  <div className={`w-16 h-16 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{plan.nom}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>

                  <div className="mt-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-slate-900">
                        {plan.prix.toLocaleString('fr-FR')}
                      </span>
                      <span className="text-slate-600">{plan.devise}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">par {plan.periode}</p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <Button
                    onClick={() => handleSelectPlan(plan.id)}
                    disabled={isCurrentPlan}
                    className={`w-full ${
                      plan.populaire
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600'
                        : 'bg-slate-900 hover:bg-slate-800'
                    }`}
                  >
                    {isCurrentPlan ? '✓ Plan actuel' : 'Choisir ce plan'}
                  </Button>

                  <div className="space-y-3 pt-4">
                    {plan.fonctionnalites.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        {feat.inclus ? (
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-5 h-5 text-slate-300 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={feat.inclus ? 'text-slate-700' : 'text-slate-400'}>
                          {feat.nom}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Section FAQ/Infos */}
        <Card className="border-none shadow-xl bg-gradient-to-br from-blue-900 to-blue-700 text-white">
          <CardContent className="p-8 md:p-12">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <Rocket className="w-10 h-10 mx-auto mb-4" />
                <h3 className="font-bold text-lg mb-2">Sans engagement</h3>
                <p className="text-blue-100 text-sm">
                  Annulez à tout moment, sans frais cachés
                </p>
              </div>
              <div>
                <Check className="w-10 h-10 mx-auto mb-4" />
                <h3 className="font-bold text-lg mb-2">14 jours d'essai</h3>
                <p className="text-blue-100 text-sm">
                  Testez gratuitement avant de vous engager
                </p>
              </div>
              <div>
                <Building2 className="w-10 h-10 mx-auto mb-4" />
                <h3 className="font-bold text-lg mb-2">Support local</h3>
                <p className="text-blue-100 text-sm">
                  Équipe francophone basée en Afrique
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lien retour */}
        {user && (
          <div className="text-center mt-8">
            <Button
              variant="ghost"
              onClick={() => router.push(createPageUrl("TableauBordGeneral"))}
              className="text-slate-600 hover:text-slate-900"
            >
              ← Retour au dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
