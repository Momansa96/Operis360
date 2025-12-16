'use client';

import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Settings, 
  Save, 
  Building2, 
  AlertCircle, 
  Upload, 
  Image as ImageIcon, 
  X,
  FileText,
  Shield,
  CheckCircle2,
  Loader2,
  Percent,
  Plus,
  Edit2,
  Trash2
} from "lucide-react";
import { toast } from "sonner";

const DEVISES = [
  { code: "XOF", nom: "Franc CFA (BCEAO)", symbole: "FCFA", region: "Afrique de l'Ouest" },
  { code: "XAF", nom: "Franc CFA (BEAC)", symbole: "FCFA", region: "Afrique Centrale" },
  { code: "EUR", nom: "Euro", symbole: "€", region: "Europe" },
  { code: "USD", nom: "Dollar US", symbole: "$", region: "International" }
];

const PAYS_AFRIQUE = [
  { nom: "Bénin", code: "BJ", zone: "UEMOA" },
  { nom: "Burkina Faso", code: "BF", zone: "UEMOA" },
  { nom: "Côte d'Ivoire", code: "CI", zone: "UEMOA" },
  { nom: "Guinée-Bissau", code: "GW", zone: "UEMOA" },
  { nom: "Mali", code: "ML", zone: "UEMOA" },
  { nom: "Niger", code: "NE", zone: "UEMOA" },
  { nom: "Sénégal", code: "SN", zone: "UEMOA" },
  { nom: "Togo", code: "TG", zone: "UEMOA" },
  { nom: "Cameroun", code: "CM", zone: "CEMAC" },
  { nom: "Centrafrique", code: "CF", zone: "CEMAC" },
  { nom: "Congo", code: "CG", zone: "CEMAC" },
  { nom: "Gabon", code: "GA", zone: "CEMAC" },
  { nom: "Guinée Équatoriale", code: "GQ", zone: "CEMAC" },
  { nom: "Tchad", code: "TD", zone: "CEMAC" },
  { nom: "France", code: "FR", zone: "Europe" },
  { nom: "Autre", code: "XX", zone: "Autre" }
];

export default function Configuration() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  // Configuration générale
  const { data: configs, isLoading } = useQuery({
    queryKey: ['configuration', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const result = await base44.entities.Configuration.filter({ created_by: user.id });
      return result;
    },
    enabled: !!user?.id,
    initialData: [],
  });

  const config = configs[0] || {};

  // Groupes de taxe
  const { data: groupesTaxe = [], isLoading: loadingTaxes } = useQuery({
    queryKey: ['groupes-taxe', user?.id],
    queryFn: async () => {
      const response = await fetch('/api/groupes-taxe');
      if (!response.ok) throw new Error('Erreur lors du chargement des groupes de taxe');
      return response.json();
    },
    enabled: !!user?.id,
    initialData: [],
  });

  const [formData, setFormData] = useState({
    nom_commerce: '',
    devise: 'XOF',
    symbole_devise: 'FCFA',
    tva_defaut: 18,
    pays: 'Bénin',
    adresse: '',
    telephone: '',
    email: '',
    rccm: '',
    ifu: '',
    seuil_alerte_stock: 5,
    logo_url: '',
  });

  useEffect(() => {
    if (config && Object.keys(config).length > 0) {
      setFormData({
        nom_commerce: config.nom_commerce || config.nom_entreprise || '',
        devise: config.devise || 'XOF',
        symbole_devise: config.symbole_devise || 'FCFA',
        tva_defaut: config.tva_defaut || 18,
        pays: config.pays || 'Bénin',
        adresse: config.adresse || '',
        telephone: config.telephone || '',
        email: config.email || '',
        rccm: config.rccm || '',
        ifu: config.ifu || '',
        seuil_alerte_stock: config.seuil_alerte_stock || 5,
        logo_url: config.logo_url || '',
      });
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      try {
        // Sauvegarder avec les deux noms de champs pour compatibilité
        const saveData = {
          ...data,
          nom_entreprise: data.nom_commerce, // Compatibilité ancien champ
          tva: data.tva_defaut, // Compatibilité ancien champ
        };
        
        let result;
        if (config.id) {
          result = await base44.entities.Configuration.update(config.id, saveData);
        } else {
          result = await base44.entities.Configuration.create({ ...saveData, cle: 'main' });
        }
        return result;
      } catch (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['configuration'] });
      setErrorMessage("");
      toast.success("Configuration enregistrée avec succès");
    },
    onError: (error) => {
      setErrorMessage(error.message || "Erreur lors de l'enregistrement de la configuration");
      toast.error("Erreur lors de l'enregistrement");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    saveMutation.mutate(formData);
  };

  const handleDeviseChange = (deviseCode) => {
    const devise = DEVISES.find(d => d.code === deviseCode);
    setFormData({
      ...formData,
      devise: deviseCode,
      symbole_devise: devise?.symbole || 'FCFA'
    });
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Veuillez sélectionner une image");
      return;
    }

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, logo_url: file_url });
      toast.success("Logo téléchargé avec succès");
    } catch (error) {
      toast.error("Erreur lors du téléchargement du logo");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!formData.logo_url) return;
    
    try {
      await fetch(`/api/upload?fileUrl=${encodeURIComponent(formData.logo_url)}`, {
        method: 'DELETE',
      });
      
      setFormData({ ...formData, logo_url: '' });
      toast.success("Logo supprimé avec succès");
    } catch (error) {
      setFormData({ ...formData, logo_url: '' });
      toast.error("Erreur lors de la suppression du logo");
    }
  };

  // Configuration MeCef
  const [mecefConfig, setMecefConfig] = useState({
    mode: 'TEST',
    ifu: '',
    api_key: '',
    company_name: '',
    address: '',
  });

  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);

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

  // Gestion des Groupes de Taxe
  const [editingTaxe, setEditingTaxe] = useState(null);
  const [showTaxeForm, setShowTaxeForm] = useState(false);
  const [taxeForm, setTaxeForm] = useState({
    code: '',
    nom: '',
    taux: '',
    description: '',
    actif: true,
  });

  const createTaxeMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/groupes-taxe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupes-taxe'] });
      setShowTaxeForm(false);
      setTaxeForm({ code: '', nom: '', taux: '', description: '', actif: true });
      toast.success("Groupe de taxe créé avec succès");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const updateTaxeMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch('/api/groupes-taxe', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la mise à jour');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupes-taxe'] });
      setEditingTaxe(null);
      setShowTaxeForm(false);
      setTaxeForm({ code: '', nom: '', taux: '', description: '', actif: true });
      toast.success("Groupe de taxe modifié avec succès");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const deleteTaxeMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/groupes-taxe?id=${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la suppression');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupes-taxe'] });
      toast.success("Groupe de taxe supprimé avec succès");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleSaveTaxe = (e) => {
    e.preventDefault();
    if (editingTaxe) {
      updateTaxeMutation.mutate({ ...taxeForm, id: editingTaxe.id });
    } else {
      createTaxeMutation.mutate(taxeForm);
    }
  };

  const handleEditTaxe = (taxe) => {
    setEditingTaxe(taxe);
    setTaxeForm({
      code: taxe.code,
      nom: taxe.nom,
      taux: taxe.taux.toString(),
      description: taxe.description || '',
      actif: taxe.actif,
    });
    setShowTaxeForm(true);
  };

  const handleCancelTaxeForm = () => {
    setShowTaxeForm(false);
    setEditingTaxe(null);
    setTaxeForm({ code: '', nom: '', taux: '', description: '', actif: true });
  };

  if (isLoading || loadingMecef) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <Loader2 className={`w-12 h-12 animate-spin transition-colors duration-300 ${
          isDarkMode ? 'border-blue-500' : 'border-blue-900'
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
        <div className="mb-8">
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            Configuration
          </h1>
          <p className={`transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Paramètres de votre commerce et intégrations
          </p>
        </div>

        {errorMessage && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-800 font-medium">{errorMessage}</p>
                <p className="text-red-600 text-sm mt-1">
                  Si le problème persiste, contactez le support.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Onglets */}
        <Tabs defaultValue="general" className="w-full">
          <TabsList className={`grid w-full grid-cols-3 ${
            isDarkMode ? 'bg-slate-800' : 'bg-white'
          }`}>
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Paramètres généraux
            </TabsTrigger>
            <TabsTrigger value="mecef" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              MeCef Bénin
            </TabsTrigger>
            <TabsTrigger value="taxes" className="flex items-center gap-2">
              <Percent className="w-4 h-4" />
              Groupe de Taxe
            </TabsTrigger>
          </TabsList>

          {/* Onglet Paramètres généraux */}
          <TabsContent value="general" className="space-y-6 mt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card className={`border-none shadow-lg transition-colors duration-300 ${
                isDarkMode ? 'bg-slate-800/50' : 'bg-white'
              }`}>
                <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    Informations du commerce
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <Label htmlFor="logo">Logo de l'entreprise</Label>
                    <div className="mt-2">
                      {formData.logo_url ? (
                        <div className="flex items-center gap-4">
                          <img src={formData.logo_url} alt="Logo" className="h-20 w-auto object-contain border rounded-lg p-2" />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleRemoveLogo}
                          >
                            <X className="w-4 h-4 mr-2" />
                            Supprimer
                          </Button>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
                          <ImageIcon className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                          <Label htmlFor="logo-upload" className="cursor-pointer">
                            <div className="flex flex-col items-center">
                              <Button type="button" variant="outline" disabled={uploading} asChild>
                                <span>
                                  <Upload className="w-4 h-4 mr-2" />
                                  {uploading ? "Téléchargement..." : "Choisir un logo"}
                                </span>
                              </Button>
                              <p className="text-xs text-slate-500 mt-2">
                                Format PNG, JPG ou SVG recommandé
                              </p>
                            </div>
                          </Label>
                          <Input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="nom_commerce">Nom du commerce *</Label>
                    <Input
                      id="nom_commerce"
                      value={formData.nom_commerce}
                      onChange={(e) => setFormData({ ...formData, nom_commerce: e.target.value })}
                      placeholder="Mon Commerce"
                      required
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                  </div>

                  <div>
                    <Label htmlFor="pays">Pays *</Label>
                    <Select
                      value={formData.pays}
                      onValueChange={(value) => setFormData({ ...formData, pays: value })}
                    >
                      <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                        <SelectValue placeholder="Sélectionnez votre pays" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYS_AFRIQUE.map(pays => (
                          <SelectItem key={pays.code} value={pays.nom}>
                            {pays.nom} {pays.zone !== "Autre" && `(${pays.zone})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="contact@commerce.bj"
                        className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="telephone">Téléphone</Label>
                      <Input
                        id="telephone"
                        value={formData.telephone}
                        onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                        placeholder="+229 XX XX XX XX XX"
                        className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="adresse">Adresse</Label>
                    <Textarea
                      id="adresse"
                      value={formData.adresse}
                      onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                      rows={2}
                      placeholder="Quartier, Rue, Ville"
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="rccm">Numéro RCCM</Label>
                      <Input
                        id="rccm"
                        value={formData.rccm}
                        onChange={(e) => setFormData({ ...formData, rccm: e.target.value })}
                        placeholder="RB/COT/XX/X/X/XXXXX"
                        className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Registre de Commerce et du Crédit Mobilier
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="ifu">Numéro IFU</Label>
                      <Input
                        id="ifu"
                        value={formData.ifu}
                        onChange={(e) => setFormData({ ...formData, ifu: e.target.value })}
                        placeholder="XXXXXXXXXXXXXXX"
                        className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Identifiant Fiscal Unique
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`border-none shadow-lg transition-colors duration-300 ${
                isDarkMode ? 'bg-slate-800/50' : 'bg-white'
              }`}>
                <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Paramètres financiers
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <Label htmlFor="devise">Devise *</Label>
                    <Select
                      value={formData.devise}
                      onValueChange={handleDeviseChange}
                    >
                      <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                        <SelectValue placeholder="Sélectionnez votre devise" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEVISES.map(devise => (
                          <SelectItem key={devise.code} value={devise.code}>
                            {devise.nom} ({devise.symbole})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="symbole_devise">Symbole devise</Label>
                      <Input
                        id="symbole_devise"
                        value={formData.symbole_devise}
                        onChange={(e) => setFormData({ ...formData, symbole_devise: e.target.value })}
                        placeholder="FCFA"
                        className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="tva_defaut">TVA par défaut (%)</Label>
                      <Select
                        value={formData.tva_defaut?.toString()}
                        onValueChange={(value) => setFormData({ ...formData, tva_defaut: parseFloat(value) })}
                      >
                        <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                          <SelectValue placeholder="Sélectionnez un groupe de taxe" />
                        </SelectTrigger>
                        <SelectContent>
                          {groupesTaxe.length === 0 ? (
                            <SelectItem value="18" disabled>
                              Aucun groupe de taxe configuré
                            </SelectItem>
                          ) : (
                            groupesTaxe
                              .filter(g => g.actif !== false)
                              .map((groupe) => (
                                <SelectItem key={groupe.id} value={groupe.taux.toString()}>
                                  {groupe.nom} - {groupe.taux}% ({groupe.code})
                                </SelectItem>
                              ))
                          )}
                        </SelectContent>
                      </Select>
                      {groupesTaxe.length === 0 && (
                        <p className="text-xs text-slate-500 mt-1">
                          Aucun groupe de taxe configuré. Veuillez en créer un dans l'onglet "Groupes de Taxe".
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="seuil_alerte_stock">Seuil d'alerte stock par défaut</Label>
                    <Input
                      id="seuil_alerte_stock"
                      type="number"
                      min="0"
                      value={formData.seuil_alerte_stock}
                      onChange={(e) => setFormData({ ...formData, seuil_alerte_stock: parseInt(e.target.value) || 5 })}
                      className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="bg-gradient-to-r from-blue-900 to-blue-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* Onglet MeCef Bénin */}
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
                    <Label htmlFor="mecef_ifu">IFU de l'entreprise *</Label>
                    <Input
                      id="mecef_ifu"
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
                    <Label htmlFor="mecef_address">Address *</Label>
                    <Textarea
                      id="mecef_address"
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
                          Enregistrer
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Groupe de Taxe */}
          <TabsContent value="taxes" className="space-y-6 mt-6">
            <Card className={`border-none shadow-lg transition-colors duration-300 ${
              isDarkMode ? 'bg-slate-800/50' : 'bg-white'
            }`}>
              <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Percent className="w-6 h-6" />
                      Groupes de Taxe
                    </CardTitle>
                    <CardDescription className="text-purple-50">
                      Gérez les différents taux de taxe pour vos produits et services
                    </CardDescription>
                  </div>
                  {!showTaxeForm && (
                    <Button
                      onClick={() => setShowTaxeForm(true)}
                      className="bg-white text-purple-600 hover:bg-purple-50"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter
                    </Button>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="p-6 space-y-6">
                {/* Formulaire d'ajout/édition */}
                {showTaxeForm && (
                  <Card className={`border-2 ${
                    isDarkMode ? 'border-purple-500 bg-slate-700' : 'border-purple-300 bg-purple-50'
                  }`}>
                    <CardContent className="p-4">
                      <form onSubmit={handleSaveTaxe} className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="taxe_code">Code *</Label>
                            <Input
                              id="taxe_code"
                              value={taxeForm.code}
                              onChange={(e) => setTaxeForm({ ...taxeForm, code: e.target.value })}
                              placeholder="TVA_18"
                              required
                              disabled={!!editingTaxe}
                              className={isDarkMode ? 'bg-slate-600 border-slate-500' : ''}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="taxe_nom">Nom *</Label>
                            <Input
                              id="taxe_nom"
                              value={taxeForm.nom}
                              onChange={(e) => setTaxeForm({ ...taxeForm, nom: e.target.value })}
                              placeholder="TVA 18%"
                              required
                              className={isDarkMode ? 'bg-slate-600 border-slate-500' : ''}
                            />
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="taxe_taux">Taux (%) *</Label>
                            <Input
                              id="taxe_taux"
                              type="number"
                              min="0"
                              max="100"
                              step="0.01"
                              value={taxeForm.taux}
                              onChange={(e) => setTaxeForm({ ...taxeForm, taux: e.target.value })}
                              placeholder="18"
                              required
                              className={isDarkMode ? 'bg-slate-600 border-slate-500' : ''}
                            />
                          </div>

                          <div className="space-y-2 flex items-end pb-2">
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id="taxe_actif"
                                checked={taxeForm.actif}
                                onChange={(e) => setTaxeForm({ ...taxeForm, actif: e.target.checked })}
                                className="w-4 h-4"
                              />
                              <Label htmlFor="taxe_actif" className="cursor-pointer">
                                Actif
                              </Label>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="taxe_description">Description</Label>
                          <Textarea
                            id="taxe_description"
                            value={taxeForm.description}
                            onChange={(e) => setTaxeForm({ ...taxeForm, description: e.target.value })}
                            placeholder="Description du groupe de taxe"
                            rows={2}
                            className={isDarkMode ? 'bg-slate-600 border-slate-500' : ''}
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancelTaxeForm}
                          >
                            Annuler
                          </Button>
                          <Button
                            type="submit"
                            disabled={createTaxeMutation.isPending || updateTaxeMutation.isPending}
                            className="bg-gradient-to-r from-purple-600 to-purple-500"
                          >
                            <Save className="w-4 h-4 mr-2" />
                            {editingTaxe ? 'Modifier' : 'Créer'}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                )}

                {/* Liste des groupes de taxe */}
                {loadingTaxes ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                  </div>
                ) : groupesTaxe.length === 0 ? (
                  <div className="text-center py-12">
                    <Percent className={`w-16 h-16 mx-auto mb-4 ${
                      isDarkMode ? 'text-slate-600' : 'text-slate-300'
                    }`} />
                    <p className={`text-lg ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      Aucun groupe de taxe enregistré
                    </p>
                    <p className={`text-sm mt-2 ${
                      isDarkMode ? 'text-slate-500' : 'text-slate-500'
                    }`}>
                      Cliquez sur "Ajouter" pour créer votre premier groupe de taxe
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {groupesTaxe.map((taxe) => (
                      <Card key={taxe.id} className={`${
                        isDarkMode ? 'bg-slate-700' : 'bg-white'
                      } ${!taxe.actif ? 'opacity-60' : ''}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className={`text-lg font-semibold ${
                                  isDarkMode ? 'text-white' : 'text-slate-900'
                                }`}>
                                  {taxe.nom}
                                </h3>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                  {taxe.taux}%
                                </span>
                                {!taxe.actif && (
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    Inactif
                                  </span>
                                )}
                              </div>
                              <p className={`text-sm mb-1 ${
                                isDarkMode ? 'text-slate-400' : 'text-slate-600'
                              }`}>
                                Code: <span className="font-mono">{taxe.code}</span>
                              </p>
                              {taxe.description && (
                                <p className={`text-sm ${
                                  isDarkMode ? 'text-slate-500' : 'text-slate-500'
                                }`}>
                                  {taxe.description}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditTaxe(taxe)}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  if (confirm('Êtes-vous sûr de vouloir supprimer ce groupe de taxe ?')) {
                                    deleteTaxeMutation.mutate(taxe.id);
                                  }
                                }}
                                className="text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
