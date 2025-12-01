import React, { useState, useMemo } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  TrendingDown, 
  TrendingUp,
  Star,
  Clock,
  Search,
  ArrowUpDown
} from 'lucide-react';

export default function ComparaisonPrix({ 
  produits = [],
  fournisseurs = [],
  prixFournisseurs = [],
  onAddPrix,
  onUpdatePrix,
  onDeletePrix,
  isLoading = false 
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingPrix, setEditingPrix] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('prix'); // 'prix', 'fournisseur', 'produit'
  const [filterProduit, setFilterProduit] = useState('all');
  const [filterFournisseur, setFilterFournisseur] = useState('all');
  
  const [formData, setFormData] = useState({
    produit_id: '',
    fournisseur_id: '',
    prix_unitaire: '',
    quantite_min: 1,
    delai_livraison: '',
    date_validite: '',
    notes: '',
    est_actif: true
  });

  const resetForm = () => {
    setFormData({
      produit_id: '',
      fournisseur_id: '',
      prix_unitaire: '',
      quantite_min: 1,
      delai_livraison: '',
      date_validite: '',
      notes: '',
      est_actif: true
    });
    setEditingPrix(null);
  };

  const handleOpenDialog = (prix = null) => {
    if (prix) {
      setEditingPrix(prix);
      setFormData({
        produit_id: prix.produit_id || '',
        fournisseur_id: prix.fournisseur_id || '',
        prix_unitaire: prix.prix_unitaire || '',
        quantite_min: prix.quantite_min || 1,
        delai_livraison: prix.delai_livraison || '',
        date_validite: prix.date_validite ? new Date(prix.date_validite).toISOString().split('T')[0] : '',
        notes: prix.notes || '',
        est_actif: prix.est_actif !== undefined ? prix.est_actif : true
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
    
    const dataToSubmit = {
      ...formData,
      prix_unitaire: parseFloat(formData.prix_unitaire),
      quantite_min: parseInt(formData.quantite_min) || 1,
      delai_livraison: formData.delai_livraison ? parseInt(formData.delai_livraison) : null,
      date_validite: formData.date_validite ? new Date(formData.date_validite) : null,
      notes: formData.notes || null,
    };

    if (editingPrix) {
      onUpdatePrix({ ...dataToSubmit, id: editingPrix.id });
    } else {
      onAddPrix(dataToSubmit);
    }
    
    handleCloseDialog();
  };

  const handleDelete = (prixId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce prix fournisseur ?')) {
      onDeletePrix(prixId);
    }
  };

  // Enrichir les données avec les noms des produits et fournisseurs
  const enrichedPrix = useMemo(() => {
    return prixFournisseurs.map(prix => {
      const produit = produits.find(p => p.id === prix.produit_id);
      const fournisseur = fournisseurs.find(f => f.id === prix.fournisseur_id);
      return {
        ...prix,
        produit_nom: produit?.nom || 'Produit inconnu',
        fournisseur_nom: fournisseur?.nom || 'Fournisseur inconnu'
      };
    });
  }, [prixFournisseurs, produits, fournisseurs]);

  // Filtrage et tri
  const filteredPrix = useMemo(() => {
    let result = enrichedPrix;

    // Recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.produit_nom.toLowerCase().includes(term) ||
        p.fournisseur_nom.toLowerCase().includes(term)
      );
    }

    // Filtre par produit
    if (filterProduit && filterProduit !== 'all') {
      result = result.filter(p => p.produit_id === filterProduit);
    }

    // Filtre par fournisseur
    if (filterFournisseur && filterFournisseur !== 'all') {
      result = result.filter(p => p.fournisseur_id === filterFournisseur);
    }

    // Tri
    result.sort((a, b) => {
      switch (sortBy) {
        case 'prix':
          return a.prix_unitaire - b.prix_unitaire;
        case 'fournisseur':
          return a.fournisseur_nom.localeCompare(b.fournisseur_nom);
        case 'produit':
          return a.produit_nom.localeCompare(b.produit_nom);
        default:
          return 0;
      }
    });

    return result;
  }, [enrichedPrix, searchTerm, filterProduit, filterFournisseur, sortBy]);

  // Trouver le meilleur prix par produit
  const meilleursPrix = useMemo(() => {
    const prixParProduit = {};
    enrichedPrix.forEach(prix => {
      if (!prixParProduit[prix.produit_id] || prix.prix_unitaire < prixParProduit[prix.produit_id].prix_unitaire) {
        prixParProduit[prix.produit_id] = prix;
      }
    });
    return new Set(Object.values(prixParProduit).map(p => p.id));
  }, [enrichedPrix]);

  // Statistiques
  const stats = useMemo(() => {
    if (enrichedPrix.length === 0) return null;
    
    const prixValues = enrichedPrix.map(p => p.prix_unitaire);
    const moyenne = prixValues.reduce((a, b) => a + b, 0) / prixValues.length;
    const min = Math.min(...prixValues);
    const max = Math.max(...prixValues);
    const ecart = max - min;
    const economiesPotentielles = enrichedPrix.reduce((acc, prix) => {
      const meilleurPrix = enrichedPrix
        .filter(p => p.produit_id === prix.produit_id)
        .reduce((min, p) => p.prix_unitaire < min ? p.prix_unitaire : min, Infinity);
      return acc + (prix.prix_unitaire - meilleurPrix);
    }, 0);

    return { moyenne, min, max, ecart, economiesPotentielles };
  }, [enrichedPrix]);

  const getProduitNom = (id) => produits.find(p => p.id === id)?.nom || '';
  const getFournisseurNom = (id) => fournisseurs.find(f => f.id === id)?.nom || '';

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-slate-500">Prix minimum</p>
                  <p className="text-lg font-bold text-green-600">
                    {stats.min.toLocaleString()} FCFA
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-red-600" />
                <div>
                  <p className="text-sm text-slate-500">Prix maximum</p>
                  <p className="text-lg font-bold text-red-600">
                    {stats.max.toLocaleString()} FCFA
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-slate-500">Prix moyen</p>
                  <p className="text-lg font-bold text-blue-600">
                    {Math.round(stats.moyenne).toLocaleString()} FCFA
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="text-sm text-slate-500">Économies potentielles</p>
                  <p className="text-lg font-bold text-amber-600">
                    {Math.round(stats.economiesPotentielles).toLocaleString()} FCFA
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tableau principal */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Comparaison des prix fournisseurs
          </CardTitle>
          <Button onClick={() => handleOpenDialog()} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un prix
          </Button>
        </CardHeader>
        <CardContent>
          {/* Filtres */}
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterProduit} onValueChange={setFilterProduit}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tous les produits" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les produits</SelectItem>
                {produits.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterFournisseur} onValueChange={setFilterFournisseur}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tous les fournisseurs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les fournisseurs</SelectItem>
                {fournisseurs.map(f => (
                  <SelectItem key={f.id} value={f.id}>{f.nom}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="prix">Prix</SelectItem>
                <SelectItem value="produit">Produit</SelectItem>
                <SelectItem value="fournisseur">Fournisseur</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredPrix.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <TrendingDown className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Aucun prix fournisseur enregistré</p>
              <p className="text-sm">Ajoutez des prix pour comparer les offres</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead>Fournisseur</TableHead>
                  <TableHead className="text-right">Prix unitaire</TableHead>
                  <TableHead className="text-center">Qté min</TableHead>
                  <TableHead className="text-center">Délai</TableHead>
                  <TableHead className="text-center">Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPrix.map((prix) => (
                  <TableRow 
                    key={prix.id}
                    className={meilleursPrix.has(prix.id) ? 'bg-green-50' : ''}
                  >
                    <TableCell className="font-medium">
                      {prix.produit_nom}
                    </TableCell>
                    <TableCell>{prix.fournisseur_nom}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {meilleursPrix.has(prix.id) && (
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        )}
                        <span className={meilleursPrix.has(prix.id) ? 'font-bold text-green-600' : ''}>
                          {prix.prix_unitaire.toLocaleString()} FCFA
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {prix.quantite_min || 1}
                    </TableCell>
                    <TableCell className="text-center">
                      {prix.delai_livraison ? (
                        <div className="flex items-center justify-center gap-1">
                          <Clock className="w-3 h-3" />
                          {prix.delai_livraison}j
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={prix.est_actif ? "default" : "secondary"}>
                        {prix.est_actif ? 'Actif' : 'Inactif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleOpenDialog(prix)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(prix.id)}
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
        </CardContent>
      </Card>

      {/* Dialog pour ajouter/modifier un prix */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingPrix ? 'Modifier le prix' : 'Nouveau prix fournisseur'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="produit_id">Produit *</Label>
              <Select
                value={formData.produit_id}
                onValueChange={(value) => setFormData({ ...formData, produit_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un produit" />
                </SelectTrigger>
                <SelectContent>
                  {produits.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="fournisseur_id">Fournisseur *</Label>
              <Select
                value={formData.fournisseur_id}
                onValueChange={(value) => setFormData({ ...formData, fournisseur_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un fournisseur" />
                </SelectTrigger>
                <SelectContent>
                  {fournisseurs.map(f => (
                    <SelectItem key={f.id} value={f.id}>{f.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="prix_unitaire">Prix unitaire (FCFA) *</Label>
                <Input
                  id="prix_unitaire"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.prix_unitaire}
                  onChange={(e) => setFormData({ ...formData, prix_unitaire: e.target.value })}
                  required
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="quantite_min">Quantité minimum</Label>
                <Input
                  id="quantite_min"
                  type="number"
                  min="1"
                  value={formData.quantite_min}
                  onChange={(e) => setFormData({ ...formData, quantite_min: e.target.value })}
                  placeholder="1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="delai_livraison">Délai de livraison (jours)</Label>
                <Input
                  id="delai_livraison"
                  type="number"
                  min="0"
                  value={formData.delai_livraison}
                  onChange={(e) => setFormData({ ...formData, delai_livraison: e.target.value })}
                  placeholder="Ex: 7"
                />
              </div>

              <div>
                <Label htmlFor="date_validite">Date de validité</Label>
                <Input
                  id="date_validite"
                  type="date"
                  value={formData.date_validite}
                  onChange={(e) => setFormData({ ...formData, date_validite: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Informations supplémentaires..."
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
    </div>
  );
}

