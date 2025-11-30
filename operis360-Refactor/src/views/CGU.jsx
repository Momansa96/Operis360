'use client';

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, FileText, CheckCircle2, Shield, AlertCircle } from "lucide-react";

export default function CGU() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* En-tête */}
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <Link href="/">
            <Button variant="outline">
              Accueil
            </Button>
          </Link>
        </div>

        {/* Carte principale */}
        <Card className="shadow-xl border-none">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-500 text-white">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8" />
              <div>
                <CardTitle className="text-3xl mb-2">
                  Conditions Générales d'Utilisation
                </CardTitle>
                <p className="text-blue-100 text-sm">
                  Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                En utilisant Operis360, vous acceptez les présentes conditions générales d'utilisation.
                Veuillez les lire attentivement avant d'utiliser notre service.
              </p>
            </div>

            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-blue-600" />
                1. Objet
              </h2>
              <p className="text-slate-700 mb-3">
                Les présentes Conditions Générales d'Utilisation (CGU) ont pour objet de définir les modalités
                et conditions d'utilisation du logiciel de gestion d'entreprise <strong>Operis360</strong>, ainsi que
                les droits et obligations des parties dans ce cadre.
              </p>
              <p className="text-slate-700">
                Operis360 est une solution SaaS (Software as a Service) destinée à la gestion complète des
                entreprises : ventes, achats, stocks, production, trésorerie et comptabilité.
              </p>
            </section>

            <Separator />

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-blue-600" />
                2. Accès au service
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>2.1 Inscription :</strong> L'accès au service nécessite la création d'un compte utilisateur.
                  Vous vous engagez à fournir des informations exactes et à les maintenir à jour.
                </p>
                <p>
                  <strong>2.2 Abonnement :</strong> L'utilisation complète d'Operis360 nécessite un abonnement actif.
                  L'offre actuelle est un abonnement annuel de 24 000 FCFA (soit 2 000 FCFA/mois) donnant accès
                  à toutes les fonctionnalités pendant 12 mois.
                </p>
                <p>
                  <strong>2.3 Activation :</strong> Votre compte sera activé après validation du paiement.
                  L'activation peut prendre jusqu'à 24 heures ouvrées.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                3. Paiement
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>3.1 Moyens de paiement :</strong> Nous acceptons les paiements par :
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>MTN Mobile Money</li>
                  <li>Moov Money</li>
                </ul>
                <p>
                  <strong>3.2 Tarification :</strong> Les prix sont affichés en Francs CFA (FCFA) et sont TTC.
                  Le prix de l'abonnement annuel est de 24 000 FCFA.
                </p>
                <p>
                  <strong>3.3 Facturation :</strong> Le paiement est effectué en une seule fois pour 12 mois d'accès.
                  Une facture vous sera envoyée par email après confirmation du paiement.
                </p>
                <p>
                  <strong>3.4 Renouvellement :</strong> L'abonnement n'est pas renouvelé automatiquement.
                  Vous serez notifié avant l'expiration de votre abonnement.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                4. Protection des données
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>4.1 Données personnelles :</strong> Nous collectons et traitons vos données conformément
                  au RGPD et aux lois locales sur la protection des données.
                </p>
                <p>
                  <strong>4.2 Sécurité :</strong> Nous mettons en œuvre toutes les mesures techniques et
                  organisationnelles appropriées pour protéger vos données contre tout accès non autorisé,
                  modification, divulgation ou destruction.
                </p>
                <p>
                  <strong>4.3 Données d'entreprise :</strong> Vous restez propriétaire de toutes les données
                  saisies dans Operis360 (clients, factures, produits, etc.). Nous ne les utilisons pas à
                  d'autres fins que la fourniture du service.
                </p>
                <p>
                  <strong>4.4 Export de données :</strong> Vous pouvez à tout moment exporter vos données
                  depuis la plateforme.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                5. Utilisation du service
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>5.1 Licence d'utilisation :</strong> Nous vous accordons une licence non exclusive,
                  non transférable et révocable d'utilisation d'Operis360 pendant la durée de votre abonnement.
                </p>
                <p>
                  <strong>5.2 Restrictions :</strong> Vous vous engagez à ne pas :
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Copier, modifier ou redistribuer le logiciel</li>
                  <li>Effectuer de l'ingénierie inverse</li>
                  <li>Utiliser le service à des fins illégales</li>
                  <li>Tenter de compromettre la sécurité du service</li>
                  <li>Partager vos identifiants de connexion</li>
                </ul>
              </div>
            </section>

            <Separator />

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                6. Disponibilité et support
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>6.1 Disponibilité :</strong> Nous nous efforçons de maintenir le service disponible
                  24h/24, 7j/7. Cependant, nous ne garantissons pas une disponibilité ininterrompue et nous
                  réservons le droit d'effectuer des maintenances programmées.
                </p>
                <p>
                  <strong>6.2 Support :</strong> Un support technique est disponible par email et WhatsApp
                  pour tous les abonnés actifs.
                </p>
                <p>
                  <strong>6.3 Mises à jour :</strong> Les mises à jour et nouvelles fonctionnalités sont
                  automatiquement déployées sans coût supplémentaire.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                7. Résiliation
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>7.1 Par l'utilisateur :</strong> Vous pouvez cesser d'utiliser le service à tout moment.
                  Aucun remboursement ne sera effectué pour la période non utilisée de votre abonnement annuel.
                </p>
                <p>
                  <strong>7.2 Par Operis360 :</strong> Nous nous réservons le droit de suspendre ou résilier
                  votre compte en cas de violation des présentes CGU, de non-paiement, ou d'utilisation frauduleuse.
                </p>
                <p>
                  <strong>7.3 Données après résiliation :</strong> Vos données seront conservées pendant 30 jours
                  après la fin de votre abonnement, puis définitivement supprimées.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                8. Limitation de responsabilité
              </h2>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-900">
                    <strong>Important :</strong> Operis360 est un outil d'aide à la gestion. Vous restez
                    responsable de la validité de vos déclarations fiscales et comptables.
                  </p>
                </div>
              </div>
              <div className="space-y-3 text-slate-700">
                <p>
                  Operis360 ne saurait être tenu responsable :
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Des erreurs de saisie effectuées par l'utilisateur</li>
                  <li>Des pertes financières résultant de l'utilisation du service</li>
                  <li>Des interruptions de service indépendantes de notre volonté</li>
                  <li>De la perte de données causée par l'utilisateur</li>
                </ul>
              </div>
            </section>

            <Separator />

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                9. Modification des CGU
              </h2>
              <p className="text-slate-700">
                Nous nous réservons le droit de modifier les présentes CGU à tout moment. Les utilisateurs
                seront informés par email de toute modification substantielle. La poursuite de l'utilisation
                du service après modification vaut acceptation des nouvelles CGU.
              </p>
            </section>

            <Separator />

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                10. Droit applicable et juridiction
              </h2>
              <p className="text-slate-700 mb-3">
                Les présentes CGU sont régies par le droit béninois. En cas de litige, les tribunaux
                compétents de Cotonou seront seuls compétents.
              </p>
            </section>

            <Separator />

            {/* Contact */}
            <section className="bg-slate-50 rounded-lg p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                Contact
              </h2>
              <div className="space-y-2 text-slate-700">
                <p><strong>Email :</strong> support@operis360.com</p>
                <p><strong>WhatsApp :</strong> +229 63 30 81 30</p>
                <p><strong>Adresse :</strong> Cotonou, Bénin</p>
              </div>
            </section>

            {/* Boutons d'action */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <Button
                onClick={() => router.back()}
                variant="outline"
                className="flex-1"
              >
                Retour
              </Button>
              <Link href="/mentions-legales" className="flex-1">
                <Button variant="outline" className="w-full">
                  Mentions Légales
                </Button>
              </Link>
              <Link href="/signup" className="flex-1">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600">
                  Accepter et créer un compte
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-slate-500 mt-8 space-y-2">
          <div>
            <Link href="/mentions-legales" className="hover:text-blue-600 hover:underline">
              Mentions Légales
            </Link>
            {" • "}
            <Link href="/cgu" className="hover:text-blue-600 hover:underline">
              CGU
            </Link>
          </div>
          <p>© {new Date().getFullYear()} Operis360 - Tous droits réservés</p>
        </div>
      </div>
    </div>
  );
}
