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
  Users,
  BarChart3,
  Eye,
  Filter,
  FileSpreadsheet
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency, useAppConfig } from '../components/utils/CurrencyFormatter';
import { toast } from 'sonner';

export default function HistoriqueMeCef() {
  const { isDarkMode } = useTheme();
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant || 0, config);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('all'); // all, month, week

  // Charger les données de l'historique
  const { data, isLoading, error } = useQuery({
    queryKey: ['mecef-historique'],
    queryFn: async () => {
      const response = await fetch('/api/mecef/historique');
      if (!response.ok) throw new Error('Erreur chargement historique');
      return response.json();
    },
  });

  // Filtrer les factures selon la recherche et la période
  const facturesFiltrees = React.useMemo(() => {
    if (!data?.factures) return [];
    
    let filtered = data.factures;

    // Filtre par recherche (NIM, numéro, client)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(f => 
        f.mecef_nim?.toLowerCase().includes(term) ||
        f.numero?.toLowerCase().includes(term) ||
        f.client_nom?.toLowerCase().includes(term)
      );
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
      toast.error('Aucune facture à exporter');
      return;
    }

    const headers = ['N° Facture', 'NIM', 'Client', 'IFU Client', 'Date Émission', 'Date Normalisation', 'Montant', 'Code MeCef'];
    const rows = facturesFiltrees.map(f => [
      f.numero,
      f.mecef_nim || '',
      f.client_nom,
      f.client_ifu || '',
      f.date_emission ? format(new Date(f.date_emission), 'dd/MM/yyyy') : '',
      f.mecef_normalized_at ? format(new Date(f.mecef_normalized_at), 'dd/MM/yyyy HH:mm') : '',
      f.montant_total,
      f.mecef_code || '',
    ]);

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
  const graphique = data?.graphique || [];
  const topClients = data?.topClients || [];

  return (
    <div className={`min-h-screen p-6 transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-900' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* En-tête */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              📊 Historique MeCef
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
                    Total Normalisées
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {stats.total || 0}
                  </p>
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

        {/* Graphique + Top Clients */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Graphique des normalisations par mois */}
          <Card className={`lg:col-span-2 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>
                  Normalisations par mois (12 derniers mois)
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {graphique.length > 0 ? (
                <div className="space-y-3">
                  {graphique.map((item, index) => {
                    const maxCount = Math.max(...graphique.map(g => g.count));
                    const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                    
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <span className={`text-xs w-16 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                          {item.label}
                        </span>
                        <div className="flex-1 h-8 bg-slate-100 dark:bg-slate-700 rounded overflow-hidden relative">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500 flex items-center justify-end pr-2"
                            style={{ width: `${percentage}%` }}
                          >
                            {item.count > 0 && (
                              <span className="text-xs font-semibold text-white">{item.count}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Aucune donnée pour le graphique
                </p>
              )}
            </CardContent>
          </Card>

          {/* Top 5 Clients */}
          <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>
                  Top 5 Clients
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topClients.length > 0 ? (
                <div className="space-y-3">
                  {topClients.map((client, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg ${
                        isDarkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-semibold text-sm ${
                          isDarkMode ? 'text-white' : 'text-slate-900'
                        }`}>
                          {client.nom}
                        </span>
                        <Badge className="bg-green-600 text-white">
                          {client.count}
                        </Badge>
                      </div>
                      <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {formatMontant(client.montant)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`text-center py-8 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Aucun client
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tableau des factures */}
        <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className={isDarkMode ? 'text-white' : 'text-slate-900'}>
                Liste des factures normalisées ({facturesFiltrees.length})
              </CardTitle>
            </div>
            
            {/* Filtres et recherche */}
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Rechercher par NIM, n° facture ou client..."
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
                  Aucune facture normalisée trouvée
                </p>
                <p className={`text-sm mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {searchTerm ? 'Essayez de modifier votre recherche' : 'Normalisez votre première facture !'}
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
                    {facturesFiltrees.map((facture) => (
                      <tr 
                        key={facture.id}
                        className={`border-b transition-colors ${
                          isDarkMode 
                            ? 'border-slate-700 hover:bg-slate-700/50' 
                            : 'border-slate-100 hover:bg-slate-50'
                        }`}
                      >
                        <td className={`py-3 px-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                          <span className="font-semibold">{facture.numero}</span>
                        </td>
                        <td className="py-3 px-4">
                          <code className={`text-xs font-mono px-2 py-1 rounded ${
                            isDarkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
                          }`}>
                            {facture.mecef_nim}
                          </code>
                        </td>
                        <td className={`py-3 px-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {facture.client_nom}
                        </td>
                        <td className={`py-3 px-4 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                          {facture.mecef_normalized_at 
                            ? format(new Date(facture.mecef_normalized_at), 'dd/MM/yyyy HH:mm', { locale: fr })
                            : '-'
                          }
                        </td>
                        <td className={`py-3 px-4 text-right font-semibold ${
                          isDarkMode ? 'text-white' : 'text-slate-900'
                        }`}>
                          {formatMontant(facture.montant_total)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              // TODO: Ouvrir le dialog de facture normalisée
                              toast.info('Fonctionnalité à venir');
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
