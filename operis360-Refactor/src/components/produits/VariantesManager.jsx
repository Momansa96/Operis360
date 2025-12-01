import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Package, Barcode, Hash } from 'lucide-react';

const ATTRIBUTS_DISPONIBLES = [
  { key: 'taille', label: 'Taille', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
  { key: 'couleur', label: 'Couleur', options: ['Rouge', 'Bleu', 'Vert', 'Noir', 'Blanc', 'Jaune', 'Orange', 'Violet'] },
  { key: 'matiere', label: 'Matière', options: ['Coton', 'Polyester', 'Cuir', 'Bois', 'Métal', 'Plastique'] },
  { key: 'capacite', label: 'Capacité', options: ['250ml', '500ml', '1L', '2L', '5L'] },
];

export default function VariantesManager({ 
  produitId, 
  variantes = [], 
  onAddVariante, 
  onUpdateVariante, 
  onDeleteVariante,
  isLoading = false 
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingVariante, setEditingVariante] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    sku: '',
    code_barres: '',
    prix_vente: '',
    prix_achat: '',
    stock: 0,
    stock_minimum: 5,
    attributs: {}
  });

  const resetForm = () => {
    setFormData({
      nom: '',
      sku: '',
      code_barres: '',
      prix_vente: '',
      prix_achat: '',
      stock: 0,
      stock_minimum: 5,
      attributs: {}
    });
    setEditingVariante(null);
  };

  const handleOpenDialog = (variante = null) => {
    if (variante) {
      setEditingVariante(variante);
      setFormData({
        nom: variante.nom || '',
        sku: variante.sku || '',
        code_barres: variante.code_barres || '',
        prix_vente: variante.prix_vente || '',
        prix_achat: variante.prix_achat || '',
        stock: variante.stock || 0,
        stock_minimum: variante.stock_minimum || 5,
        attributs: variante.attributs ? JSON.parse(variante.attributs) : {}
      });
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    resetForm();
  };

  const handleAttributChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      attributs: {
        ...prev.attributs,
        [key]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const dataToSubmit = {
      ...formData,
      produit_id: produitId,
      prix_vente: parseFloat(formData.prix_vente) || null,
      prix_achat: parseFloat(formData.prix_achat) || null,
      stock: parseFloat(formData.stock) || 0,
      stock_minimum: parseFloat(formData.stock_minimum) || 5,
      attributs: JSON.stringify(formData.attributs),
      sku: formData.sku || null,
      code_barres: formData.code_barres || null,
    };

    if (editingVariante) {
      onUpdateVariante({ ...dataToSubmit, id: editingVariante.id });
    } else {
      onAddVariante(dataToSubmit);
    }
    
    handleCloseDialog();
  };

  const handleDelete = (varianteId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette variante ?')) {
      onDeleteVariante(varianteId);
    }
  };

  const formatAttributs = (attributsJson) => {
    if (!attributsJson) return '-';
    try {
      const attrs = JSON.parse(attributsJson);
      return Object.entries(attrs)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
    } catch {
      return '-';
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          Variantes du produit
        </CardTitle>
        <Button onClick={() => handleOpenDialog()} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter une variante
        </Button>
      </CardHeader>
      <CardContent>
        {variantes.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucune variante pour ce produit</p>
            <p className="text-sm">Ajoutez des variantes pour gérer différentes versions (taille, couleur, etc.)</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Code-barres</TableHead>
                <TableHead>Attributs</TableHead>
                <TableHead className="text-right">Prix vente</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variantes.map((variante) => (
                <TableRow key={variante.id}>
                  <TableCell className="font-medium">{variante.nom}</TableCell>
                  <TableCell>
                    {variante.sku ? (
                      <Badge variant="outline" className="font-mono">
                        {variante.sku}
                      </Badge>
                    ) : '-'}
                  </TableCell>
                  <TableCell>
                    {variante.code_barres ? (
                      <Badge variant="secondary" className="font-mono">
                        {variante.code_barres}
                      </Badge>
                    ) : '-'}
                  </TableCell>
                  <TableCell>{formatAttributs(variante.attributs)}</TableCell>
                  <TableCell className="text-right">
                    {variante.prix_vente ? `${variante.prix_vente.toLocaleString()} FCFA` : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge 
                      variant={variante.stock <= variante.stock_minimum ? "destructive" : "default"}
                    >
                      {variante.stock}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleOpenDialog(variante)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(variante.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Dialog pour ajouter/modifier une variante */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingVariante ? 'Modifier la variante' : 'Nouvelle variante'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nom">Nom de la variante *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                  placeholder="Ex: T-shirt Rouge - Taille M"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sku">SKU</Label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      id="sku"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                      placeholder="Ex: TSHIRT-RED-M"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="code_barres">Code-barres</Label>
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
                  <Label htmlFor="prix_vente">Prix de vente</Label>
                  <Input
                    id="prix_vente"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.prix_vente}
                    onChange={(e) => setFormData({ ...formData, prix_vente: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="stock">Stock actuel</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="0"
                  />
                </div>

                <div>
                  <Label htmlFor="stock_minimum">Seuil d'alerte</Label>
                  <Input
                    id="stock_minimum"
                    type="number"
                    min="0"
                    value={formData.stock_minimum}
                    onChange={(e) => setFormData({ ...formData, stock_minimum: e.target.value })}
                    placeholder="5"
                  />
                </div>
              </div>

              {/* Attributs */}
              <div className="border-t pt-4">
                <Label className="text-base font-semibold mb-3 block">Attributs de la variante</Label>
                <div className="grid md:grid-cols-2 gap-4">
                  {ATTRIBUTS_DISPONIBLES.map(attr => (
                    <div key={attr.key}>
                      <Label htmlFor={attr.key}>{attr.label}</Label>
                      <Input
                        id={attr.key}
                        value={formData.attributs[attr.key] || ''}
                        onChange={(e) => handleAttributChange(attr.key, e.target.value)}
                        placeholder={`Ex: ${attr.options[0]}`}
                        list={`${attr.key}-list`}
                      />
                      <datalist id={`${attr.key}-list`}>
                        {attr.options.map(opt => (
                          <option key={opt} value={opt} />
                        ))}
                      </datalist>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

