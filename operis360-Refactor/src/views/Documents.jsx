'use client';

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Plus, Eye, Edit, Trash2, MessageCircle, ArrowRight, DollarSign, History, ExternalLink } from "lucide-react";
import WhatsAppIntegration from "../components/integrations/WhatsAppIntegration";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";
import DocumentForm from "../components/documents/DocumentForm";
import DocumentPreview from "../components/documents/DocumentPreview";
import DeleteConfirmModal from "../components/documents/DeleteConfirmModal";
import ConvertToFactureDialog from "../components/documents/ConvertToFactureDialog";
import EnregistrerPaiementDialog from "../components/factures/EnregistrerPaiementDialog";
import HistoriquePaiements from "../components/factures/HistoriquePaiements";
import NormaliserFactureDialog from "../components/factures/NormaliserFactureDialog";
import ConfirmerNormalisationDialog from "../components/factures/ConfirmerNormalisationDialog";
import FactureNormaliseePDF from "../components/factures/FactureNormaliseePDF";
import { toast } from "sonner";


export default function Documents() {
  const config = useAppConfig();
  console.log('📋 Configuration chargée:', config);
  const formatMontant = (montant) => formatCurrency(montant, config);
  const queryClient = useQueryClient();
  const { isDarkMode } = useTheme();

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState('facture');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewType, setPreviewType] = useState(null);
  const [editDoc, setEditDoc] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteDoc, setDeleteDoc] = useState(null);

  // Nouveaux states pour les dialogs
  const [convertDevis, setConvertDevis] = useState(null);
  const [paiementFacture, setPaiementFacture] = useState(null);
  const [historiqueFacture, setHistoriqueFacture] = useState(null);
  const [normaliserFacture, setNormaliserFacture] = useState(null);
  const [confirmerNormalisation, setConfirmerNormalisation] = useState(null);
  const [afficherFactureNormalisee, setAfficherFactureNormalisee] = useState(null);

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

  const { data: configEntreprise } = useQuery({
    queryKey: ['configuration'],
    queryFn: async () => {
      const response = await fetch('/api/configuration');
      if (!response.ok) throw new Error('Erreur chargement configuration');
      return response.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return base44.entities.Devis.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devis'] });
      toast.success('Devis supprimé avec succès');
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message || 'Impossible de supprimer ce devis'}`);
    }
  });

  const handleEdit = (doc, type) => {
    setEditDoc(doc);
    setFormType(type);
    setIsEdit(true);
    setShowForm(true);
  };

  const handleDeleteClick = (devis) => {
    if (devis.statut === 'Converti' || devis.facture_id) {
      toast.error('Impossible de supprimer un devis converti en facture');
      return;
    }
    setDeleteDoc(devis);
  };

  const handleDeleteConfirm = () => {
    if (deleteDoc) {
      deleteMutation.mutate(deleteDoc.id);
      setDeleteDoc(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDoc(null);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setEditDoc(null);
  };

  const getStatutBadge = (statut, type = 'devis') => {
    if (type === 'devis') {
      const config = {
        'En cours': { variant: 'default', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: '🔵' },
        'Converti': { variant: 'secondary', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: '✅' },
      };
      const cfg = config[statut] || { variant: 'default', color: '', icon: '' };
      return <Badge variant={cfg.variant} className={cfg.color}>{cfg.icon} {statut}</Badge>;
    } else {
      const config = {
        'Non payée': { variant: 'destructive', color: 'bg-red-100 text-red-800 border-red-200', icon: '🔴' },
        'Payée partiellement': { variant: 'warning', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: '🟠' },
        'Payée': { variant: 'success', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: '🟢' },
        'En retard': { variant: 'destructive', color: 'bg-red-100 text-red-800 border-red-200', icon: '⚠️' },
      };
      const cfg = config[statut] || { variant: 'default', color: '', icon: '' };
      return <Badge variant={cfg.variant} className={cfg.color}>{cfg.icon} {statut}</Badge>;
    }
  };

  if (loadingDevis || loadingFactures) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-blue-500' : 'border-blue-900'
        }`}></div>
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            Devis & Factures
          </h1>
          <p className={`transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Gérez vos devis et factures clients - 5 modèles professionnels disponibles
          </p>
        </div>

        <Tabs defaultValue="factures" className="space-y-6">
          <TabsList className={`border transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-slate-900/50 border-slate-700' 
              : 'bg-white border-slate-200'
          }`}>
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
                      setIsEdit(false);
                      setEditDoc(null);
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
                      const montantPaye = facture.montant_paye || 0;
                      const montantRestant = facture.montant_total - montantPaye;
                      const hasPaiements = facture.paiements && facture.paiements.length > 0;

                      return (
                        <div key={facture.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <FileText className="w-5 h-5 text-blue-900" />
                              <span className="font-semibold text-slate-900">{facture.numero}</span>
                              {getStatutBadge(facture.statut, 'facture')}
                              {facture.devis && (
                                <Badge variant="outline" className="text-xs bg-blue-50">
                                  📄 {facture.devis.numero}
                                </Badge>
                              )}
                              {facture.mecef_nim && (
                                <Badge className="text-xs bg-green-600 text-white hover:bg-green-700">
                                  ✓ Normalisée MeCef
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-slate-600">
                              <p>Client: {client?.nom || 'Client inconnu'}</p>
                              <p>Date: {format(new Date(facture.date_emission), 'dd/MM/yyyy', { locale: fr })}</p>
                              <div className="flex items-center gap-3 mt-1">
                                <p className="font-semibold text-slate-900">
                                  Total: {formatMontant(facture.montant_total)}
                                </p>
                                {montantPaye > 0 && (
                                  <>
                                    <span className="text-emerald-700">
                                      Payé: {formatMontant(montantPaye)}
                                    </span>
                                    {montantRestant > 0 && (
                                      <span className="text-orange-600 font-medium">
                                        Reste: {formatMontant(montantRestant)}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {facture.statut !== 'Payée' && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => setPaiementFacture(facture)}
                                className="bg-emerald-600 hover:bg-emerald-700"
                              >
                                <DollarSign className="w-4 h-4 mr-2" />
                                Paiement
                              </Button>
                            )}
                            {facture.statut === 'Payée' && !facture.mecef_nim && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => setNormaliserFacture(facture)}
                                className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
                              >
                                <FileText className="w-4 h-4 mr-2" />
                                Normaliser cette facture
                              </Button>
                            )}
                            {facture.mecef_nim && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={async () => {
                                  // Charger la facture complète
                                  const response = await fetch(`/api/factures/${facture.id}`);
                                  if (response.ok) {
                                    const factureComplete = await response.json();
                                    const clientFacture = clients.find(c => c.id === facture.client_id);
                                    
                                    // Parser la réponse MeCef si disponible
                                    let mecefResponse = {};
                                    if (factureComplete.mecef_response_json) {
                                      try {
                                        mecefResponse = JSON.parse(factureComplete.mecef_response_json);
                                      } catch (e) {
                                        console.error('Erreur parsing mecef_response_json:', e);
                                      }
                                    }
                                    
                                    setAfficherFactureNormalisee({
                                      facture: factureComplete,
                                      client: clientFacture,
                                      normalisation: {
                                        nim: factureComplete.mecef_nim,
                                        codeMECeFDGI: factureComplete.mecef_code,
                                        qrCode: factureComplete.mecef_qr_code,
                                        counters: factureComplete.mecef_counters,
                                        dateTime: factureComplete.mecef_date_time,
                                        ...mecefResponse,
                                      },
                                    });
                                  }
                                }}
                                className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
                              >
                                <FileText className="w-4 h-4 mr-2" />
                                Voir facture normalisée
                              </Button>
                            )}
                            {hasPaiements && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setHistoriqueFacture(facture)}
                              >
                                <History className="w-4 h-4 mr-2" />
                                Historique
                              </Button>
                            )}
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
                            {facture.devis && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const devisSource = devis.find(d => d.id === facture.devis.id);
                                  if (devisSource) {
                                    setPreviewDoc(devisSource);
                                    setPreviewType('devis');
                                  }
                                }}
                                title="Voir le devis source"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                            )}
                            <WhatsAppIntegration
                              client={client}
                              facture={facture}
                              entrepriseNom={config?.nom_entreprise}
                            />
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
                      setIsEdit(false);
                      setEditDoc(null);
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
                      const isConverti = devi.statut === 'Converti' || devi.facture_id;

                      return (
                        <div key={devi.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <FileText className="w-5 h-5 text-blue-900" />
                              <span className="font-semibold text-slate-900">{devi.numero}</span>
                              {getStatutBadge(devi.statut, 'devis')}
                              {devi.facture && (
                                <Badge variant="outline" className="text-xs bg-emerald-50">
                                  → {devi.facture.numero}
                                </Badge>
                              )}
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
                            {!isConverti && (
                              <>
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => setConvertDevis(devi)}
                                  className="bg-blue-900 hover:bg-blue-800"
                                >
                                  <ArrowRight className="w-4 h-4 mr-2" />
                                  Convertir
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(devi, 'devis')}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Modifier
                                </Button>
                              </>
                            )}
                            {isConverti && devi.facture && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const factureSource = factures.find(f => f.id === devi.facture.id);
                                  if (factureSource) {
                                    setPreviewDoc(factureSource);
                                    setPreviewType('facture');
                                  }
                                }}
                              >
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Voir facture
                              </Button>
                            )}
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
                            <WhatsAppIntegration
                              client={client}
                              devis={devi}
                              entrepriseNom={config?.nom_entreprise}
                            />
                            {!isConverti && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteClick(devi)}
                                disabled={deleteMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                              </Button>
                            )}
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
          onClose={handleCloseForm}
          document={isEdit ? editDoc : null}
          isEdit={isEdit}
        />
      )}

      {previewDoc && config && (
        <DocumentPreview
          document={previewDoc}
          type={previewType}
          config={config}
          client={clients.find(c => c.id === previewDoc.client_id)}
          onClose={() => {
            setPreviewDoc(null);
            setPreviewType(null);
          }}
        />
      )}

      {deleteDoc && (
        <DeleteConfirmModal
          devis={deleteDoc}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          isDeleting={deleteMutation.isPending}
        />
      )}

      {convertDevis && (
        <ConvertToFactureDialog
          devis={convertDevis}
          client={clients.find(c => c.id === convertDevis.client_id)}
          onClose={() => setConvertDevis(null)}
          onSuccess={() => {
            setConvertDevis(null);
          }}
        />
      )}

      {paiementFacture && (
        <EnregistrerPaiementDialog
          facture={paiementFacture}
          onClose={() => setPaiementFacture(null)}
          onSuccess={() => {
            setPaiementFacture(null);
          }}
        />
      )}

      {historiqueFacture && (
        <HistoriquePaiements
          facture={historiqueFacture}
          onClose={() => setHistoriqueFacture(null)}
        />
      )}

      {normaliserFacture && (
        <NormaliserFactureDialog
          facture={normaliserFacture}
          client={clients.find(c => c.id === normaliserFacture.client_id)}
          onClose={() => setNormaliserFacture(null)}
          onConfirmationNeeded={(data) => {
            setConfirmerNormalisation({
              facture: normaliserFacture,
              client: clients.find(c => c.id === normaliserFacture.client_id),
              uid: data.uid,
              mecefData: data.mecefData,
            });
            setNormaliserFacture(null);
          }}
        />
      )}

      {confirmerNormalisation && (
        <ConfirmerNormalisationDialog
          facture={confirmerNormalisation.facture}
          client={confirmerNormalisation.client}
          uid={confirmerNormalisation.uid}
          mecefData={confirmerNormalisation.mecefData}
          onClose={() => setConfirmerNormalisation(null)}
          onSuccess={async (data) => {
            setConfirmerNormalisation(null);
            
            // Recharger la facture avec les données MeCef mises à jour
            const factureResponse = await fetch(`/api/factures/${data.facture_id}`);
            if (factureResponse.ok) {
              const factureComplete = await factureResponse.json();
              
              setAfficherFactureNormalisee({
                facture: factureComplete,
                client: confirmerNormalisation.client,
                normalisation: {
                  nim: data.nim,
                  codeMECeFDGI: data.codeMECeFDGI,
                  qrCode: data.qrCode,
                  counters: data.counters,
                  dateTime: data.dateTime,
                  ...confirmerNormalisation.mecefData,
                },
              });
            }
          }}
        />
      )}

      {afficherFactureNormalisee && (
        <FactureNormaliseePDF
          facture={afficherFactureNormalisee.facture}
          client={afficherFactureNormalisee.client}
          normalisation={afficherFactureNormalisee.normalisation}
          config_entreprise={configEntreprise}
          onClose={() => setAfficherFactureNormalisee(null)}
        />
      )}
    </div>
  );
}