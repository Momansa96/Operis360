import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Warehouse, 
  MapPin, 
  Phone, 
  User,
  Star,
  Package
} from 'lucide-react';

export default function EntrepotManager({
  entrepots = [],
  onAdd,
  onUpdate,
  onDelete,
  isLoading = false,
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingEntrepot, setEditingEntrepot] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    code: '',
    adresse: '',
    ville: '',
    telephone: '',
    responsable: '',
    est_principal: false,
    actif: true,
  });

  const resetForm = () => {
    setFormData({
      nom: '',
      code: '',
      adresse: '',
      ville: '',
      telephone: '',
      responsable: '',
      est_principal: false,
      actif: true,
    });
    setEditingEntrepot(null);
  };

  const handleOpenDialog = (entrepot = null) => {
    if (entrepot) {
      setEditingEntrepot(entrepot);
      setFormData({
        nom: entrepot.nom || '',
        code: entrepot.code || '',
        adresse: entrepot.adresse || '',
        ville: entrepot.ville || '',
        telephone: entrepot.telephone || '',
        responsable: entrepot.responsable || '',
        est_principal: entrepot.est_principal || false,
        actif: entrepot.actif !== undefined ? entrepot.actif : true,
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingEntrepot) {
      onUpdate({ ...formData, id: editingEntrepot.id });
    } else {
      onAdd(formData);
    }
    
    handleCloseDialog();
  };

  const handleDelete = (entrepotId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet entrepôt ?')) {
      onDelete(entrepotId);
    }
  };

  const getTotalStock = (entrepot) => {
    if (!entrepot.stocks) return 0;
    return entrepot.stocks.reduce((sum, s) => sum + (s.quantite || 0), 0);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Warehouse className="w-5 h-5" />
          Gestion des entrepôts
        </CardTitle>
        <Button onClick={() => handleOpenDialog()} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Nouvel entrepôt
        </Button>
      </CardHeader>
      <CardContent>
        {entrepots.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Warehouse className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucun entrepôt configuré</p>
            <p className="text-sm">Ajoutez votre premier entrepôt pour gérer le stock par emplacement</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {entrepots.map((entrepot) => (
              <Card 
                key={entrepot.id} 
                className={`relative overflow-hidden ${!entrepot.actif ? 'opacity-60' : ''}`}
              >
                {entrepot.est_principal && (
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-amber-500">
                      <Star className="w-3 h-3 mr-1 fill-white" />
                      Principal
                    </Badge>
                  </div>
                )}
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{entrepot.nom}</h3>
                      {entrepot.code && (
                        <Badge variant="outline" className="font-mono text-xs mt-1">
                          {entrepot.code}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-slate-600">
                    {entrepot.adresse && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{entrepot.adresse}{entrepot.ville && `, ${entrepot.ville}`}</span>
                      </div>
                    )}
                    {entrepot.telephone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <span>{entrepot.telephone}</span>
                      </div>
                    )}
                    {entrepot.responsable && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{entrepot.responsable}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Package className="w-4 h-4" />
                      <span className="text-sm">
                        {entrepot._count?.stocks || 0} produits • {getTotalStock(entrepot)} unités
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(entrepot)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(entrepot.id)}
                        disabled={entrepot.est_principal}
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

        {/* Dialog pour ajouter/modifier un entrepôt */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingEntrepot ? 'Modifier l\'entrepôt' : 'Nouvel entrepôt'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="nom">Nom de l'entrepôt *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                    placeholder="Ex: Entrepôt principal"
                  />
                </div>

                <div>
                  <Label htmlFor="code">Code</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="Ex: EP-01"
                  />
                </div>

                <div>
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    placeholder="+229 XX XX XX XX"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="adresse">Adresse</Label>
                <Input
                  id="adresse"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  placeholder="123 Rue du Commerce"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ville">Ville</Label>
                  <Input
                    id="ville"
                    value={formData.ville}
                    onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                    placeholder="Cotonou"
                  />
                </div>

                <div>
                  <Label htmlFor="responsable">Responsable</Label>
                  <Input
                    id="responsable"
                    value={formData.responsable}
                    onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                    placeholder="Nom du responsable"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <Label htmlFor="est_principal" className="text-base">Entrepôt principal</Label>
                  <p className="text-sm text-slate-600">Entrepôt par défaut pour les mouvements</p>
                </div>
                <Switch
                  id="est_principal"
                  checked={formData.est_principal}
                  onCheckedChange={(checked) => setFormData({ ...formData, est_principal: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <Label htmlFor="actif" className="text-base">Entrepôt actif</Label>
                  <p className="text-sm text-slate-600">L'entrepôt peut recevoir des mouvements</p>
                </div>
                <Switch
                  id="actif"
                  checked={formData.actif}
                  onCheckedChange={(checked) => setFormData({ ...formData, actif: checked })}
                />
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

