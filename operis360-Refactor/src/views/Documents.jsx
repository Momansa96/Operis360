'use client';

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Plus, Eye } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";
import DocumentForm from "../components/documents/DocumentForm";
import DocumentPreview from "../components/documents/DocumentPreview";

import ModeleClassique from "../components/documents/templates/ModeleClassique";
import ModeleModerne from "../components/documents/templates/ModeleModerne";
import ModeleMinimal from "../components/documents/templates/ModeleMinimal";
import ModeleColore from "../components/documents/templates/ModeleColore";
import ModeleElegant from "../components/documents/templates/ModeleElegant";
import ModernePro from "../components/documents/templates/ModernePro";
import Corporatif from "../components/documents/templates/Corporatif";
import Creatif from "../components/documents/templates/Creatif";
import Professionnel from "../components/documents/templates/Professionnel";
import Simple from "../components/documents/templates/Simple";
import { renderToString } from 'react-dom/server';

const TEMPLATES = {
  classique: ModeleClassique,
  moderne: ModeleModerne,
  minimal: ModeleMinimal,
  colore: ModeleColore,
  elegant: ModeleElegant,
  modernePro: ModernePro,
  corporatif: Corporatif,
  creatif: Creatif,
  professionnel: Professionnel,
  simple: Simple,
};

export default function Documents() {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState('facture');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewType, setPreviewType] = useState(null);

  const { data: devis = [], isLoading: loadingDevis } = useQuery({
    queryKey: ['devis'],
    queryFn: () => base44.entities.Devis.list('-date_emission'),
  });

  const { data: factures = [], isLoading: loadingFactures } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list('-date_emission'),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const handleExportHTML = (doc, type, templateKey = 'classique', colors) => {
    const client = clients.find(c => c.id === doc.client_id);
    const TemplateComponent = TEMPLATES[templateKey];
    
    const htmlContent = renderToString(
      <TemplateComponent
        document={doc}
        type={type}
        config={config}
        client={client}
        colors={colors}
      />
    );

    const fullHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @page { margin: 0; }
          body { margin: 0; padding: 0; }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.numero}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setPreviewDoc(null);
    setPreviewType(null);
  };

  const getStatutBadge = (statut) => {
    const variants = {
      'Brouillon': 'secondary',
      'Envoyé': 'default',
      'Accepté': 'success',
      'Refusé': 'destructive',
      'Expiré': 'secondary',
      'Non payée': 'destructive',
      'Partielle': 'warning',
      'Payée': 'success',
      'En retard': 'destructive',
    };
    return <Badge variant={variants[statut] || 'default'}>{statut}</Badge>;
  };

  if (loadingDevis || loadingFactures) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Devis & Factures
          </h1>
          <p className="text-slate-600">
            Gérez vos devis et factures clients - 10 modèles disponibles
          </p>
        </div>

        <Tabs defaultValue="factures" className="space-y-6">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="factures" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
              Factures ({factures.length})
            </TabsTrigger>
            <TabsTrigger value="devis" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
              Devis ({devis.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="factures">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Liste des factures</span>
                  <Button 
                    className="bg-gradient-to-r from-blue-900 to-blue-700"
                    onClick={() => {
                      setFormType('facture');
                      setShowForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle facture
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {factures.length === 0 ? (
                  <p className="text-center text-slate-500 py-8">Aucune facture créée</p>
                ) : (
                  <div className="space-y-4">
                    {factures.map(facture => {
                      const client = clients.find(c => c.id === facture.client_id);
                      return (
                        <div key={facture.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <FileText className="w-5 h-5 text-blue-900" />
                              <span className="font-semibold text-slate-900">{facture.numero}</span>
                              {getStatutBadge(facture.statut)}
                            </div>
                            <div className="text-sm text-slate-600">
                              <p>Client: {client?.nom || 'Client inconnu'}</p>
                              <p>Date: {format(new Date(facture.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
                              <p className="font-semibold text-slate-900 mt-1">
                                Montant: {formatMontant(facture.montant_total)}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setPreviewDoc(facture);
                                setPreviewType('facture');
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Aperçu
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="devis">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Liste des devis</span>
                  <Button 
                    className="bg-gradient-to-r from-blue-900 to-blue-700"
                    onClick={() => {
                      setFormType('devis');
                      setShowForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nouveau devis
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {devis.length === 0 ? (
                  <p className="text-center text-slate-500 py-8">Aucun devis créé</p>
                ) : (
                  <div className="space-y-4">
                    {devis.map(devi => {
                      const client = clients.find(c => c.id === devi.client_id);
                      return (
                        <div key={devi.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <FileText className="w-5 h-5 text-blue-900" />
                              <span className="font-semibold text-slate-900">{devi.numero}</span>
                              {getStatutBadge(devi.statut)}
                            </div>
                            <div className="text-sm text-slate-600">
                              <p>Client: {client?.nom || 'Client inconnu'}</p>
                              <p>Date: {format(new Date(devi.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
                              <p className="font-semibold text-slate-900 mt-1">
                                Montant: {formatMontant(devi.montant_total)}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setPreviewDoc(devi);
                                setPreviewType('devis');
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Aperçu
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {showForm && (
        <DocumentForm
          type={formType}
          onClose={() => setShowForm(false)}
        />
      )}

      {previewDoc && (
        <DocumentPreview
          document={previewDoc}
          type={previewType}
          config={config}
          client={clients.find(c => c.id === previewDoc.client_id)}
          onClose={() => {
            setPreviewDoc(null);
            setPreviewType(null);
          }}
          onExport={handleExportHTML}
        />
      )}
    </div>
  );
}