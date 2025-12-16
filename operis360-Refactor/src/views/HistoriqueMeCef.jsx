'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Search, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Eye,
  Filter,
  FileSpreadsheet,
  Loader2,
  FileX,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../components/utils/CurrencyFormatter';
import { toast } from 'sonner';
import FactureNormaliseePDF from '../components/factures/FactureNormaliseePDF';
import NormaliserAvoirDialog from '../components/avoirs/NormaliserAvoirDialog';
import ConfirmerAvoirDialog from '../components/avoirs/ConfirmerAvoirDialog';
import AvoirPDF from '../components/avoirs/AvoirPDF';
import SupprimerMecefDialog from '../components/mecef/SupprimerMecefDialog';

export default function HistoriqueMeCef() {
  const { isDarkMode } = useTheme();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('all'); // all, month, week
  const [afficherFactureNormalisee, setAfficherFactureNormalisee] = useState(null);
  const [loadingFactureId, setLoadingFactureId] = useState(null);
  const [loadingAvoirFactureId, setLoadingAvoirFactureId] = useState(null);
  const [afficherAvoir, setAfficherAvoir] = useState(null); // { avoir, facture, client }
  
  // États pour la création d'avoir normalisé (2 étapes)
  const [normaliserAvoir, setNormaliserAvoir] = useState(null); // Étape 1
  const [confirmerAvoir, setConfirmerAvoir] = useState(null); // Étape 2

  // État pour la suppression
  const [supprimerDocument, setSupprimerDocument] = useState(null); // { document, type: 'facture' | 'avoir' }

  // Charger les données de l'historique
  const { data, isLoading, error } = useQuery({
    queryKey: ['mecef-historique'],
    queryFn: async () => {
      const response = await fetch('/api/mecef/historique');
      if (!response.ok) throw new Error('Erreur chargement historique');
      return response.json();
    },
  });

  // Charger la configuration de l'entreprise
  const { data: configEntreprise } = useQuery({
    queryKey: ['configuration'],
    queryFn: async () => {
      const response = await fetch('/api/configuration');
      if (!response.ok) throw new Error('Erreur chargement configuration');
      return response.json();
    },
  });

  // Filtrer les documents (factures et avoirs) selon la recherche et la période
  const facturesFiltrees = React.useMemo(() => {
    if (!data?.factures) return [];
    
    let filtered = data.factures;

    // Filtre par recherche (NIM, numéro, client, motif)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(doc => {
        // Recherche commune
        const matchBase = 
          doc.numero?.toLowerCase().includes(term) ||
          doc.client_nom?.toLowerCase().includes(term);
        
        // Recherche spécifique aux factures
        if (doc.type === 'facture') {
          return matchBase || doc.mecef_nim?.toLowerCase().includes(term);
        }
        
        // Recherche spécifique aux avoirs
        if (doc.type === 'avoir') {
          return matchBase || 
            doc.motif?.toLowerCase().includes(term) ||
            doc.facture_numero?.toLowerCase().includes(term) ||
            doc.mecef_nim?.toLowerCase().includes(term) ||
            doc.facture_mecef_nim?.toLowerCase().includes(term);
        }
        
        return matchBase;
      });
    }

    // Filtre par période
    if (selectedPeriod !== 'all') {
      const now = new Date();
      const limite = new Date();
      
      if (selectedPeriod === 'week') {
        limite.setDate(now.getDate() - 7);
      } else if (selectedPeriod === 'month') {
        limite.setMonth(now.getMonth() - 1);
      }
      
      filtered = filtered.filter(f => 
        f.mecef_normalized_at && new Date(f.mecef_normalized_at) >= limite
      );
    }

    return filtered;
  }, [data?.factures, searchTerm, selectedPeriod]);

  // Export Excel (simple CSV)
  const handleExportExcel = () => {
    if (!facturesFiltrees.length) {
      toast.error('Aucun document à exporter');
      return;
    }

    const headers = ['Type', 'N° Document', 'NIM / Référence', 'Client', 'IFU Client', 'Date', 'Montant', 'Code MeCef / Motif'];
    const rows = facturesFiltrees.map(doc => {
      const isAvoir = doc.type === 'avoir';
      return [
        isAvoir ? 'AVOIR' : 'FACTURE',
        doc.numero,
        isAvoir ? (doc.facture_mecef_nim || '') : (doc.mecef_nim || ''),
        doc.client_nom,
        doc.client_ifu || '',
        doc.date_emission ? format(new Date(doc.date_emission), 'dd/MM/yyyy') : '',
        doc.montant_total,
        isAvoir ? (doc.motif || '') : (doc.mecef_code || ''),
      ];
    });

    const csv = [headers, ...rows].map(row => row.join(';')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historique_mecef_${format(new Date(), 'yyyyMMdd')}.csv`;
    link.click();
    
    toast.success('Export Excel terminé !');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-red-600">Erreur de chargement : {error.message}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className={`min-h-screen p-6 transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-900' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* En-tête */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              Historique MeCef
            </h1>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Factures normalisées par la DGI Bénin
            </p>
          </div>
          <Button
            onClick={handleExportExcel}
            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Exporter Excel
          </Button>
        </div>

        {/* Cartes de statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total normalisées */}
          <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Documents Normalisés
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {stats.total || 0}
                  </p>
                  {stats.totalAvoirs > 0 && (
                    <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                      dont {stats.totalAvoirs} avoir{stats.totalAvoirs > 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ce mois */}
          <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Ce Mois
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {stats.ceMois || 0}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cette semaine */}
          <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Cette Semaine
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {stats.cetteSemaine || 0}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Montant total */}
          <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Montant Total
                  </p>
                  <p className={`text-2xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {formatMontant(stats.montantTotal || 0)}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tableau des factures */}
        <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className={isDarkMode ? 'text-white' : 'text-slate-900'}>
                Documents normalisés ({facturesFiltrees.length})
              </CardTitle>
            </div>
            
            {/* Filtres et recherche */}
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Rechercher par NIM, n° document, client ou motif..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant={selectedPeriod === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPeriod('all')}
                >
                  Tout
                </Button>
                <Button
                  variant={selectedPeriod === 'month' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPeriod('month')}
                >
                  Ce mois
                </Button>
                <Button
                  variant={selectedPeriod === 'week' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPeriod('week')}
                >
                  Cette semaine
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {facturesFiltrees.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                <p className={`text-lg font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  Aucun document trouvé
                </p>
                <p className={`text-sm mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {searchTerm ? 'Essayez de modifier votre recherche' : 'Normalisez votre première facture pour commencer !'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={`border-b ${
                      isDarkMode ? 'border-slate-700' : 'border-slate-200'
                    }`}>
                      <th className={`text-left py-3 px-4 text-sm font-semibold ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        N° Facture
                      </th>
                      <th className={`text-left py-3 px-4 text-sm font-semibold ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        NIM
                      </th>
                      <th className={`text-left py-3 px-4 text-sm font-semibold ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        Client
                      </th>
                      <th className={`text-left py-3 px-4 text-sm font-semibold ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        Date Normalisation
                      </th>
                      <th className={`text-right py-3 px-4 text-sm font-semibold ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        Montant
                      </th>
                      <th className={`text-center py-3 px-4 text-sm font-semibold ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {facturesFiltrees.map((document) => {
                      const isAvoir = document.type === 'avoir';
                      return (
                        <tr 
                          key={`${document.type}-${document.id}`}
                          className={`border-b transition-colors ${
                            isDarkMode 
                              ? 'border-slate-700 hover:bg-slate-700/50' 
                              : 'border-slate-100 hover:bg-slate-50'
                          }`}
                        >
                          <td className={`py-3 px-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{document.numero}</span>
                              {isAvoir && (
                                <Badge variant="outline" className="text-xs bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-900/30 dark:text-orange-400">
                                  AVOIR
                                </Badge>
                              )}
                              {!isAvoir && document.has_avoir && (
                                <Badge variant="outline" className="text-xs bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400">
                                  AVOIR CRÉÉ
                                </Badge>
                              )}
                            </div>
                            {isAvoir && document.facture_numero && (
                              <div className="text-xs text-slate-500 mt-1">
                                Facture: {document.facture_numero}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {isAvoir ? (
                              document.mecef_nim ? (
                                <code className={`text-xs font-mono px-2 py-1 rounded ${
                                  isDarkMode ? 'bg-orange-900/30 text-orange-400' : 'bg-orange-100 text-orange-700'
                                }`}>
                                  {document.mecef_nim}
                                </code>
                              ) : (
                                <span className="text-xs text-slate-400">-</span>
                              )
                            ) : (
                              <code className={`text-xs font-mono px-2 py-1 rounded ${
                                isDarkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
                              }`}>
                                {document.mecef_nim}
                              </code>
                            )}
                          </td>
                          <td className={`py-3 px-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            {document.client_nom}
                            {isAvoir && document.motif && (
                              <div className="text-xs text-slate-500 mt-1 line-clamp-1" title={document.motif}>
                                {document.motif}
                              </div>
                            )}
                          </td>
                          <td className={`py-3 px-4 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            {document.mecef_normalized_at 
                              ? format(new Date(document.mecef_normalized_at), 'dd/MM/yyyy HH:mm', { locale: fr })
                              : '-'
                            }
                          </td>
                          <td className={`py-3 px-4 text-right font-semibold ${
                            isAvoir 
                              ? 'text-orange-600 dark:text-orange-400' 
                              : (isDarkMode ? 'text-white' : 'text-slate-900')
                          }`}>
                            {formatMontant(document.montant_total)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-2">
                              {/* Voir facture - seulement pour les factures */}
                              {!isAvoir && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={loadingFactureId === document.id}
                                  onClick={async () => {
                                    try {
                                      setLoadingFactureId(document.id);
                                      
                                      // Charger la facture complète avec le client
                                      const response = await fetch(`/api/factures/${document.id}`);
                                      if (response.ok) {
                                        const factureComplete = await response.json();
                                        
                                        // Parser les données MeCef complètes depuis mecef_response_json
                                        let mecefData = {};
                                        console.log('🔍 mecef_response_json brut:', factureComplete.mecef_response_json);
                                        
                                        if (factureComplete.mecef_response_json) {
                                          try {
                                            mecefData = typeof factureComplete.mecef_response_json === 'string'
                                              ? JSON.parse(factureComplete.mecef_response_json)
                                              : factureComplete.mecef_response_json;
                                            console.log('✅ mecefData parsé:', mecefData);
                                            console.log('   └─ TVA B (tb):', mecefData.tb);
                                            console.log('   └─ HT B (tab):', mecefData.tab);
                                            console.log('   └─ Total:', mecefData.total);
                                          } catch (e) {
                                            console.error('❌ Erreur parsing mecef_response_json:', e);
                                          }
                                        } else {
                                          console.warn('⚠️ mecef_response_json est vide ou null');
                                        }
                                        
                                        const normalisationData = {
                                          nim: factureComplete.mecef_nim,
                                          codeMECeFDGI: factureComplete.mecef_code,
                                          qrCode: factureComplete.mecef_qr_code,
                                          counters: factureComplete.mecef_counters,
                                          dateTime: factureComplete.mecef_date_time,
                                          // Ajouter toutes les données MeCef pour les calculs de TVA
                                          ...mecefData,
                                        };
                                        
                                        console.log('📊 Objet normalisation final:', normalisationData);
                                        
                                        setAfficherFactureNormalisee({
                                          facture: factureComplete,
                                          client: factureComplete.client,
                                          normalisation: normalisationData,
                                        });
                                      } else {
                                        toast.error('Erreur lors du chargement de la facture');
                                      }
                                    } catch (error) {
                                      console.error('Erreur:', error);
                                      toast.error('Erreur lors du chargement de la facture');
                                    } finally {
                                      setLoadingFactureId(null);
                                    }
                                  }}
                                  title="Voir la facture normalisée"
                                >
                                  {loadingFactureId === document.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Eye className="w-4 h-4" />
                                  )}
                                </Button>
                              )}

                              {/* Créer un avoir - seulement pour les factures sans avoir */}
                              {!isAvoir && !document.has_avoir && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={loadingAvoirFactureId === document.id}
                                  onClick={async () => {
                                    try {
                                      setLoadingAvoirFactureId(document.id);
                                      
                                      // Charger la facture complète avec le client
                                      const response = await fetch(`/api/factures/${document.id}`);
                                      
                                      if (!response.ok) {
                                        throw new Error(`Erreur HTTP: ${response.status}`);
                                      }
                                      
                                      const factureComplete = await response.json();
                                      
                                      // Vérifier que la facture a un client
                                      if (!factureComplete.client) {
                                        toast.error('Le client de la facture est introuvable');
                                        return;
                                      }
                                      
                                      console.log('Facture chargée:', factureComplete);
                                      
                                      setNormaliserAvoir({
                                        facture: factureComplete,
                                        client: factureComplete.client,
                                      });
                                      
                                    } catch (error) {
                                      console.error('Erreur chargement facture:', error);
                                      toast.error('Erreur lors du chargement de la facture');
                                    } finally {
                                      setLoadingAvoirFactureId(null);
                                    }
                                  }}
                                  title="Créer un avoir"
                                  className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                                >
                                  {loadingAvoirFactureId === document.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <FileX className="w-4 h-4" />
                                  )}
                                </Button>
                              )}

                              {/* Voir avoir - pour les avoirs */}
                              {isAvoir && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={loadingFactureId === document.id}
                                  onClick={async () => {
                                    try {
                                      setLoadingFactureId(document.id);
                                      
                                      // Charger l'avoir complet avec le client et la facture
                                      const response = await fetch(`/api/avoirs/${document.id}`);
                                      if (response.ok) {
                                        const avoirComplet = await response.json();
                                        
                                        setAfficherAvoir({
                                          avoir: avoirComplet,
                                          facture: avoirComplet.facture,
                                          client: avoirComplet.client,
                                        });
                                      } else {
                                        toast.error('Erreur lors du chargement de l\'avoir');
                                      }
                                    } catch (error) {
                                      console.error('Erreur:', error);
                                      toast.error('Erreur lors du chargement de l\'avoir');
                                    } finally {
                                      setLoadingFactureId(null);
                                    }
                                  }}
                                  title="Voir l'avoir"
                                  className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                                >
                                  {loadingFactureId === document.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Eye className="w-4 h-4" />
                                  )}
                                </Button>
                              )}

                              {/* Supprimer - pour tous les documents */}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSupprimerDocument({
                                    document: {
                                      ...document,
                                      has_avoir: !isAvoir && document.has_avoir,
                                    },
                                    type: isAvoir ? 'avoir' : 'facture',
                                  });
                                }}
                                title={isAvoir ? 'Supprimer la normalisation MeCef de l\'avoir' : 'Supprimer la normalisation MeCef de la facture'}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* Dialog de facture normalisée */}
      {afficherFactureNormalisee && (
        <FactureNormaliseePDF
          facture={afficherFactureNormalisee.facture}
          client={afficherFactureNormalisee.client}
          normalisation={afficherFactureNormalisee.normalisation}
          config_entreprise={configEntreprise?.[0]}
          onClose={() => setAfficherFactureNormalisee(null)}
        />
      )}

      {/* Étape 1 : Normaliser l'avoir avec MeCef */}
      {normaliserAvoir && (
        <NormaliserAvoirDialog
          facture={normaliserAvoir.facture}
          client={normaliserAvoir.client}
          onClose={() => setNormaliserAvoir(null)}
          onConfirmationNeeded={(data) => {
            setConfirmerAvoir(data);
            setNormaliserAvoir(null);
          }}
        />
      )}

      {/* Étape 2 : Confirmer et créer l'avoir */}
      {confirmerAvoir && (
        <ConfirmerAvoirDialog
          facture={confirmerAvoir.facture}
          client={confirmerAvoir.client}
          uid={confirmerAvoir.uid}
          mecefData={confirmerAvoir.mecefData}
          avoirData={confirmerAvoir.avoirData}
          onClose={() => setConfirmerAvoir(null)}
          onSuccess={(data) => {
            setConfirmerAvoir(null);
            // Afficher l'avoir créé
            setAfficherAvoir({
              avoir: data.avoir,
              facture: data.avoir.facture,
              client: data.avoir.client,
              configEntreprise: null, // Sera chargé si nécessaire
            });
          }}
        />
      )}

      {/* Dialog d'affichage d'avoir */}
      {afficherAvoir && (
        <AvoirPDF
          avoir={afficherAvoir.avoir}
          facture={afficherAvoir.facture}
          client={afficherAvoir.client}
          config_entreprise={configEntreprise?.[0]}
          onClose={() => setAfficherAvoir(null)}
        />
      )}

      {/* Dialog de suppression */}
      <SupprimerMecefDialog
        open={!!supprimerDocument}
        onClose={() => setSupprimerDocument(null)}
        document={supprimerDocument?.document}
        type={supprimerDocument?.type}
        onSuccess={() => {
          // Le queryClient.invalidateQueries est déjà géré dans le dialog
          setSupprimerDocument(null);
        }}
      />
    </div>
  );
}

