'use client';

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Package, 
  Users, 
  Truck,
  Receipt,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Loader2
} from 'lucide-react';

import ImportManager from "../components/import/ImportManager";
import ExportManager from "../components/export/ExportManager";
import { exportEntity, EXPORT_CONFIGS } from "@/utils/exportUtils";

const ENTITY_ICONS = {
  produits: Package,
  clients: Users,
  fournisseurs: Truck,
  factures: Receipt,
  depenses: CreditCard,
};

const ENTITY_LABELS = {
  produits: 'Produits',
  clients: 'Clients',
  fournisseurs: 'Fournisseurs',
  factures: 'Factures',
  depenses: 'Depenses',
};

export default function ImportExport() {
  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();
  
  const [activeTab, setActiveTab] = useState("export");
  const [showImportManager, setShowImportManager] = useState(false);
  const [showExportManager, setShowExportManager] = useState(false);
  const [isExporting, setIsExporting] = useState('');
  const [exportSuccess, setExportSuccess] = useState('');

  // Fonction pour recuperer les donnees a exporter
  const fetchDataForExport = async (entityType) => {
    const response = await fetch(`/api/${entityType}`);
    if (!response.ok) throw new Error('Erreur recuperation donnees');
    return response.json();
  };

  // Export rapide direct
  const handleQuickExport = async (entityType, format = 'csv') => {
    setIsExporting(entityType);
    try {
      const data = await fetchDataForExport(entityType);
      await exportEntity(entityType, data, format);
      setExportSuccess(entityType);
      setTimeout(() => setExportSuccess(''), 3000);
    } catch (error) {
      console.error('Erreur export:', error);
      alert('Erreur lors de l\'export');
    } finally {
      setIsExporting('');
    }
  };

  // Fonction d'import
  const handleImport = async (entityType, data) => {
    const response = await fetch(`/api/${entityType}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erreur import');
    }
    
    return response.json();
  };

  return (
    <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              Import / Export
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Importez et exportez vos donnees en masse
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className={`border transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-slate-900/50 border-slate-700' 
              : 'bg-white border-slate-200'
          }`}>
            <TabsTrigger value="export" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Exporter
            </TabsTrigger>
            <TabsTrigger value="import" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Importer
            </TabsTrigger>
          </TabsList>

          {/* Onglet Export */}
          <TabsContent value="export" className="space-y-6 mt-6">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export rapide
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 mb-6">
                  Selectionnez le type de donnees a exporter et le format souhaite.
                </p>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(ENTITY_LABELS).map(([key, label]) => {
                    const Icon = ENTITY_ICONS[key];
                    const isLoading = isExporting === key;
                    const isSuccess = exportSuccess === key;

                    return (
                      <Card key={key} className="border border-slate-200 hover:border-blue-300 transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <Icon className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold">{label}</h3>
                              {isSuccess && (
                                <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Exporte !
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => handleQuickExport(key, 'csv')}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <FileText className="w-4 h-4 mr-1" />
                                  CSV
                                </>
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => handleQuickExport(key, 'xlsx')}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <FileSpreadsheet className="w-4 h-4 mr-1" />
                                  Excel
                                </>
                              )}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                <div className="mt-6 pt-6 border-t">
                  <Button
                    onClick={() => setShowExportManager(true)}
                    className="bg-gradient-to-r from-blue-900 to-blue-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export avance (choix colonnes)
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Informations sur les exports */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <FileText className="w-8 h-8 text-emerald-600" />
                    <div>
                      <h3 className="font-semibold">Format CSV</h3>
                      <p className="text-sm text-slate-500">Comma Separated Values</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 space-y-1">
                    <li>Compatible avec tous les tableurs</li>
                    <li>Leger et rapide a telecharger</li>
                    <li>Ideal pour reimporter dans d'autres systemes</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
                    <div>
                      <h3 className="font-semibold">Format Excel (XLSX)</h3>
                      <p className="text-sm text-slate-500">Microsoft Excel</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 space-y-1">
                    <li>Formatage avance des colonnes</li>
                    <li>Support des formules</li>
                    <li>Ideal pour l'analyse dans Excel</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Onglet Import */}
          <TabsContent value="import" className="space-y-6 mt-6">
            {!showImportManager ? (
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Import de donnees
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <FileSpreadsheet className="w-10 h-10 text-blue-900" />
                    </div>
                    
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                      Importez vos donnees en masse
                    </h3>
                    <p className="text-slate-600 mb-6 max-w-md mx-auto">
                      Importez des produits, clients ou fournisseurs depuis un fichier CSV.
                      L'assistant vous guidera etape par etape.
                    </p>

                    <Button
                      onClick={() => setShowImportManager(true)}
                      className="bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600 px-8 py-6 text-lg rounded-xl"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Demarrer l'import
                    </Button>

                    <div className="mt-8 grid md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <Package className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <p className="font-medium">Produits</p>
                        <p className="text-xs text-slate-500">Catalogue complet</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <Users className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                        <p className="font-medium">Clients</p>
                        <p className="text-xs text-slate-500">Base clients</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <Truck className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                        <p className="font-medium">Fournisseurs</p>
                        <p className="text-xs text-slate-500">Annuaire fournisseurs</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <ImportManager 
                onImport={handleImport}
                onClose={() => setShowImportManager(false)}
              />
            )}
          </TabsContent>
        </Tabs>

        {/* Export Manager Dialog */}
        <ExportManager
          open={showExportManager}
          onOpenChange={setShowExportManager}
          availableEntities={Object.keys(ENTITY_LABELS)}
          dataFetcher={fetchDataForExport}
        />
      </div>
    </div>
  );
}

