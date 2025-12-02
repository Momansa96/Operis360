import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X, Save, Barcode, Hash, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithCsrf } from "@/lib/fetch-with-csrf";
import { useSession } from "next-auth/react";

const UNITES = ["Unité", "Kg", "Litre", "Mètre", "Heure", "Jour"];

export default function ProduitForm({ produit, fournisseurs = [], onSubmit, onCancel, isProcessing }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;
  const [showNewCategorieDialog, setShowNewCategorieDialog] = useState(false);
  const [newCategorieName, setNewCategorieName] = useState('');

  // Récupérer les catégories depuis l'API
  const { data: categories = [] } = useQuery({
    queryKey: ['categories-produits', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch('/api/categories-produits');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const createCategorieMutation = useMutation({
    mutationFn: async (nom) => {
      const response = await fetchWithCsrf('/api/categories-produits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create category');
      }
      return response.json();
    },
    onSuccess: (newCategorie) => {
      queryClient.invalidateQueries({ queryKey: ['categories-produits'] });
      setFormData({ ...formData, categorie_id: newCategorie.id });
      setShowNewCategorieDialog(false);
      setNewCategorieName('');
    },
  });
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    categorie_id: '',
    prix_achat: '',
    prix_vente: '',
    stock_initial: 0,
    stock: 0,
    stock_minimum: 5,
    unite: 'Unité',
    actif: true,
    // Nouveaux champs Phase 1
    code_barres: '',
    sku: '',
    fournisseur_prefere_id: ''
  });

  useEffect(() => {
    if (produit) {
      setFormData({
        nom: produit.nom || '',
        description: produit.description || '',
        categorie_id: produit.categorie_id || '',
        prix_achat: produit.prix_achat || '',
        prix_vente: produit.prix_vente || '',
        stock_initial: produit.stock_initial || 0,
        stock: produit.stock || 0,
        stock_minimum: produit.stock_minimum || 5,
        unite: produit.unite || 'Unité',
        actif: produit.actif !== undefined ? produit.actif : true,
        // Nouveaux champs Phase 1
        code_barres: produit.code_barres || '',
        sku: produit.sku || '',
        fournisseur_prefere_id: produit.fournisseur_prefere_id || ''
      });
    }
  }, [produit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const dataToSubmit = {
      ...formData,
      prix_achat: parseFloat(formData.prix_achat) || 0,
      prix_vente: parseFloat(formData.prix_vente) || 0,
      stock_initial: parseFloat(formData.stock_initial) || 0,
      stock: parseFloat(formData.stock) || 0,
      stock_minimum: parseFloat(formData.stock_minimum) || 5,
      // Nouveaux champs Phase 1
      code_barres: formData.code_barres || null,
      sku: formData.sku || null,
      fournisseur_prefere_id: formData.fournisseur_prefere_id === 'none' ? null : (formData.fournisseur_prefere_id || null),
    };

    // Si c'est une création, le stock actuel = stock initial
    if (!produit) {
      dataToSubmit.stock = dataToSubmit.stock_initial;
    }

    console.log("📝 Données du produit à enregistrer:", dataToSubmit);
    onSubmit(dataToSubmit);
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>{produit ? 'Modifier le produit' : 'Nouveau produit'}</span>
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
            <Label htmlFor="nom">Nom du produit *</Label>
            <Input
              id="nom"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              required
              placeholder="Ex: MacBook Pro 14"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              placeholder="Description détaillée du produit..."
            />
          </div>

          {/* Nouveaux champs Phase 1 - Identification produit */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Barcode className="w-5 h-5" />
              Identification du produit
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sku">SKU (Référence interne)</Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    placeholder="Ex: PROD-001"
                    className="pl-10"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Code unique pour identifier le produit
                </p>
              </div>

              <div>
                <Label htmlFor="code_barres">Code-barres (EAN/UPC)</Label>
                <div className="relative">
                  <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="code_barres"
                    value={formData.code_barres}
                    onChange={(e) => setFormData({ ...formData, code_barres: e.target.value })}
                    placeholder="Ex: 3760123456789"
                    className="pl-10"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Code-barres scannable du produit
                </p>
              </div>
            </div>
          </div>

          {/* Fournisseur préféré */}
          {fournisseurs.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold text-slate-900 mb-4">Fournisseur préféré</h3>
              <div>
                <Label htmlFor="fournisseur_prefere_id">Sélectionner un fournisseur</Label>
                <Select
                  value={formData.fournisseur_prefere_id}
                  onValueChange={(value) => setFormData({ ...formData, fournisseur_prefere_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Aucun fournisseur sélectionné" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun</SelectItem>
                    {fournisseurs.map(f => (
                      <SelectItem key={f.id} value={f.id}>{f.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500 mt-1">
                  Le fournisseur par défaut pour ce produit
                </p>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="categorie_id">Catégorie</Label>
              <div className="flex gap-2">
                <Select
                  value={formData.categorie_id}
                  onValueChange={(value) => setFormData({ ...formData, categorie_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune catégorie</SelectItem>
                    {categories.filter(c => c.actif).map(cat => {
                      const IconComponent = require('lucide-react')[cat.icone] || require('lucide-react').Tag;
                      return (
                        <SelectItem key={cat.id} value={cat.id}>
                          <div className="flex items-center gap-2">
                            <IconComponent className="w-4 h-4" style={{ color: cat.couleur }} />
                            {cat.nom}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setShowNewCategorieDialog(true)}
                  title="Créer une nouvelle catégorie"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="unite">Unité *</Label>
              <Select
                value={formData.unite}
                onValueChange={(value) => setFormData({ ...formData, unite: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une unité" />
                </SelectTrigger>
                <SelectContent>
                  {UNITES.map(unite => (
                    <SelectItem key={unite} value={unite}>{unite}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prix_achat">Prix d'achat</Label>
              <Input
                id="prix_achat"
                type="number"
                min="0"
                step="0.01"
                value={formData.prix_achat}
                onChange={(e) => setFormData({ ...formData, prix_achat: e.target.value })}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="prix_vente">Prix de vente *</Label>
              <Input
                id="prix_vente"
                type="number"
                min="0"
                step="0.01"
                value={formData.prix_vente}
                onChange={(e) => setFormData({ ...formData, prix_vente: e.target.value })}
                required
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="border-t pt-4 mt-4">
            <h3 className="font-semibold text-slate-900 mb-4">Gestion du stock</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {!produit && (
                <div>
                  <Label htmlFor="stock_initial">Stock initial</Label>
                  <Input
                    id="stock_initial"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.stock_initial}
                    onChange={(e) => setFormData({ ...formData, stock_initial: e.target.value })}
                    placeholder="0"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Le stock actuel sera égal au stock initial
                  </p>
                </div>
              )}
              
              {produit && (
                <>
                  <div>
                    <Label htmlFor="stock_initial">Stock initial</Label>
                    <Input
                      id="stock_initial"
                      type="number"
                      value={formData.stock_initial}
                      disabled
                      className="bg-slate-100"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Stock de départ (non modifiable)
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="stock">Stock actuel</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      disabled
                      className="bg-slate-100 font-bold"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Calculé automatiquement
                    </p>
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="stock_minimum">Seuil d'alerte</Label>
                <Input
                  id="stock_minimum"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.stock_minimum}
                  onChange={(e) => setFormData({ ...formData, stock_minimum: e.target.value })}
                  placeholder="5"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Quantité minimale avant alerte
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div>
              <Label htmlFor="actif" className="text-base">Produit actif</Label>
              <p className="text-sm text-slate-600">Le produit est visible dans le catalogue</p>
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
            className="bg-gradient-to-r from-emerald-600 to-emerald-500"
          >
            <Save className="w-4 h-4 mr-2" />
            {isProcessing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardFooter>
      </form>

      {/* Dialogue de création rapide de catégorie */}
      <Dialog open={showNewCategorieDialog} onOpenChange={setShowNewCategorieDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Créer une nouvelle catégorie</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="new-categorie-name">Nom de la catégorie *</Label>
              <Input
                id="new-categorie-name"
                value={newCategorieName}
                onChange={(e) => setNewCategorieName(e.target.value)}
                placeholder="Ex: Électronique"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newCategorieName.trim()) {
                    e.preventDefault();
                    createCategorieMutation.mutate(newCategorieName.trim());
                  }
                }}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowNewCategorieDialog(false);
                  setNewCategorieName('');
                }}
                disabled={createCategorieMutation.isPending}
              >
                Annuler
              </Button>
              <Button
                type="button"
                onClick={() => createCategorieMutation.mutate(newCategorieName.trim())}
                disabled={!newCategorieName.trim() || createCategorieMutation.isPending}
              >
                {createCategorieMutation.isPending ? 'Création...' : 'Créer'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}