'use client';

import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Mail, RefreshCw, LogOut, Building2, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";

const SUPPORT_WHATSAPP = "+229 63 30 81 30";

export default function PendingActivation() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { data: user, refetch } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me()
  });

  useEffect(() => {
    const interval = setInterval(async () => {
      const result = await refetch();
      if (result.data?.account_status === 'active') {
        router.push(createPageUrl("TableauBordGeneral"));
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [refetch, navigate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    const result = await refetch();
    if (result.data?.account_status === 'active') {
      router.push(createPageUrl("TableauBordGeneral"));
    }
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await base44.auth.logout();
    router.push(createPageUrl("HomePage"));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-6">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-500 rounded-2xl flex items-center justify-center shadow-2xl">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Operis360</h1>
          </div>
        </div>

        <Card className="border-none shadow-2xl bg-white/95 backdrop-blur">
          <CardHeader className="text-center border-b">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-amber-600" />
            </div>
            <CardTitle className="text-2xl text-slate-900">
              Compte en attente d'activation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Bienvenue sur Operis360 !</h3>
              <p className="text-blue-800 text-sm">
                Votre compte a été créé avec succès. Pour activer votre abonnement de 12 mois, 
                veuillez effectuer le paiement de <strong>24 000 FCFA</strong> et contacter notre équipe.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Effectuez le paiement</p>
                  <p className="text-sm text-slate-600">Montant: 24 000 FCFA pour 12 mois d'accès (2 000 FCFA/mois)</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Contactez notre support</p>
                  <p className="text-sm text-slate-600">
                    Envoyez-nous la preuve de paiement via WhatsApp
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Activation sous 24h</p>
                  <p className="text-sm text-slate-600">
                    Votre compte sera activé après vérification du paiement
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6 space-y-3">
              <p className="text-sm text-slate-600 mb-3">
                <strong>Votre compte:</strong>
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{user?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span>{user?.full_name}</span>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-green-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 mb-1">Contact Support WhatsApp</p>
                  <p className="text-lg font-bold text-green-800">
                    {SUPPORT_WHATSAPP}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleRefresh}
                variant="outline"
                className="w-full"
                disabled={refreshing}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Vérification...' : 'Vérifier le statut'}
              </Button>

              <Button
                onClick={handleLogout}
                variant="ghost"
                className="w-full text-slate-600 hover:text-slate-900"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Se déconnecter
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-slate-300">
          <p>Des questions ? Contactez-nous sur WhatsApp: {SUPPORT_WHATSAPP}</p>
        </div>
      </div>
    </div>
  );
}