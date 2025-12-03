import React, { useState, useMemo } from 'react';
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  ChevronRight,
  Package,
  Users,
  ShoppingCart
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const formatMontant = (montant) => {
  if (montant === null || montant === undefined) return '0 XOF';
  return Number(montant).toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function HistoriqueAchats({ fournisseurs = [], produits = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFournisseur, setFilterFournisseur] = useState('all');
  const [filterPeriode, setFilterPeriode] = useState('all');
  const [expandedProduit, setExpandedProduit] = useState(null);

  const { data: achats = [], isLoading } = useQuery({
    queryKey: ['achats'],
    queryFn: () => base44.entities.AchatFournisseur.list('-date_achat'),
    initialData: [],
  });

  const historiqueParProduit = useMemo(() => {
    const achatsAvecLignes = achats.map(achat => {
      let lignes = [];
      try {
        // Le champ s'appelle 'items' dans la base, pas 'lignes'
        const itemsData = achat.items || achat.lignes;
        lignes = typeof itemsData === 'string' ? JSON.parse(itemsData) : itemsData || [];
      } catch (e) {
        console.error('Error parsing items/lignes:', e);
        lignes = [];
      }
      return {
        ...achat,
        lignes: lignes
      };
    });

    let achatsFiltered = achatsAvecLignes;
    if (filterPeriode !== 'all') {
      const now = new Date();
      const daysAgo = parseInt(filterPeriode);
      const dateLimit = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      achatsFiltered = achatsFiltered.filter(a => new Date(a.date_achat) >= dateLimit);
    }

    if (filterFournisseur !== 'all') {
      achatsFiltered = achatsFiltered.filter(a => a.fournisseur_id === filterFournisseur);
    }

    const groupedData = {};
    achatsFiltered.forEach(achat => {
      achat.lignes.forEach(ligne => {
        const produitId = ligne.produit_id;
        if (!groupedData[produitId]) {
          groupedData[produitId] = {
            produit_id: produitId,
            produit_nom: ligne.produit_nom,
            achats: []
          };
        }
        groupedData[produitId].achats.push({
          date_achat: achat.date_achat,
          fournisseur_id: achat.fournisseur_id,
          fournisseur_nom: fournisseurs.find(f => f.id === achat.fournisseur_id)?.nom || 'Inconnu',
          quantite: ligne.quantite,
          prix_unitaire_ht: ligne.prix_unitaire_ht,
          total_ht: ligne.total_ht
        });
      });
    });

    const result = Object.values(groupedData).map(item => {
      const prix = item.achats.map(a => a.prix_unitaire_ht);
      const prixMoyen = prix.reduce((sum, p) => sum + p, 0) / prix.length;
      const prixMin = Math.min(...prix);
      const prixMax = Math.max(...prix);

      const dernierAchat = item.achats[0];

      const fournisseurCounts = {};
      item.achats.forEach(a => {
        fournisseurCounts[a.fournisseur_id] = (fournisseurCounts[a.fournisseur_id] || 0) + 1;
      });
      const fournisseurPlusUtilise = Object.entries(fournisseurCounts)
        .sort((a, b) => b[1] - a[1])[0];
      const fournisseurNom = fournisseurs.find(f => f.id === fournisseurPlusUtilise[0])?.nom || 'Inconnu';

      let tendance = 'stable';
      if (item.achats.length >= 6) {
        const derniers3 = item.achats.slice(0, 3).map(a => a.prix_unitaire_ht);
        const precedents3 = item.achats.slice(3, 6).map(a => a.prix_unitaire_ht);
        const moyDerniers = derniers3.reduce((a, b) => a + b, 0) / derniers3.length;
        const moyPrecedents = precedents3.reduce((a, b) => a + b, 0) / precedents3.length;
        const diff = ((moyDerniers - moyPrecedents) / moyPrecedents) * 100;
        if (diff > 5) tendance = 'hausse';
        else if (diff < -5) tendance = 'baisse';
      }

      return {
        ...item,
        prixMoyen,
        prixMin,
        prixMax,
        dernierPrix: dernierAchat.prix_unitaire_ht,
        dernierDate: dernierAchat.date_achat,
        fournisseurPlusUtilise: fournisseurNom,
        nbAchats: item.achats.length,
        tendance
      };
    });

    if (searchTerm) {
      return result.filter(item =>
        item.produit_nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return result.sort((a, b) => a.produit_nom.localeCompare(b.produit_nom));
  }, [achats, fournisseurs, filterFournisseur, filterPeriode, searchTerm]);

  const stats = useMemo(() => {
    const nbProduits = historiqueParProduit.length;
    const nbFournisseurs = new Set(
      historiqueParProduit.flatMap(p => p.achats.map(a => a.fournisseur_id))
    ).size;
    const montantTotal = historiqueParProduit.reduce((sum, p) =>
      sum + p.achats.reduce((s, a) => s + a.total_ht, 0), 0
    );
    return { nbProduits, nbFournisseurs, montantTotal };
  }, [historiqueParProduit]);

  const getTendanceIcon = (tendance) => {
    if (tendance === 'hausse') return <TrendingUp className="w-4 h-4 text-red-600" />;
    if (tendance === 'baisse') return <TrendingDown className="w-4 h-4 text-green-600" />;
    return <Minus className="w-4 h-4 text-slate-400" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-500 flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Produits achetés</p>
                <p className="text-2xl font-bold text-slate-900">{stats.nbProduits}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-600 to-orange-500 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Fournisseurs actifs</p>
                <p className="text-2xl font-bold text-slate-900">{stats.nbFournisseurs}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total achats</p>
                <p className="text-2xl font-bold text-slate-900">{formatMontant(stats.montantTotal)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Historique des achats par produit
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Rechercher un produit..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={filterFournisseur} onValueChange={setFilterFournisseur}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Tous les fournisseurs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les fournisseurs</SelectItem>
                {fournisseurs.map(f => (
                  <SelectItem key={f.id} value={f.id}>{f.nom}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterPeriode} onValueChange={setFilterPeriode}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tout</SelectItem>
                <SelectItem value="30">30 derniers jours</SelectItem>
                <SelectItem value="90">90 derniers jours</SelectItem>
                <SelectItem value="365">1 an</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {historiqueParProduit.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Aucun historique d'achat trouvé</p>
              <p className="text-sm mt-2">Les achats apparaîtront ici une fois que vous aurez enregistré des factures fournisseurs</p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Produit</TableHead>
                    <TableHead className="text-right">Prix moyen</TableHead>
                    <TableHead className="text-right">Dernier prix</TableHead>
                    <TableHead>Fournisseur principal</TableHead>
                    <TableHead className="text-center">Achats</TableHead>
                    <TableHead className="text-center">Tendance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historiqueParProduit.map((item) => (
                    <React.Fragment key={item.produit_id}>
                      <TableRow
                        className="cursor-pointer hover:bg-slate-50"
                        onClick={() => setExpandedProduit(
                          expandedProduit === item.produit_id ? null : item.produit_id
                        )}
                      >
                        <TableCell>
                          {expandedProduit === item.produit_id ? (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{item.produit_nom}</TableCell>
                        <TableCell className="text-right font-semibold text-blue-600">
                          {formatMontant(item.prixMoyen)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-col items-end">
                            <span className="font-semibold">{formatMontant(item.dernierPrix)}</span>
                            <span className="text-xs text-slate-500">
                              {format(new Date(item.dernierDate), 'dd/MM/yyyy', { locale: fr })}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{item.fournisseurPlusUtilise}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{item.nbAchats}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            {getTendanceIcon(item.tendance)}
                            <span className="text-xs text-slate-500 capitalize">{item.tendance}</span>
                          </div>
                        </TableCell>
                      </TableRow>

                      {expandedProduit === item.produit_id && (
                        <TableRow>
                          <TableCell colSpan={7} className="bg-slate-50 p-0">
                            <div className="p-4">
                              <h4 className="font-semibold mb-3 text-slate-700">Détail des achats</h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Fournisseur</TableHead>
                                    <TableHead className="text-right">Quantité</TableHead>
                                    <TableHead className="text-right">Prix unitaire HT</TableHead>
                                    <TableHead className="text-right">Total HT</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {item.achats.map((achat, idx) => (
                                    <TableRow key={idx} className="bg-white">
                                      <TableCell>
                                        {format(new Date(achat.date_achat), 'dd/MM/yyyy', { locale: fr })}
                                      </TableCell>
                                      <TableCell>{achat.fournisseur_nom}</TableCell>
                                      <TableCell className="text-right">{achat.quantite}</TableCell>
                                      <TableCell className="text-right">{formatMontant(achat.prix_unitaire_ht)}</TableCell>
                                      <TableCell className="text-right font-semibold">{formatMontant(achat.total_ht)}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
