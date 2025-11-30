'use client';

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, FileText, Shield, Database, Globe, Lock, Mail, Building2, Scale } from "lucide-react";

export default function MentionsLegales() {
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
              <Scale className="w-8 h-8" />
              <div>
                <CardTitle className="text-3xl mb-2">
                  Mentions Légales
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
                Conformément aux dispositions légales en vigueur en matière de protection des données
                personnelles et de commerce électronique, notamment le RGPD et les lois applicables au Bénin,
                nous vous informons des mentions légales suivantes.
              </p>
            </div>

            {/* Section 1 - Éditeur */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-blue-600" />
                1. Éditeur du service
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>Raison sociale :</strong> Operis360
                </p>
                <p>
                  <strong>Siège social :</strong> Cotonou, Bénin
                </p>
                <p>
                  <strong>Email :</strong>{" "}
                  <a href="mailto:support@operis360.com" className="text-blue-600 hover:underline">
                    support@operis360.com
                  </a>
                </p>
                <p>
                  <strong>Téléphone :</strong> +229 63 30 81 30 (WhatsApp)
                </p>
                <p>
                  <strong>Directeur de publication :</strong> Responsable légal d'Operis360
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  Numéro RCCM et IFU : disponibles sur demande
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 2 - Hébergement */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Database className="w-6 h-6 text-blue-600" />
                2. Hébergement
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>Hébergeur :</strong> Supabase Inc.
                </p>
                <p>
                  <strong>Infrastructure :</strong> Amazon Web Services (AWS)
                </p>
                <p>
                  <strong>Localisation des serveurs :</strong> Région eu-west-1 (Europe - Irlande)
                </p>
                <p>
                  <strong>Site web :</strong>{" "}
                  <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    https://supabase.com
                  </a>
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  L'hébergement est conforme aux exigences du RGPD (Règlement Général sur la Protection des Données)
                  avec des serveurs situés dans l'Union Européenne.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 3 - Protection des données */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-blue-600" />
                3. Protection des données personnelles (RGPD)
              </h2>

              <div className="space-y-4 text-slate-700">
                <div>
                  <h3 className="font-semibold text-lg mb-2">3.1 Responsable du traitement</h3>
                  <p>
                    Operis360, en sa qualité d'éditeur du service, est le responsable du traitement des données
                    personnelles collectées via la plateforme.
                  </p>
                  <p className="mt-2">
                    <strong>Contact Délégué à la Protection des Données (DPO) :</strong>{" "}
                    <a href="mailto:dpo@operis360.com" className="text-blue-600 hover:underline">
                      dpo@operis360.com
                    </a>
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.2 Finalités du traitement</h3>
                  <p>Les données personnelles sont collectées pour :</p>
                  <ul className="list-disc pl-6 space-y-1 mt-2">
                    <li>La création et la gestion de votre compte utilisateur</li>
                    <li>La fourniture du service ERP Operis360</li>
                    <li>La gestion de votre abonnement et la facturation</li>
                    <li>Le support technique et la relation client</li>
                    <li>L'amélioration de nos services</li>
                    <li>Le respect de nos obligations légales et fiscales</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.3 Base légale du traitement</h3>
                  <ul className="list-disc pl-6 space-y-1">
                    <li><strong>Contrat :</strong> Exécution du contrat d'abonnement</li>
                    <li><strong>Consentement :</strong> Pour certaines communications marketing (optionnel)</li>
                    <li><strong>Obligation légale :</strong> Conformité fiscale et comptable</li>
                    <li><strong>Intérêt légitime :</strong> Sécurité et amélioration du service</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.4 Données collectées</h3>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Données d'identification : nom, prénom, email</li>
                    <li>Données de contact : téléphone, adresse</li>
                    <li>Données de facturation : informations de paiement</li>
                    <li>Données d'utilisation : logs de connexion, fonctionnalités utilisées</li>
                    <li>Données commerciales : clients, produits, factures (saisies par vous)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.5 Durée de conservation</h3>
                  <p>Vos données sont conservées :</p>
                  <ul className="list-disc pl-6 space-y-1 mt-2">
                    <li>Pendant la durée de votre abonnement actif</li>
                    <li>30 jours après la fin de votre abonnement (données applicatives)</li>
                    <li>10 ans pour les données de facturation (obligation légale fiscale)</li>
                    <li>3 ans pour les données marketing (si consentement donné)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.6 Transferts de données</h3>
                  <p>
                    Vos données sont hébergées sur des serveurs situés dans l'Union Européenne (Irlande).
                    Aucun transfert vers des pays tiers n'est effectué sans garanties appropriées conformes au RGPD.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.7 Vos droits RGPD</h3>
                  <p className="mb-2">Conformément au RGPD, vous disposez des droits suivants :</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li><strong>Droit d'accès :</strong> Obtenir une copie de vos données personnelles</li>
                    <li><strong>Droit de rectification :</strong> Corriger vos données inexactes</li>
                    <li><strong>Droit à l'effacement :</strong> Demander la suppression de vos données</li>
                    <li><strong>Droit à la portabilité :</strong> Récupérer vos données dans un format structuré</li>
                    <li><strong>Droit à la limitation :</strong> Limiter le traitement de vos données</li>
                    <li><strong>Droit d'opposition :</strong> S'opposer au traitement pour motif légitime</li>
                    <li><strong>Droit de retrait du consentement :</strong> Pour les traitements basés sur le consentement</li>
                  </ul>
                  <p className="mt-3">
                    Pour exercer vos droits, contactez-nous à{" "}
                    <a href="mailto:dpo@operis360.com" className="text-blue-600 hover:underline">
                      dpo@operis360.com
                    </a>
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">3.8 Autorités de contrôle</h3>
                  <p>
                    En cas de litige concernant vos données personnelles, vous pouvez déposer une réclamation auprès de :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li>
                      <strong>Au Bénin :</strong> Autorité de Protection des Données à caractère Personnel (APDP)
                    </li>
                    <li>
                      <strong>En France/UE :</strong> CNIL (Commission Nationale de l'Informatique et des Libertés)
                      ou l'autorité compétente de votre pays de résidence
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator />

            {/* Section 4 - Cookies */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Lock className="w-6 h-6 text-blue-600" />
                4. Cookies et traceurs
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  Operis360 utilise des cookies strictement nécessaires au fonctionnement du service :
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    <strong>Cookies de session (NextAuth) :</strong> Permettent de maintenir votre connexion
                    et sécuriser votre accès au service
                  </li>
                  <li>
                    <strong>Cookies techniques :</strong> Nécessaires au bon fonctionnement de l'application
                  </li>
                </ul>
                <p className="mt-3">
                  Nous n'utilisons <strong>aucun cookie publicitaire ou de tracking</strong> à des fins commerciales.
                  Les cookies strictement nécessaires ne requièrent pas de consentement préalable conformément au RGPD.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 5 - Propriété intellectuelle */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                5. Propriété intellectuelle
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  L'ensemble des éléments constituant Operis360 (logiciel, code source, interface graphique,
                  design, logos, textes, etc.) sont la propriété exclusive d'Operis360 et sont protégés par
                  les lois relatives à la propriété intellectuelle.
                </p>
                <p>
                  Toute reproduction, représentation, modification, publication, transmission, dénaturation,
                  totale ou partielle du service ou de son contenu, par quelque procédé que ce soit, et sur
                  quelque support que ce soit est interdite sans l'autorisation écrite préalable d'Operis360.
                </p>
                <p>
                  Vous disposez d'une licence d'utilisation non exclusive, non transférable et révocable
                  pendant la durée de votre abonnement, conformément aux CGU.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 6 - Loi applicable */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Globe className="w-6 h-6 text-blue-600" />
                6. Loi applicable et juridiction
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  <strong>Droit applicable :</strong> Les présentes mentions légales sont régies par le droit béninois.
                  Pour les utilisateurs résidant dans l'Union Européenne, le RGPD s'applique également.
                </p>
                <p>
                  <strong>Juridiction compétente :</strong> En cas de litige, les tribunaux compétents de Cotonou
                  (Bénin) seront seuls compétents, sauf dispositions d'ordre public contraires applicables aux consommateurs.
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  Les consommateurs européens peuvent également saisir les juridictions de leur lieu de résidence
                  conformément au droit européen de la consommation.
                </p>
              </div>
            </section>

            <Separator />

            {/* Section 7 - Sécurité */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Lock className="w-6 h-6 text-blue-600" />
                7. Sécurité des données
              </h2>
              <div className="space-y-3 text-slate-700">
                <p>
                  Operis360 met en œuvre toutes les mesures techniques et organisationnelles appropriées pour
                  garantir la sécurité et la confidentialité de vos données personnelles :
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Chiffrement des données en transit (HTTPS/TLS)</li>
                  <li>Chiffrement des données au repos sur les serveurs</li>
                  <li>Authentification sécurisée avec NextAuth</li>
                  <li>Sauvegardes régulières et automatiques</li>
                  <li>Contrôle d'accès strict aux données</li>
                  <li>Hébergement certifié ISO 27001 (AWS/Supabase)</li>
                </ul>
                <p className="mt-3">
                  En cas de violation de données à caractère personnel, nous nous engageons à notifier les
                  autorités compétentes et les personnes concernées dans les 72 heures conformément au RGPD.
                </p>
              </div>
            </section>

            <Separator />

            {/* Contact */}
            <section className="bg-slate-50 rounded-lg p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                Contact
              </h2>
              <div className="space-y-2 text-slate-700">
                <p>
                  <strong>Support général :</strong>{" "}
                  <a href="mailto:support@operis360.com" className="text-blue-600 hover:underline">
                    support@operis360.com
                  </a>
                </p>
                <p>
                  <strong>Délégué à la Protection des Données (DPO) :</strong>{" "}
                  <a href="mailto:dpo@operis360.com" className="text-blue-600 hover:underline">
                    dpo@operis360.com
                  </a>
                </p>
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
              <Link href="/cgu" className="flex-1">
                <Button variant="outline" className="w-full">
                  Consulter les CGU
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-8">
          © {new Date().getFullYear()} Operis360 - Tous droits réservés
        </p>
      </div>
    </div>
  );
}
