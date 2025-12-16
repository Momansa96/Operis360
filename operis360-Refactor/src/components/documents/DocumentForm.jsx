import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

export default function DocumentForm({ type, onClose, document, isEdit = false }) {
  const queryClient = useQueryClient();
  const isDevis = type === 'devis';

  // Parse items/lignes if it's a string
  const parseLignes = () => {
    if (!document) return [];
    const items = document.items || document.lignes;
    if (typeof items === 'string') {
      try {
        return JSON.parse(items);
      } catch (e) {
        return [];
      }
    }
    return items || [];
  };

  const [formData, setFormData] = useState({
    client_id: document?.client_id || '',
    date_emission: document?.date_emission ? new Date(document.date_emission).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    date_validite: document?.date_validite ? new Date(document.date_validite).toISOString().split('T')[0] : '',
    date_echeance: document?.date_echeance ? new Date(document.date_echeance).toISOString().split('T')[0] : '',
    lignes: parseLignes(),
    notes: document?.notes || '',
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: async () => {
      // Charger les produits avec leurs groupes de taxe
      const response = await fetch('/api/produits');
      if (!response.ok) throw new Error('Erreur chargement produits');
      return response.json();
    },
  });

  const { data: groupesTaxe = [] } = useQuery({
    queryKey: ['groupes-taxe'],
    queryFn: async () => {
      const response = await fetch('/api/groupes-taxe');
      if (!response.ok) throw new Error('Erreur chargement groupes de taxe');
      return response.json();
    },
  });

  const { data: config } = useQuery({
    queryKey: ['config'],
    queryFn: async () => {
      const configs = await base44.entities.Configuration.list();
      return configs[0];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const client = clients.find(c => c.id === data.client_id);

      // Générer le numéro
      const now = new Date();
      const year = now.getFullYear();
      const prefix = isDevis ? 'DEV' : 'FAC';
      const numero = `${prefix}-${year}-${String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')}`;

      const docData = {
        ...data,
        [isDevis ? 'numero_devis' : 'numero_facture']: numero,
        client_nom: client?.nom || '',
      };

      if (isDevis) {
        return base44.entities.Devis.create(docData);
      } else {
        return base44.entities.Facture.create(docData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [isDevis ? 'devis' : 'factures'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements'] });
      toast.success(`✅ ${isDevis ? 'Devis' : 'Facture'} créé${isDevis ? '' : ' et stock mis à jour'} avec succès`);
      onClose();
    },
    onError: (error) => {
      console.error(`Erreur création ${isDevis ? 'devis' : 'facture'}:`, error);
      toast.error(error.message || `Erreur lors de la création du ${isDevis ? 'devis' : 'facture'}`, {
        duration: 8000,
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      if (isDevis) {
        return base44.entities.Devis.update(document.id, data);
      } else {
        return base44.entities.Facture.update(document.id, data);
      }
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: [isDevis ? 'devis' : 'factures'] });
      toast.success(response?.message || `${isDevis ? 'Devis' : 'Facture'} modifié avec succès`);
      onClose();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    }
  });

  const addLigne = () => {
    setFormData({
      ...formData,
      lignes: [...formData.lignes, {
        produit_id: '',
        produit_nom: '',
        quantite: 1,
        prix_unitaire_ht: 0,
        remise: 0,
        appliquer_tva: false,
        tva: config?.taux_tva_defaut || 18,
        groupe_taxe_code: null,
        total_ht: 0,
      }]
    });
  };

  const updateLigne = (index, field, value) => {
    const newLignes = [...formData.lignes];
    newLignes[index][field] = value;

    if (field === 'produit_id') {
      const produit = produits.find(p => p.id === value);
      if (produit) {
        newLignes[index].produit_nom = produit.nom;
        newLignes[index].prix_unitaire_ht = produit.prix_vente_ht || 0;
        
        // Appliquer la TVA du groupe de taxation du produit
        if (produit.groupe_taxe_id) {
          const groupeTaxe = groupesTaxe.find(g => g.id === produit.groupe_taxe_id);
          if (groupeTaxe) {
            newLignes[index].tva = groupeTaxe.taux;
            newLignes[index].groupe_taxe_code = groupeTaxe.code;
            // Cocher automatiquement "Appliquer la TVA" si le taux > 0
            newLignes[index].appliquer_tva = groupeTaxe.taux > 0;
            console.log(`✅ TVA ${groupeTaxe.taux}% appliquée depuis groupe ${groupeTaxe.nom} (${groupeTaxe.code})`);
          } else {
            newLignes[index].tva = config?.taux_tva_defaut || 18;
            newLignes[index].appliquer_tva = (config?.taux_tva_defaut || 18) > 0;
          }
        } else {
          // Si pas de groupe de taxe, utiliser la TVA par défaut
          newLignes[index].tva = config?.taux_tva_defaut || 18;
          newLignes[index].appliquer_tva = (config?.taux_tva_defaut || 18) > 0;
        }
      }
    }

    // Calculer le total HT avec remise en pourcentage
    const quantite = parseFloat(newLignes[index].quantite) || 0;
    const prixUnitaire = parseFloat(newLignes[index].prix_unitaire_ht) || 0;
    const remisePourcent = parseFloat(newLignes[index].remise) || 0;

    const sousTotal = quantite * prixUnitaire;
    const montantRemise = sousTotal * (remisePourcent / 100);
    newLignes[index].total_ht = sousTotal - montantRemise;

    setFormData({ ...formData, lignes: newLignes });
  };

  const removeLigne = (index) => {
    const newLignes = formData.lignes.filter((_, i) => i !== index);
    setFormData({ ...formData, lignes: newLignes });
  };

  const calculateTotals = () => {
    const montant_ht = formData.lignes.reduce((sum, ligne) => sum + (ligne.total_ht || 0), 0);
    const montant_tva = formData.lignes.reduce((sum, ligne) => {
      // N'appliquer la TVA que si la checkbox est cochée
      if (!ligne.appliquer_tva) return sum;
      const tva = (ligne.total_ht || 0) * ((ligne.tva || 0) / 100);
      return sum + tva;
    }, 0);
    const montant_ttc = montant_ht + montant_tva;

    return { montant_ht, montant_tva, montant_ttc, montant_total: montant_ttc };
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.client_id) {
      toast.error('Veuillez sélectionner un client');
      return;
    }

    if (formData.lignes.length === 0) {
      toast.error('Veuillez ajouter au moins une ligne');
      return;
    }

    const totals = calculateTotals();
    const dataToSubmit = { ...formData, ...totals };

    if (isEdit) {
      updateMutation.mutate(dataToSubmit);
    } else {
      createMutation.mutate(dataToSubmit);
    }
  };

  const totals = calculateTotals();

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-2 overflow-y-auto">
      <Card className="w-full max-w-4xl my-4 max-h-[95vh] flex flex-col">
        <CardHeader className="py-3 px-4 flex-shrink-0">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg">{isEdit ? 'Modifier' : 'Nouveau'} {isDevis ? 'devis' : 'facture'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto px-4 py-3">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Client *</Label>
                <Select value={formData.client_id} onValueChange={(value) => setFormData({...formData, client_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map(client => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Date d'émission *</Label>
                <Input
                  type="date"
                  value={formData.date_emission}
                  onChange={(e) => setFormData({...formData, date_emission: e.target.value})}
                  required
                />
              </div>

              <div>
                <Label>{isDevis ? 'Date de validité' : "Date d'échéance"} *</Label>
                <Input
                  type="date"
                  value={isDevis ? formData.date_validite : formData.date_echeance}
                  onChange={(e) => setFormData({
                    ...formData,
                    [isDevis ? 'date_validite' : 'date_echeance']: e.target.value
                  })}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label className="text-sm font-semibold">Lignes du document *</Label>
                <Button type="button" variant="outline" size="sm" onClick={addLigne}>
                  <Plus className="w-3 h-3 mr-1" />
                  <span className="text-xs">Ajouter</span>
                </Button>
              </div>

              <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
                {formData.lignes.map((ligne, index) => (
                  <div key={index} className="p-2 bg-slate-50 rounded-lg space-y-2 border border-slate-200">
                    <div className="grid grid-cols-12 gap-2 text-xs">
                      <div className="col-span-3">
                        <Label className="text-[10px]">Produit *</Label>
                        <Select
                          value={ligne.produit_id}
                          onValueChange={(value) => updateLigne(index, 'produit_id', value)}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {produits.map(produit => (
                              <SelectItem key={produit.id} value={produit.id}>
                                {produit.nom}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="col-span-2">
                        <Label className="text-[10px]">Qté *</Label>
                        <Input
                          type="number"
                          value={ligne.quantite}
                          onChange={(e) => updateLigne(index, 'quantite', e.target.value)}
                          min="0"
                          step="0.01"
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="col-span-2">
                        <Label className="text-[10px]">P.U. HT *</Label>
                        <Input
                          type="number"
                          value={ligne.prix_unitaire_ht}
                          onChange={(e) => updateLigne(index, 'prix_unitaire_ht', e.target.value)}
                          min="0"
                          step="0.01"
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="col-span-2">
                        <Label className="text-[10px]">Rem. %</Label>
                        <Input
                          type="number"
                          value={ligne.remise || 0}
                          onChange={(e) => updateLigne(index, 'remise', e.target.value)}
                          min="0"
                          max="100"
                          step="0.01"
                          placeholder="0"
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="col-span-3">
                        <Label className="text-[10px]">Total HT</Label>
                        <Input
                          type="number"
                          value={ligne.total_ht.toFixed(2)}
                          disabled
                          className="h-8 text-xs font-semibold bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center space-x-1">
                          <Checkbox
                            id={`tva-${index}`}
                            checked={ligne.appliquer_tva || false}
                            onCheckedChange={(checked) => updateLigne(index, 'appliquer_tva', checked)}
                            className="h-3 w-3"
                          />
                          <Label htmlFor={`tva-${index}`} className="text-[10px] font-normal cursor-pointer whitespace-nowrap">
                            TVA
                          </Label>
                        </div>

                        {ligne.appliquer_tva && (
                          <div className="flex items-center gap-1">
                            <Label className="text-[10px] whitespace-nowrap">
                              {ligne.groupe_taxe_code && (
                                <span className="font-semibold text-green-600">
                                  ({ligne.groupe_taxe_code})
                                </span>
                              )}
                            </Label>
                            <Input
                              type="number"
                              value={ligne.tva || 0}
                              onChange={(e) => updateLigne(index, 'tva', e.target.value)}
                              min="0"
                              max="100"
                              step="0.01"
                              placeholder="18"
                              className="w-12 h-6 text-[10px] px-1"
                            />
                            <span className="text-[10px]">%</span>
                          </div>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeLigne(index)}
                        className="h-6 px-2"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg space-y-1 border border-slate-200">
              <div className="flex justify-between text-xs">
                <span>Total HT:</span>
                <span className="font-semibold">{totals.montant_ht.toFixed(2)} FCFA</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>TVA:</span>
                <span className="font-semibold">{totals.montant_tva.toFixed(2)} FCFA</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t pt-1">
                <span>Total TTC:</span>
                <span>{totals.montant_ttc.toFixed(2)} FCFA</span>
              </div>
            </div>

            <div>
              <Label className="text-sm">Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                rows={2}
                placeholder="Notes ou conditions particulières..."
                className="text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t sticky bottom-0 bg-white">
              <Button type="button" variant="outline" onClick={onClose} size="sm">
                Annuler
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} size="sm">
                {isEdit
                  ? (updateMutation.isPending ? 'Modification...' : 'Modifier')
                  : (createMutation.isPending ? 'Création...' : `Créer`)}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}