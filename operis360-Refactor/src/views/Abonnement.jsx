'use client';

import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Calendar, TrendingUp, AlertCircle, CheckCircle2, Zap, Building2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const PLAN_ICONS = {
  gratuit: TrendingUp,
  pro: Zap,
  entreprise: Building2
};

const PLAN_COLORS = {
  gratuit: "from-slate-600 to-slate-500",
  pro: "from-blue-600 to-blue-500",
  entreprise: "from-purple-600 to-purple-500"
};

export default function Abonnement() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me(),
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      return base44.auth.updateMe({
        plan_abonnement: 'gratuit',
        statut_paiement: 'annule',
        fonctionnalites_premium: [],
        limite_factures: 50,
        limite_produits: 100,
        multi_utilisateurs: false,
        historique_mois: 3
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current_user'] });
    },
  });

  const handleUpgrade = () => {
    router.push(createPageUrl("Pricing"));
  };

  const handleCancel = async () => {
    if (window.confirm("Êtes-vous sûr de vouloir annuler votre abonnement ? Vous perdrez l'accès aux fonctionnalités premium.")) {
      await cancelMutation.mutateAsync();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const plan = user?.plan_abonnement || 'gratuit';
  const PlanIcon = PLAN_ICONS[plan];
  const planColor = PLAN_COLORS[plan];
  const dateDebut = user?.date_debut_abonnement;
  const dateFin = user?.date_fin_abonnement;
  const statutPaiement = user?.statut_paiement || 'actif';

  const STATUT_COLORS = {
    actif: { bg: 'bg-green-100', text: 'text-green-800', label: 'Actif' },
    en_attente: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'En attente' },
    expire: { bg: 'bg-red-100', text: 'text-red-800', label: 'Expiré' },
    annule: { bg: 'bg-slate-100', text: 'text-slate-800', label: 'Annulé' }
  };

  const statutInfo = STATUT_COLORS[statutPaiement];

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Mon Abonnement
          </h1>
          <p className="text-slate-600">
            Gérez votre plan et vos fonctionnalités premium
          </p>
        </div>

        {/* Plan actuel */}
        <Card className="border-none shadow-xl">
          <CardHeader className={`bg-gradient-to-r ${planColor} text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <PlanIcon className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl capitalize">
                    Plan {plan}
                  </CardTitle>
                  <CardDescription className="text-white/80">
                    {plan === 'gratuit' && 'Version gratuite'}
                    {plan === 'pro' && '25,000 FCFA / mois'}
                    {plan === 'entreprise' && '75,000 FCFA / mois'}
                  </CardDescription>
                </div>
              </div>
              <Badge className={`${statutInfo.bg} ${statutInfo.text}`}>
                {statutInfo.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {plan !== 'gratuit' && (
              <>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-blue-600 mt-1" />
                    <div>
                      <p className="text-sm text-slate-600">Date de début</p>
                      <p className="font-medium text-slate-900">
                        {dateDebut ? format(new Date(dateDebut), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-orange-600 mt-1" />
                    <div>
                      <p className="text-sm text-slate-600">Prochain renouvellement</p>
                      <p className="font-medium text-slate-900">
                        {dateFin ? format(new Date(dateFin), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />
              </>
            )}

            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Fonctionnalités actives :</h3>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-slate-700">
                    {user?.limite_factures === 50 ? '50 factures/mois' : 'Factures illimitées'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-slate-700">
                    {user?.limite_produits === 100 ? '100 produits max' : 'Produits illimités'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-slate-700">
                    {user?.historique_mois === 3 ? '3 mois d\'historique' : 'Historique illimité'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {user?.multi_utilisateurs ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-slate-400" />
                  )}
                  <span className="text-sm text-slate-700">
                    Multi-utilisateurs
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col md:flex-row gap-3">
              {plan === 'gratuit' ? (
                <Button
                  onClick={handleUpgrade}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Passer au plan Pro
                </Button>
              ) : (
                <>
                  {plan === 'pro' && (
                    <Button
                      onClick={handleUpgrade}
                      variant="outline"
                      className="flex-1 border-purple-600 text-purple-700 hover:bg-purple-50"
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Passer à Entreprise
                    </Button>
                  )}
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                    disabled={cancelMutation.isPending}
                  >
                    Annuler l'abonnement
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Historique de paiement */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Historique des paiements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 text-center py-8">
              Aucun historique de paiement pour le moment
            </p>
          </CardContent>
        </Card>

        {/* Comparaison des plans */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
          <CardContent className="p-6">
            <div className="text-center">
              <h3 className="font-bold text-slate-900 mb-2">
                Besoin de plus de fonctionnalités ?
              </h3>
              <p className="text-slate-600 mb-4">
                Découvrez tous nos plans et trouvez celui qui vous convient
              </p>
              <Button
                onClick={() => router.push(createPageUrl("Pricing"))}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                Comparer les plans
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}