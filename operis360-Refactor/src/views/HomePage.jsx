'use client';

import React, { useEffect } from "react";
import { useSession } from "next-auth/react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, TrendingUp, Shield, CheckCircle2, Globe, Building2, Check, LayoutDashboard } from "lucide-react";

const PLANS = [
  {
    id: "pro",
    nom: "Version Complète",
    prix: 24000,
    prixMensuel: 2000,
    duree: "par an",
    description: "Accès illimité à toutes les fonctionnalités",
    icon: Zap,
    color: "from-blue-600 to-blue-500",
    populaire: true,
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
  }
];

export default function HomePage() {
  const { data: session } = useSession();
  
  // SEO: Gestion des balises meta
  useEffect(() => {
    document.title = "Operis360 - Logiciel de Gestion d'Entreprise en Afrique";
    
    const updateMetaTag = (name, content, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    updateMetaTag('description', 'Logiciel de gestion d\'entreprise tout-en-un pour l\'Afrique. Gérez vos ventes, factures, stocks, production et trésorerie. Ta comptabilité à 2000 FCFA/mois.');
    updateMetaTag('keywords', 'logiciel gestion entreprise Afrique, gestion stock Bénin, facturation Afrique, ERP Afrique, gestion PME, logiciel comptabilité Bénin, gestion trésorerie');
    updateMetaTag('author', 'Operis360');
    updateMetaTag('robots', 'index, follow');
    
    updateMetaTag('og:title', 'Operis360 - Logiciel de Gestion d\'Entreprise en Afrique', true);
    updateMetaTag('og:description', 'Gérez votre entreprise efficacement : ventes, stocks, production, trésorerie.', true);
    updateMetaTag('og:type', 'website', true);
    updateMetaTag('og:url', window.location.href, true);
    
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', 'Operis360 - Logiciel de Gestion d\'Entreprise');
    updateMetaTag('twitter:description', 'Solution complète pour gérer votre entreprise en Afrique.');

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Operis360",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web Browser",
      "offers": {
        "@type": "Offer",
        "price": "24000",
        "priceCurrency": "XOF",
        "availability": "https://schema.org/InStock"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "ratingCount": "120"
      },
      "description": "Logiciel de gestion d'entreprise complet pour l'Afrique. Gérez vos ventes, achats, stocks, production et trésorerie en un seul endroit.",
      "featureList": [
        "Gestion des ventes et factures",
        "Gestion des stocks",
        "Module de production",
        "Suivi de trésorerie",
        "Analyses et rapports",
        "Gestion des achats et fournisseurs"
      ]
    };

    let scriptTag = document.querySelector('script[type="application/ld+json"]');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(structuredData);

  }, []);

  const handleLogin = () => {
    if (session) {
      window.location.href = '/tableau-bord-general';
    } else {
      window.location.href = '/login';
    }
  };

  const handleSignup = () => {
    if (session) {
      window.location.href = '/tableau-bord-general';
    } else {
      window.location.href = '/signup';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-sm sticky top-0 z-50" role="banner">
        <nav className="max-w-7xl mx-auto px-4 md:px-8 py-4" aria-label="Navigation principale">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <Building2 className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <span className="text-2xl font-bold text-white">Operis360</span>
            </div>
            {session ? (
              <Button
                onClick={handleLogin}
                className="bg-white text-blue-900 hover:bg-slate-100 font-semibold shadow-lg flex items-center gap-2"
                aria-label="Aller au Dashboard">
                <LayoutDashboard className="w-4 h-4" />
                Aller au Dashboard
              </Button>
            ) : (
              <Button
                onClick={handleLogin}
                className="bg-white text-blue-900 hover:bg-slate-100 font-semibold shadow-lg"
                aria-label="Se connecter à votre compte Operis360">
                Se connecter
              </Button>
            )}
          </div>
        </nav>
      </header>

      <section className="py-20 md:py-32 px-4 md:px-8" aria-labelledby="hero-title">
        <div className="max-w-7xl mx-auto text-center">
          <h1 id="hero-title" className="text-white mb-6 text-4xl font-bold text-center leading-tight md:text-6xl">
            Logiciel de Gestion d'Entreprise pour l'Afrique
          </h1>
          
          <p className="text-xl text-slate-300 mb-10 max-w-3xl mx-auto">
            Operis360 est le logiciel de gestion tout-en-un pour les entreprises africaines. Optimisez vos achats, gérez vos ventes et factures, suivez votre stock en temps réel et pilotez votre trésorerie efficacement. Solution adaptée au Bénin, Côte d'Ivoire, Sénégal et toute l'Afrique francophone.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {session ? (
              <Button
                onClick={handleLogin}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-6 text-lg rounded-xl shadow-2xl flex items-center gap-2 mx-auto"
                aria-label="Aller au Dashboard">
                <LayoutDashboard className="w-6 h-6" />
                Aller au Dashboard
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleSignup}
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-6 text-lg rounded-xl shadow-2xl"
                  aria-label="Créer un compte">
                  Commencer maintenant
                </Button>
                <Button
                  onClick={handleLogin}
                  size="lg"
                  className="bg-white text-blue-900 hover:bg-slate-100 px-8 py-6 text-lg rounded-xl shadow-lg font-semibold"
                  aria-label="Découvrir les fonctionnalités d'Operis360">
                  Découvrir les fonctionnalités
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 md:px-8 bg-white/5 backdrop-blur-sm" aria-labelledby="pricing-title">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 id="pricing-title" className="text-4xl md:text-5xl font-bold text-white mb-4">
              Ta comptabilité à 2 000 FCFA par mois
            </h2>
            <p className="text-xl text-slate-300">
              24 000 FCFA pour 12 mois d'accès complet
            </p>
          </div>

          <div className="grid md:grid-cols-1 gap-8 max-w-2xl mx-auto">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              return (
                <article
                  key={plan.id}
                  className="relative border-2 border-blue-500 shadow-xl bg-white/10 backdrop-blur-sm rounded-2xl">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-1">
                      ⭐ Recommandé
                    </Badge>
                  </div>

                  <CardHeader className="pb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg mx-auto`}>
                      <Icon className="w-8 h-8 text-white" aria-hidden="true" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2 text-center">{plan.nom}</h3>
                    <p className="text-slate-300 text-center">{plan.description}</p>
                    <div className="mt-4 text-center">
                      <span className="text-5xl font-bold text-white">
                        {plan.prix.toLocaleString('fr-FR')} FCFA
                      </span>
                      <span className="text-slate-300 ml-2">/ {plan.duree}</span>
                      <p className="text-lg text-emerald-400 font-semibold mt-2">
                        Soit {plan.prixMensuel.toLocaleString('fr-FR')} FCFA/mois
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <Button
                      onClick={handleSignup}
                      className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
                      size="lg"
                      aria-label="Commencer maintenant">
                      Commencer maintenant
                    </Button>

                    <ul className="space-y-3 pt-4" aria-label={`Fonctionnalités du plan ${plan.nom}`}>
                      {plan.fonctionnalites.map((feat, idx) =>
                      <li key={idx} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="text-slate-200">{feat}</span>
                        </li>
                      )}
                    </ul>
                  </CardContent>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 md:px-8" aria-labelledby="features-title">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 id="features-title" className="text-4xl md:text-5xl font-bold text-white mb-4">
              Fonctionnalités Complètes pour Votre Entreprise
            </h2>
            <p className="text-xl text-slate-300">
              Une solution ERP complète adaptée aux PME africaines pour gérer votre entreprise efficacement
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:border-blue-400/50 transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl">
                <CheckCircle2 className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Ventes & Factures</h3>
              <p className="text-slate-300">
                Créez des devis et factures professionnels en quelques clics. Suivez vos paiements clients en temps réel et gérez votre chiffre d'affaires.
              </p>
            </article>

            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:border-emerald-400/50 transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl">
                <Building2 className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Gestion de Stocks</h3>
              <p className="text-slate-300">
                Suivez vos stocks en temps réel avec alertes automatiques. Mouvements d'entrée/sortie documentés et valorisation du stock.
              </p>
            </article>

            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:border-purple-400/50 transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl">
                <TrendingUp className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Module de Production</h3>
              <p className="text-slate-300">
                Gérez vos recettes et ordres de production. Calculez automatiquement vos coûts de revient et optimisez votre rentabilité.
              </p>
            </article>

            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:border-orange-400/50 transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl">
                <Zap className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Analyses & Rapports</h3>
              <p className="text-slate-300">
                Tableaux de bord et rapports détaillés pour piloter votre activité avec des données fiables et prendre les bonnes décisions.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 md:px-8 bg-white/5 backdrop-blur-sm" aria-labelledby="why-title">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 id="why-title" className="text-4xl md:text-5xl font-bold text-white mb-4">
              Pourquoi Choisir Operis360 ?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                <Globe className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Le Problème</h3>
              <p className="text-slate-300">
                Vous perdez du temps à jongler entre factures, stocks et recettes de production, et vous n'avez pas toujours une vue claire de votre marge et de votre rentabilité.
              </p>
            </article>

            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                <CheckCircle2 className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">La Solution</h3>
              <p className="text-slate-300">
                Operis360 centralise vos ventes, achats, stocks et ordres de production : créez des recettes, lancez une production, les stocks se mettent à jour automatiquement et vos coûts sont calculés en temps réel.
              </p>
            </article>

            <article className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                <Shield className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Le Bénéfice</h3>
              <p className="text-slate-300">
                Résultat : moins d'erreurs, une trésorerie maîtrisée et des décisions rapides pour augmenter vos marges. Essayez Operis360 dès aujourd'hui, simplifiez la gestion, développez votre activité.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 md:px-8" aria-labelledby="cta-title">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-r from-blue-600 to-blue-500 rounded-3xl p-12 shadow-2xl">
          <h2 id="cta-title" className="text-4xl md:text-5xl font-bold text-white mb-6">
            Prêt à transformer votre gestion d'entreprise ?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Rejoignez les centaines d'entreprises qui font confiance à Operis360 pour gérer leur activité efficacement.
          </p>
          <Button
            onClick={handleSignup}
            size="lg"
            className="bg-white text-blue-900 hover:bg-slate-100 px-8 py-6 text-lg rounded-xl shadow-2xl"
            aria-label="Commencer maintenant">
            Commencer maintenant
          </Button>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-white/5 backdrop-blur-sm py-8" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center text-slate-400 mb-4">
            <p>© 2024 Operis360 - Logiciel de gestion d'entreprise pour l'Afrique</p>
            <p className="mt-2 text-sm">Solution adaptée au Bénin, Côte d'Ivoire, Sénégal, Togo, Mali et toute l'Afrique francophone</p>
            <p className="mt-2 text-sm">Gestion des ventes, stocks, production, achats et trésorerie</p>
          </div>
          <div className="flex justify-center gap-4 mt-4 text-sm">
            <a href="/cgu" className="text-slate-400 hover:text-white transition-colors">
              Conditions Générales d'Utilisation
            </a>
            <span className="text-slate-600">•</span>
            <a href="/mentions-legales" className="text-slate-400 hover:text-white transition-colors">
              Mentions Légales
            </a>
            <span className="text-slate-600">•</span>
            <a href="mailto:support@operis360.com" className="text-slate-400 hover:text-white transition-colors">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}