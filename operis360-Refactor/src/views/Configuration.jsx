'use client';

import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Save, Building2, AlertCircle, MessageCircle, Upload, Image as ImageIcon, X } from "lucide-react";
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

const SUPPORT_WHATSAPP = "+229 63 30 81 30";

export default function Configuration() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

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

  const [formData, setFormData] = useState({
    nom_commerce: '',
    devise: 'XOF',
    symbole_devise: 'FCFA',
    taux_tva_defaut: 18,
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
        nom_commerce: config.nom_commerce || '',
        devise: config.devise || 'XOF',
        symbole_devise: config.symbole_devise || 'FCFA',
        taux_tva_defaut: config.taux_tva_defaut || 18,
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
        let result;
        if (config.id) {
          result = await base44.entities.Configuration.update(config.id, data);
        } else {
          result = await base44.entities.Configuration.create({ ...data, cle: 'main' });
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

  if (isLoading) {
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
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            Configuration
          </h1>
          <p className={`transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Paramètres généraux de votre commerce
          </p>
        </div>

        {/* Contact Support */}
        <Card className="border-none shadow-lg bg-gradient-to-r from-green-600 to-green-500">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-white">
                <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                  <MessageCircle className="w-6 h-6" />
                  Besoin d'aide ?
                </h3>
                <p className="text-green-50 mb-2">
                  Contactez notre support via WhatsApp
                </p>
                <p className="text-xl font-semibold">
                  {SUPPORT_WHATSAPP}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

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

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-none shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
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
                />
              </div>

              <div>
                <Label htmlFor="pays">Pays *</Label>
                <Select
                  value={formData.pays}
                  onValueChange={(value) => setFormData({ ...formData, pays: value })}
                >
                  <SelectTrigger>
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
                  />
                </div>
                <div>
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    placeholder="+229 XX XX XX XX XX"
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
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Identifiant Fiscal Unique
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-500 text-white">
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
                  <SelectTrigger>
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
                  />
                </div>
                <div>
                  <Label htmlFor="taux_tva_defaut">TVA par défaut (%)</Label>
                  <Input
                    id="taux_tva_defaut"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.taux_tva_defaut}
                    onChange={(e) => setFormData({ ...formData, taux_tva_defaut: parseFloat(e.target.value) || 18 })}
                  />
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
      </div>
    </div>
  );
}