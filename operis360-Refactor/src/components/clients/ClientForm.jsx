import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save } from 'lucide-react';

export default function ClientForm({ client, onSubmit, onCancel, isProcessing }) {
  const [formData, setFormData] = useState(client || {
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    adresse: '',
    ville: '',
    pays: 'Bénin',
    type_client: 'Particulier',
    rccm: '',
    ifu: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>{client ? 'Modifier le client' : 'Nouveau client'}</span>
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
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="type_client">Type de client *</Label>
            <Select
              value={formData.type_client}
              onValueChange={(value) => setFormData({ ...formData, type_client: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Particulier">Particulier</SelectItem>
                <SelectItem value="Entreprise">Entreprise</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nom">Nom {formData.type_client === 'Entreprise' ? 'de l\'entreprise' : ''} *</Label>
              <Input
                id="nom"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                required
              />
            </div>
            {formData.type_client === 'Particulier' && (
              <div>
                <Label htmlFor="prenom">Prénom</Label>
                <Input
                  id="prenom"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="telephone">Téléphone</Label>
              <Input
                id="telephone"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                placeholder="XX XX XX XX XX"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="exemple@email.com"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="adresse">Adresse</Label>
            <Input
              id="adresse"
              value={formData.adresse}
              onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
              placeholder="Rue, quartier, etc."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ville">Ville</Label>
              <Input
                id="ville"
                value={formData.ville}
                onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="pays">Pays</Label>
              <Input
                id="pays"
                value={formData.pays}
                onChange={(e) => setFormData({ ...formData, pays: e.target.value })}
              />
            </div>
          </div>

          {formData.type_client === 'Entreprise' && (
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
          )}

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="Informations complémentaires sur le client..."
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
            className="bg-gradient-to-r from-blue-900 to-blue-700"
          >
            <Save className="w-4 h-4 mr-2" />
            {isProcessing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}