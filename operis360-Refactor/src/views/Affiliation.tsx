'use client';

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Copy, Share2, CheckCircle2, TrendingUp, Lock } from "lucide-react";

export default function Affiliation() {
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['referral-code'],
    queryFn: async () => {
      const response = await fetch('/api/affiliation/code');
      const result = await response.json();
      if (!response.ok) {
        throw { status: response.status, ...result };
      }
      return result;
    },
  });

  const handleCopy = () => {
    if (data?.referralLink) {
      navigator.clipboard.writeText(data.referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  // Si l'utilisateur n'est pas autorisé (pas affilié)
  if (error && (error as any).status === 403) {
    return (
      <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
        <div className="max-w-2xl mx-auto">
          <Card className="border-2 border-amber-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-amber-500 to-amber-600 text-white">
              <div className="flex items-center gap-3">
                <Lock className="h-8 w-8" />
                <div>
                  <CardTitle className="text-2xl">Accès Restreint</CardTitle>
                  <CardDescription className="text-amber-100">
                    Programme d'affiliation
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <p className="text-slate-700">
                  Le programme d'affiliation est réservé aux utilisateurs autorisés (commerciaux, partenaires, etc.).
                </p>
                <p className="text-slate-600">
                  Si vous souhaitez devenir affilié et bénéficier d'un code de parrainage, veuillez contacter un administrateur.
                </p>
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800 font-medium">
                    💡 Avantages du programme :
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-blue-700">
                    <li>• Parrainez de nouveaux utilisateurs</li>
                    <li>• Suivez vos conversions en temps réel</li>
                    <li>• Bénéficiez de récompenses pour chaque conversion</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Programme d'Affiliation
          </h1>
          <p className="text-slate-600">
            Parrainez vos amis et gagnez des récompenses
          </p>
        </div>

        <Card className="border-2 border-blue-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-500 text-white">
            <div className="flex items-center gap-3">
              <Share2 className="h-8 w-8" />
              <div>
                <CardTitle className="text-2xl">Votre Code de Parrainage</CardTitle>
                <CardDescription className="text-blue-100">
                  Partagez ce code avec vos contacts
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-slate-100 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm text-slate-600 mb-1">Code</p>
                  <p className="text-2xl font-bold text-slate-900">{data?.referralCode}</p>
                </div>
                <Button
                  onClick={handleCopy}
                  variant={copied ? "default" : "outline"}
                  className="flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copier le lien
                    </>
                  )}
                </Button>
              </div>

              <div className="text-sm text-slate-600">
                <p className="font-medium mb-1">Lien de parrainage :</p>
                <code className="block p-2 bg-slate-100 rounded text-xs break-all">
                  {data?.referralLink}
                </code>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-600" />
                Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{data?.stats?.total || 0}</div>
              <p className="text-xs text-slate-600 mt-1">Filleuls inscrits</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-amber-600" />
                En attente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-amber-600">{data?.stats?.pending || 0}</div>
              <p className="text-xs text-slate-600 mt-1">Non convertis</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Convertis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{data?.stats?.converted || 0}</div>
              <p className="text-xs text-slate-600 mt-1">Abonnés actifs</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Comment ça marche ?</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">1</span>
                <span>Partagez votre code ou lien de parrainage avec vos amis</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                <span>Ils s'inscrivent en utilisant votre code</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">3</span>
                <span>Quand ils souscrivent à un abonnement, leur statut passe à "Converti"</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">4</span>
                <span>Un administrateur vous attribue votre récompense manuellement</span>
              </li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
