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
  Plus, 
  Pencil, 
  Trash2, 
  Building2, 
  CreditCard,
  Star,
  TrendingUp,
  TrendingDown,
  Wallet
} from 'lucide-react';

const COULEURS_COMPTE = [
  '#3B82F6', // blue
  '#10B981', // emerald
  '#8B5CF6', // violet
  '#F59E0B', // amber
  '#EF4444', // red
  '#06B6D4', // cyan
  '#EC4899', // pink
  '#6366F1', // indigo
];

export default function ComptesBancaires({
  comptes = [],
  onAdd,
  onUpdate,
  onDelete,
  isLoading = false,
  formatMontant = (m) => `${m?.toLocaleString() || 0} FCFA`,
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingCompte, setEditingCompte] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    numero_compte: '',
    banque: '',
    iban: '',
    bic: '',
    solde_initial: '',
    devise: 'FCFA',
    est_principal: false,
    actif: true,
    couleur: '#3B82F6',
  });

  const resetForm = () => {
    setFormData({
      nom: '',
      numero_compte: '',
      banque: '',
      iban: '',
      bic: '',
      solde_initial: '',
      devise: 'FCFA',
      est_principal: false,
      actif: true,
      couleur: '#3B82F6',
    });
    setEditingCompte(null);
  };

  const handleOpenDialog = (compte = null) => {
    if (compte) {
      setEditingCompte(compte);
      setFormData({
        nom: compte.nom || '',
        numero_compte: compte.numero_compte || '',
        banque: compte.banque || '',
        iban: compte.iban || '',
        bic: compte.bic || '',
        solde_initial: compte.solde_initial?.toString() || '',
        devise: compte.devise || 'FCFA',
        est_principal: compte.est_principal || false,
        actif: compte.actif !== undefined ? compte.actif : true,
        couleur: compte.couleur || '#3B82F6',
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
      solde_initial: parseFloat(formData.solde_initial) || 0,
    };

    if (editingCompte) {
      onUpdate({ ...dataToSubmit, id: editingCompte.id });
    } else {
      onAdd(dataToSubmit);
    }
    
    handleCloseDialog();
  };

  const handleDelete = (compteId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce compte bancaire ?')) {
      onDelete(compteId);
    }
  };

  // Calcul des totaux
  const totaux = comptes.reduce((acc, compte) => {
    if (compte.actif) {
      acc.soldeTotal += compte.solde_actuel || 0;
      if (compte.solde_actuel >= 0) {
        acc.positif += compte.solde_actuel;
      } else {
        acc.negatif += Math.abs(compte.solde_actuel);
      }
    }
    return acc;
  }, { soldeTotal: 0, positif: 0, negatif: 0 });

  return (
    <div className="space-y-6">
      {/* Résumé des comptes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-600 to-blue-500 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Wallet className="w-8 h-8 opacity-80" />
              <div>
                <p className="text-sm text-blue-100">Solde total</p>
                <p className="text-2xl font-bold">{formatMontant(totaux.soldeTotal)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-emerald-500" />
              <div>
                <p className="text-sm text-slate-500">Comptes positifs</p>
                <p className="text-xl font-bold text-emerald-600">{formatMontant(totaux.positif)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-sm text-slate-500">Comptes négatifs</p>
                <p className="text-xl font-bold text-red-600">{formatMontant(totaux.negatif)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des comptes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Comptes bancaires
          </CardTitle>
          <Button onClick={() => handleOpenDialog()} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau compte
          </Button>
        </CardHeader>
        <CardContent>
          {comptes.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Aucun compte bancaire configuré</p>
              <p className="text-sm">Ajoutez vos comptes pour suivre votre trésorerie</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {comptes.map((compte) => (
                <Card 
                  key={compte.id} 
                  className={`relative overflow-hidden ${!compte.actif ? 'opacity-60' : ''}`}
                  style={{ borderTopColor: compte.couleur, borderTopWidth: '4px' }}
                >
                  {compte.est_principal && (
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-amber-500">
                        <Star className="w-3 h-3 mr-1 fill-white" />
                        Principal
                      </Badge>
                    </div>
                  )}
                  <CardContent className="p-4">
                    <div className="mb-4">
                      <h3 className="font-semibold text-lg">{compte.nom}</h3>
                      {compte.banque && (
                        <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                          <Building2 className="w-4 h-4" />
                          {compte.banque}
                        </div>
                      )}
                      {compte.numero_compte && (
                        <p className="text-xs text-slate-400 font-mono mt-1">
                          ****{compte.numero_compte.slice(-4)}
                        </p>
                      )}
                    </div>

                    <div className="text-center py-4 bg-slate-50 rounded-lg mb-4">
                      <p className="text-sm text-slate-500">Solde actuel</p>
                      <p className={`text-2xl font-bold ${
                        compte.solde_actuel >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {formatMontant(compte.solde_actuel)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <span>{compte._count?.transactions || 0} transactions</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(compte)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(compte.id)}
                          disabled={compte.est_principal}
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

      {/* Dialog pour ajouter/modifier un compte */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingCompte ? 'Modifier le compte' : 'Nouveau compte bancaire'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="nom">Nom du compte *</Label>
              <Input
                id="nom"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                required
                placeholder="Ex: Compte courant principal"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="banque">Banque</Label>
                <Input
                  id="banque"
                  value={formData.banque}
                  onChange={(e) => setFormData({ ...formData, banque: e.target.value })}
                  placeholder="Ex: BOA, Ecobank..."
                />
              </div>
              <div>
                <Label htmlFor="numero_compte">N° de compte</Label>
                <Input
                  id="numero_compte"
                  value={formData.numero_compte}
                  onChange={(e) => setFormData({ ...formData, numero_compte: e.target.value })}
                  placeholder="XXXXXXXXXXXX"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="iban">IBAN</Label>
                <Input
                  id="iban"
                  value={formData.iban}
                  onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                  placeholder="BJ..."
                />
              </div>
              <div>
                <Label htmlFor="bic">BIC/SWIFT</Label>
                <Input
                  id="bic"
                  value={formData.bic}
                  onChange={(e) => setFormData({ ...formData, bic: e.target.value })}
                  placeholder="XXXXXXXX"
                />
              </div>
            </div>

            {!editingCompte && (
              <div>
                <Label htmlFor="solde_initial">Solde initial</Label>
                <Input
                  id="solde_initial"
                  type="number"
                  step="0.01"
                  value={formData.solde_initial}
                  onChange={(e) => setFormData({ ...formData, solde_initial: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            )}

            <div>
              <Label>Couleur du compte</Label>
              <div className="flex gap-2 mt-2">
                {COULEURS_COMPTE.map((couleur) => (
                  <button
                    key={couleur}
                    type="button"
                    className={`w-8 h-8 rounded-full transition-transform ${
                      formData.couleur === couleur ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
                    }`}
                    style={{ backgroundColor: couleur }}
                    onClick={() => setFormData({ ...formData, couleur })}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div>
                <Label htmlFor="est_principal" className="text-base">Compte principal</Label>
                <p className="text-sm text-slate-600">Utilisé par défaut pour les paiements</p>
              </div>
              <Switch
                id="est_principal"
                checked={formData.est_principal}
                onCheckedChange={(checked) => setFormData({ ...formData, est_principal: checked })}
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

