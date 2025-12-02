import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { X, Save, Tag, Palette } from 'lucide-react';

// Couleurs prédéfinies
const COULEURS = [
  { nom: "Bleu", hex: "#3B82F6" },
  { nom: "Violet", hex: "#8B5CF6" },
  { nom: "Vert", hex: "#10B981" },
  { nom: "Orange", hex: "#F59E0B" },
  { nom: "Rouge", hex: "#EF4444" },
  { nom: "Rose", hex: "#EC4899" },
  { nom: "Indigo", hex: "#6366F1" },
  { nom: "Cyan", hex: "#14B8A6" },
  { nom: "Gris", hex: "#64748B" },
];

// Icônes prédéfinies (noms d'icônes lucide-react)
const ICONES = [
  "Tag", "Package", "ShoppingCart", "Apple", "Laptop",
  "Shirt", "Home", "Heart", "Book", "Wrench",
  "Bike", "Pill", "Gamepad", "Camera", "Music"
];

export default function CategorieForm({ categorie, onSubmit, onCancel, isProcessing }) {
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    couleur: '#3B82F6',
    icone: 'Tag',
    ordre: 0,
    actif: true,
  });

  useEffect(() => {
    if (categorie) {
      setFormData({
        nom: categorie.nom || '',
        description: categorie.description || '',
        couleur: categorie.couleur || '#3B82F6',
        icone: categorie.icone || 'Tag',
        ordre: categorie.ordre || 0,
        actif: categorie.actif !== undefined ? categorie.actif : true,
      });
    }
  }, [categorie]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const dataToSubmit = {
      ...formData,
      ordre: parseInt(formData.ordre) || 0,
    };

    onSubmit(dataToSubmit);
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            {categorie ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
          </span>
          <Button
            type="button"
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
            <Label htmlFor="nom">Nom de la catégorie *</Label>
            <Input
              id="nom"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              required
              placeholder="Ex: Électronique"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              placeholder="Description de la catégorie..."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Couleur</Label>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {COULEURS.map((couleur) => (
                  <button
                    key={couleur.hex}
                    type="button"
                    onClick={() => setFormData({ ...formData, couleur: couleur.hex })}
                    className={`w-10 h-10 rounded-lg border-2 transition-all ${
                      formData.couleur === couleur.hex
                        ? 'border-slate-900 scale-110'
                        : 'border-slate-200 hover:scale-105'
                    }`}
                    style={{ backgroundColor: couleur.hex }}
                    title={couleur.nom}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Palette className="w-4 h-4 text-slate-500" />
                <Input
                  type="color"
                  value={formData.couleur}
                  onChange={(e) => setFormData({ ...formData, couleur: e.target.value })}
                  className="w-20 h-8"
                />
                <span className="text-sm text-slate-600">{formData.couleur}</span>
              </div>
            </div>

            <div>
              <Label>Icône</Label>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {ICONES.map((iconeName) => {
                  const IconComponent = require('lucide-react')[iconeName];
                  return (
                    <button
                      key={iconeName}
                      type="button"
                      onClick={() => setFormData({ ...formData, icone: iconeName })}
                      className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all ${
                        formData.icone === iconeName
                          ? 'border-blue-900 bg-blue-50 scale-110'
                          : 'border-slate-200 hover:bg-slate-50 hover:scale-105'
                      }`}
                      title={iconeName}
                    >
                      <IconComponent className="w-5 h-5 text-slate-700" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="ordre">Ordre d'affichage</Label>
            <Input
              id="ordre"
              type="number"
              min="0"
              value={formData.ordre}
              onChange={(e) => setFormData({ ...formData, ordre: e.target.value })}
              placeholder="0"
            />
            <p className="text-xs text-slate-500 mt-1">
              Plus le nombre est petit, plus la catégorie apparaît en premier
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div>
              <Label htmlFor="actif" className="text-base">Catégorie active</Label>
              <p className="text-sm text-slate-600">La catégorie est visible et utilisable</p>
            </div>
            <Switch
              id="actif"
              checked={formData.actif}
              onCheckedChange={(checked) => setFormData({ ...formData, actif: checked })}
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