import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X, Save, Building2, Phone, Mail, Globe, MapPin, FileText } from 'lucide-react';

export default function FournisseurForm({ fournisseur, onSubmit, onCancel, isProcessing }) {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: 'Bénin',
    rccm: '',
    ifu: '',
    site_web: '',
    notes: ''
  });

  useEffect(() => {
    if (fournisseur) {
      setFormData({
        nom: fournisseur.nom || '',
        email: fournisseur.email || '',
        telephone: fournisseur.telephone || '',
        adresse: fournisseur.adresse || '',
        ville: fournisseur.ville || '',
        pays: fournisseur.pays || 'Bénin',
        rccm: fournisseur.rccm || '',
        ifu: fournisseur.ifu || '',
        site_web: fournisseur.site_web || '',
        notes: fournisseur.notes || ''
      });
    }
  }, [fournisseur]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSubmit = {
      ...formData,
      email: formData.email || null,
      site_web: formData.site_web || null,
      notes: formData.notes || null,
    };
    onSubmit(dataToSubmit);
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>{fournisseur ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="p-6 space-y-6">
          {/* Informations essentielles */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Informations essentielles
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nom">Nom du fournisseur *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                  placeholder="Ex: Entreprise ABC"
                />
              </div>
              <div>
                <Label htmlFor="telephone">Numéro de téléphone *</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="telephone"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    required
                    placeholder="+229 XX XX XX XX"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@entreprise.com"
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="site_web">Site web</Label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="site_web"
                    type="url"
                    value={formData.site_web}
                    onChange={(e) => setFormData({ ...formData, site_web: e.target.value })}
                    placeholder="https://www.entreprise.com"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Localisation */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Localisation
            </h3>
            
            <div>
              <Label htmlFor="adresse">Adresse</Label>
              <Input
                id="adresse"
                value={formData.adresse}
                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                placeholder="123 Rue du Commerce"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ville">Ville *</Label>
                <Input
                  id="ville"
                  value={formData.ville}
                  onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                  required
                  placeholder="Ex: Cotonou"
                />
              </div>
              <div>
                <Label htmlFor="pays">Pays *</Label>
                <Input
                  id="pays"
                  value={formData.pays}
                  onChange={(e) => setFormData({ ...formData, pays: e.target.value })}
                  required
                  placeholder="Ex: Bénin"
                />
              </div>
            </div>
          </div>

          {/* Informations fiscales */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Informations fiscales
              <span className="text-sm font-normal text-slate-500">(facultatives)</span>
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rccm">RCCM</Label>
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
                <Label htmlFor="ifu">IFU</Label>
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
          </div>

          {/* Notes */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-lg font-semibold text-slate-900">Notes</h3>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Informations supplémentaires sur le fournisseur..."
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3 bg-slate-50">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={isProcessing}
            className="bg-gradient-to-r from-orange-600 to-orange-500"
          >
            <Save className="w-4 h-4 mr-2" />
            {isProcessing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}