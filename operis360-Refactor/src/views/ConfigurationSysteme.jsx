'use client';

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Settings, 
  Save, 
  FileText, 
  Shield, 
  CheckCircle2, 
  AlertCircle,
  Loader2 
} from "lucide-react";
import { toast } from "sonner";

export default function ConfigurationSysteme() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  // Vérifier si l'utilisateur est admin
  if (user?.role !== 'admin') {
    return (
      <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <Card className="max-w-2xl mx-auto mt-20">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-600 mb-2">Accès refusé</h2>
            <p className="text-slate-600">
              Vous devez être administrateur pour accéder à cette page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // État pour MeCef
  const [mecefConfig, setMecefConfig] = useState({
    mode: 'TEST',
    ifu: '',
    api_key: '',
    company_name: '',
    address: '',
  });

  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);

  // Charger la configuration MeCef
  const { data: mecefData, isLoading: loadingMecef } = useQuery({
    queryKey: ['mecef-config'],
    queryFn: async () => {
      const response = await fetch('/api/configuration/mecef');
      if (!response.ok) throw new Error('Erreur lors du chargement');
      return response.json();
    },
  });

  useEffect(() => {
    if (mecefData) {
      setMecefConfig(prev => ({
        ...prev,
        ...mecefData,
      }));
    }
  }, [mecefData]);

  // Mutation pour sauvegarder la configuration MeCef
  const saveMecefMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/configuration/mecef', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Erreur lors de la sauvegarde');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mecef-config'] });
      toast.success("Configuration MeCef enregistrée avec succès");
    },
    onError: (error) => {
      toast.error("Erreur lors de l'enregistrement: " + error.message);
    }
  });

  const handleSaveMecef = (e) => {
    e.preventDefault();
    saveMecefMutation.mutate(mecefConfig);
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionStatus(null);

    try {
      const response = await fetch('/api/mecef/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: mecefConfig.mode,
          api_key: mecefConfig.api_key,
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        setConnectionStatus({ success: true, message: 'Connexion réussie !' });
        toast.success("Connexion à l'API MeCef réussie");
      } else {
        setConnectionStatus({ 
          success: false, 
          message: result.error || 'Échec de la connexion' 
        });
        toast.error("Échec de la connexion à l'API MeCef");
      }
    } catch (error) {
      setConnectionStatus({ 
        success: false, 
        message: 'Erreur réseau: ' + error.message 
      });
      toast.error("Erreur réseau");
    } finally {
      setTestingConnection(false);
    }
  };

  if (loadingMecef) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <Loader2 className={`w-12 h-12 animate-spin transition-colors duration-300 ${
          isDarkMode ? 'text-blue-500' : 'text-blue-900'
        }`} />
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            Configuration Système
          </h1>
          <p className={`transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Paramètres avancés et intégrations système
          </p>
        </div>

        {/* Onglets */}
        <Tabs defaultValue="mecef" className="w-full">
          <TabsList className={`grid w-full grid-cols-2 ${
            isDarkMode ? 'bg-slate-800' : 'bg-white'
          }`}>
            <TabsTrigger value="mecef" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              MeCef Bénin
            </TabsTrigger>
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Général
            </TabsTrigger>
          </TabsList>

          {/* Onglet MeCef */}
          <TabsContent value="mecef" className="space-y-6 mt-6">
            <Card className={`border-none shadow-lg transition-colors duration-300 ${
              isDarkMode ? 'bg-slate-800/50' : 'bg-white'
            }`}>
              <CardHeader className="bg-gradient-to-r from-green-600 to-green-500 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6" />
                  Configuration MeCef Bénin
                </CardTitle>
                <CardDescription className="text-green-50">
                  Intégration avec le système de facturation normalisée de la DGI Bénin
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-6 space-y-6">
                {/* Information importante */}
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <strong>Important :</strong> Cette configuration nécessite un compte e-MCF 
                    auprès de la Direction Générale des Impôts du Bénin.
                  </AlertDescription>
                </Alert>

                <form onSubmit={handleSaveMecef} className="space-y-6">
                  {/* Mode TEST/PROD */}
                  <div className="space-y-2">
                    <Label htmlFor="mode">Mode *</Label>
                    <select
                      id="mode"
                      value={mecefConfig.mode}
                      onChange={(e) => setMecefConfig({ ...mecefConfig, mode: e.target.value })}
                      required
                      className={`w-full px-3 py-2 rounded-md border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="TEST">TEST (Développement)</option>
                      <option value="PROD">PROD (Production)</option>
                    </select>
                    <p className="text-xs text-slate-500">
                      {mecefConfig.mode === 'TEST' 
                        ? 'URL: https://developper.impots.bj/sygmef-emcf'
                        : 'URL: https://sygmef.impots.bj/emcf'
                      }
                    </p>
                  </div>

                  {/* IFU */}
                  <div className="space-y-2">
                    <Label htmlFor="ifu">IFU de l'entreprise *</Label>
                    <Input
                      id="ifu"
                      value={mecefConfig.ifu}
                      onChange={(e) => setMecefConfig({ ...mecefConfig, ifu: e.target.value })}
                      placeholder="3202200000000"
                      required
                      maxLength={13}
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                    <p className="text-xs text-slate-500">
                      Identifiant Fiscal Unique (13 caractères)
                    </p>
                  </div>

                  {/* API Key */}
                  <div className="space-y-2">
                    <Label htmlFor="api_key">API KEY *</Label>
                    <Input
                      id="api_key"
                      type="password"
                      value={mecefConfig.api_key}
                      onChange={(e) => setMecefConfig({ ...mecefConfig, api_key: e.target.value })}
                      placeholder="Votre clé API"
                      required
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                    <p className="text-xs text-slate-500">
                      Clé API fournie par la plateforme e-MCF
                    </p>
                  </div>

                  {/* Company Name */}
                  <div className="space-y-2">
                    <Label htmlFor="company_name">COMPANY NAME *</Label>
                    <Input
                      id="company_name"
                      value={mecefConfig.company_name}
                      onChange={(e) => setMecefConfig({ ...mecefConfig, company_name: e.target.value })}
                      placeholder="Nom de votre entreprise"
                      required
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                    <p className="text-xs text-slate-500">
                      Nom commercial de l'entreprise
                    </p>
                  </div>

                  {/* Address */}
                  <div className="space-y-2">
                    <Label htmlFor="address">Address *</Label>
                    <Textarea
                      id="address"
                      value={mecefConfig.address}
                      onChange={(e) => setMecefConfig({ ...mecefConfig, address: e.target.value })}
                      placeholder="Adresse complète de l'entreprise"
                      required
                      rows={3}
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                    <p className="text-xs text-slate-500">
                      Adresse physique de l'entreprise
                    </p>
                  </div>

                  {/* Test de connexion */}
                  <div className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleTestConnection}
                      disabled={testingConnection || !mecefConfig.api_key}
                      className="w-full md:w-auto"
                    >
                      {testingConnection ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Test en cours...
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4 mr-2" />
                          Tester la connexion
                        </>
                      )}
                    </Button>

                    {connectionStatus && (
                      <Alert className={connectionStatus.success 
                        ? 'border-green-200 bg-green-50' 
                        : 'border-red-200 bg-red-50'
                      }>
                        {connectionStatus.success ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-red-600" />
                        )}
                        <AlertDescription className={connectionStatus.success 
                          ? 'text-green-800' 
                          : 'text-red-800'
                        }>
                          {connectionStatus.message}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  {/* Bouton Enregistrer */}
                  <div className="flex justify-end pt-4">
                    <Button
                      type="submit"
                      disabled={saveMecefMutation.isPending}
                      className="bg-gradient-to-r from-green-600 to-green-500"
                    >
                      {saveMecefMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Enregistrement...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Enregistrer la configuration
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Général */}
          <TabsContent value="general" className="space-y-6 mt-6">
            <Card className={`border-none shadow-lg transition-colors duration-300 ${
              isDarkMode ? 'bg-slate-800/50' : 'bg-white'
            }`}>
              <CardHeader>
                <CardTitle>Paramètres généraux</CardTitle>
                <CardDescription>
                  Configuration générale du système
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <p className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  Aucun paramètre général pour le moment
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
