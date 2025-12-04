import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Bell,
  BellOff,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  CreditCard,
  Repeat,
  MoreHorizontal,
  Trash2,
  ShoppingCart,
  Users,
  Building2
} from 'lucide-react';

const TYPES_ALERTE = [
  { value: 'Facture', label: 'Facture client', icon: FileText },
  { value: 'Fournisseur', label: 'Paiement fournisseur', icon: ShoppingCart },
  { value: 'Salaire', label: 'Salaire', icon: Users },
  { value: 'Impot', label: 'Impôt / Taxe', icon: Building2 },
  { value: 'Emprunt', label: 'Échéance emprunt', icon: CreditCard },
  { value: 'Abonnement', label: 'Abonnement', icon: Repeat },
  { value: 'Autre', label: 'Autre', icon: MoreHorizontal },
];

const PRIORITES = [
  { value: 'Basse', label: 'Basse', color: 'bg-slate-100 text-slate-700' },
  { value: 'Normale', label: 'Normale', color: 'bg-blue-100 text-blue-700' },
  { value: 'Haute', label: 'Haute', color: 'bg-orange-100 text-orange-700' },
  { value: 'Urgente', label: 'Urgente', color: 'bg-red-100 text-red-700' },
];

const STATUTS = [
  { value: 'Active', label: 'Active', color: 'bg-amber-100 text-amber-700' },
  { value: 'Traitée', label: 'Traitée', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'Ignorée', label: 'Ignorée', color: 'bg-slate-100 text-slate-500' },
];

export default function AlertesEcheances({
  alertes = [],
  onAdd,
  onUpdate,
  onDelete,
  isLoading = false,
  formatMontant = (m) => `${m?.toLocaleString() || 0} FCFA`,
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [filterStatut, setFilterStatut] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [formData, setFormData] = useState({
    type: 'Autre',
    titre: '',
    description: '',
    montant: '',
    date_echeance: '',
    jours_avant: 7,
    priorite: 'Normale',
  });

  const resetForm = () => {
    setFormData({
      type: 'Autre',
      titre: '',
      description: '',
      montant: '',
      date_echeance: '',
      jours_avant: 7,
      priorite: 'Normale',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      ...formData,
      montant: formData.montant ? parseFloat(formData.montant) : null,
    });
    setShowDialog(false);
    resetForm();
  };

  const handleUpdateStatut = (alerteId, newStatut) => {
    onUpdate({ id: alerteId, statut: newStatut });
  };

  // Filtrage et tri des alertes
  const alertesFiltrees = useMemo(() => {
    let result = [...alertes];

    if (filterStatut !== 'all') {
      result = result.filter(a => a.statut === filterStatut);
    }

    if (filterType !== 'all') {
      result = result.filter(a => a.type === filterType);
    }

    // Trier par date d'échéance
    result.sort((a, b) => new Date(a.date_echeance) - new Date(b.date_echeance));

    return result;
  }, [alertes, filterStatut, filterType]);

  // Statistiques
  const stats = useMemo(() => {
    const now = new Date();
    const actives = alertes.filter(a => a.statut === 'Active');
    const enRetard = actives.filter(a => new Date(a.date_echeance) < now);
    const proche = actives.filter(a => {
      const echeance = new Date(a.date_echeance);
      const diffDays = Math.ceil((echeance - now) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 7;
    });
    const montantTotal = actives.reduce((sum, a) => sum + (a.montant || 0), 0);

    return { actives: actives.length, enRetard: enRetard.length, proche: proche.length, montantTotal };
  }, [alertes]);

  const getJoursRestants = (dateEcheance) => {
    const now = new Date();
    const echeance = new Date(dateEcheance);
    const diffDays = Math.ceil((echeance - now) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getTypeIcon = (type) => {
    const typeInfo = TYPES_ALERTE.find(t => t.value === type);
    return typeInfo?.icon || MoreHorizontal;
  };

  return (
    <div className="space-y-6">
      {/* Résumé */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className={stats.enRetard > 0 ? 'border-red-200 bg-red-50' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className={`w-8 h-8 ${stats.enRetard > 0 ? 'text-red-500' : 'text-slate-300'}`} />
              <div>
                <p className="text-sm text-slate-500">En retard</p>
                <p className={`text-2xl font-bold ${stats.enRetard > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                  {stats.enRetard}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className={stats.proche > 0 ? 'border-amber-200 bg-amber-50' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className={`w-8 h-8 ${stats.proche > 0 ? 'text-amber-500' : 'text-slate-300'}`} />
              <div>
                <p className="text-sm text-slate-500">Cette semaine</p>
                <p className={`text-2xl font-bold ${stats.proche > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                  {stats.proche}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Bell className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-sm text-slate-500">Alertes actives</p>
                <p className="text-2xl font-bold text-blue-600">{stats.actives}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-emerald-500" />
              <div>
                <p className="text-sm text-slate-500">Montant à prévoir</p>
                <p className="text-xl font-bold text-emerald-600">{formatMontant(stats.montantTotal)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des alertes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Alertes d'échéances
          </CardTitle>
          <Button onClick={() => setShowDialog(true)} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle alerte
          </Button>
        </CardHeader>
        <CardContent>
          {/* Filtres */}
          <div className="flex gap-4 mb-4">
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {STATUTS.map(s => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {TYPES_ALERTE.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {alertesFiltrees.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <BellOff className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Aucune alerte</p>
              <p className="text-sm">Créez des alertes pour ne rien oublier</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alertesFiltrees.map((alerte) => {
                const joursRestants = getJoursRestants(alerte.date_echeance);
                const TypeIcon = getTypeIcon(alerte.type);
                const prioriteInfo = PRIORITES.find(p => p.value === alerte.priorite);
                const statutInfo = STATUTS.find(s => s.value === alerte.statut);

                return (
                  <div
                    key={alerte.id}
                    className={`p-4 rounded-lg border ${
                      alerte.statut !== 'Active' ? 'bg-slate-50 opacity-60' :
                      joursRestants < 0 ? 'bg-red-50 border-red-200' :
                      joursRestants <= 7 ? 'bg-amber-50 border-amber-200' :
                      'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          joursRestants < 0 ? 'bg-red-100' :
                          joursRestants <= 7 ? 'bg-amber-100' :
                          'bg-slate-100'
                        }`}>
                          <TypeIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{alerte.titre}</h4>
                          {alerte.description && (
                            <p className="text-sm text-slate-600 mt-1">{alerte.description}</p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Badge className={prioriteInfo?.color}>{alerte.priorite}</Badge>
                            <Badge className={statutInfo?.color}>{alerte.statut}</Badge>
                            {alerte.montant && (
                              <Badge variant="outline">{formatMontant(alerte.montant)}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="w-4 h-4" />
                          {new Date(alerte.date_echeance).toLocaleDateString('fr-FR')}
                        </div>
                        <p className={`text-sm font-medium mt-1 ${
                          joursRestants < 0 ? 'text-red-600' :
                          joursRestants <= 7 ? 'text-amber-600' :
                          'text-slate-500'
                        }`}>
                          {joursRestants < 0 
                            ? `${Math.abs(joursRestants)} jour(s) de retard`
                            : joursRestants === 0 
                            ? "Aujourd'hui !"
                            : `Dans ${joursRestants} jour(s)`
                          }
                        </p>
                        {alerte.statut === 'Active' && (
                          <div className="flex gap-1 mt-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatut(alerte.id, 'Traitée')}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Traiter
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600"
                              onClick={() => onDelete(alerte.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog pour nouvelle alerte */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvelle alerte d'échéance</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="type">Type d'alerte</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES_ALERTE.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="titre">Titre *</Label>
              <Input
                id="titre"
                value={formData.titre}
                onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                required
                placeholder="Ex: Facture client ABC"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Détails supplémentaires..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="montant">Montant</Label>
                <Input
                  id="montant"
                  type="number"
                  value={formData.montant}
                  onChange={(e) => setFormData({ ...formData, montant: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="date_echeance">Date d'échéance *</Label>
                <Input
                  id="date_echeance"
                  type="date"
                  value={formData.date_echeance}
                  onChange={(e) => setFormData({ ...formData, date_echeance: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="priorite">Priorité</Label>
                <Select
                  value={formData.priorite}
                  onValueChange={(value) => setFormData({ ...formData, priorite: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITES.map(p => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="jours_avant">Rappel (jours avant)</Label>
                <Input
                  id="jours_avant"
                  type="number"
                  min="1"
                  value={formData.jours_avant}
                  onChange={(e) => setFormData({ ...formData, jours_avant: parseInt(e.target.value) || 7 })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Création...' : 'Créer l\'alerte'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

