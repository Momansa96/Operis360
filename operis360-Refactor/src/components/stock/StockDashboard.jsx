import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, TrendingUp, TrendingDown, Package } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

const formatMontant = (montant) => {
  return montant.toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function StockDashboard({ produits, factures, achats, produitFiltre }) {
  const { isDarkMode } = useTheme();
  const stockData = useMemo(() => {
    // Filtrer les produits selon le filtre sélectionné
    const produitsAfficher = produitFiltre && produitFiltre !== 'all'
      ? produits.filter(p => p.id === produitFiltre)
      : produits;

    return produitsAfficher.map(produit => {
      // Calculer les ventes (parser items JSON)
      const quantiteVendue = factures.reduce((sum, facture) => {
        try {
          const items = typeof facture.items === 'string' ? JSON.parse(facture.items) : (facture.items || []);
          const lignesVente = items.filter(l => l.produit_id === produit.id);
          return sum + lignesVente.reduce((s, l) => s + (parseFloat(l.quantite) || 0), 0);
        } catch (e) {
          return sum;
        }
      }, 0);

      // Calculer les achats (parser items JSON)
      const quantiteAchetee = achats.reduce((sum, achat) => {
        try {
          const items = typeof achat.items === 'string' ? JSON.parse(achat.items) : (achat.items || []);
          const lignesAchat = items.filter(l => l.produit_id === produit.id);
          return sum + lignesAchat.reduce((s, l) => s + (parseFloat(l.quantite) || 0), 0);
        } catch (e) {
          return sum;
        }
      }, 0);

      // Stock initial = Stock actuel + Ventes - Achats
      const stockActuel = produit.stock_actuel || produit.stock || 0;
      const stockInitial = stockActuel + quantiteVendue - quantiteAchetee;

      const valeurStockActuel = stockActuel * (produit.prix_achat || produit.prix_vente_ht || 0);
      const valeurVendue = quantiteVendue * (produit.prix_vente_ht || 0);

      const enAlerte = stockActuel <= produit.stock_minimum;
      const enRupture = stockActuel === 0;

      return {
        id: produit.id,
        nom: produit.nom,
        reference: produit.reference,
        categorie: produit.categorie_produit?.nom || produit.categorie || '-',
        unite: produit.unite || 'Unité',
        stockInitial,
        stockActuel,
        quantiteVendue,
        quantiteAchetee,
        stockMinimum: produit.stock_minimum,
        prixAchat: produit.prix_achat || 0,
        prixVente: produit.prix_vente_ht || 0,
        valeurStockActuel,
        valeurVendue,
        enAlerte,
        enRupture,
        tauxRotation: stockInitial > 0 ? ((quantiteVendue / stockInitial) * 100).toFixed(1) : 0
      };
    });
  }, [produits, factures, achats, produitFiltre]);

  const totaux = useMemo(() => {
    return {
      valeurTotale: stockData.reduce((sum, p) => sum + p.valeurStockActuel, 0),
      valeurVendue: stockData.reduce((sum, p) => sum + p.valeurVendue, 0),
      quantiteTotale: stockData.reduce((sum, p) => sum + p.stockActuel, 0),
      quantiteVendue: stockData.reduce((sum, p) => sum + p.quantiteVendue, 0),
      produitsAlerte: stockData.filter(p => p.enAlerte).length,
      produitsRupture: stockData.filter(p => p.enRupture).length
    };
  }, [stockData]);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className={`shadow-lg transition-colors duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
            : 'border-none bg-gradient-to-br from-blue-50 to-white'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className={`text-sm transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-600'
                }`}>Valeur Stock</p>
                <p className={`text-xl font-bold transition-colors duration-300 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {formatMontant(totaux.valeurTotale)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`shadow-lg transition-colors duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
            : 'border-none bg-gradient-to-br from-emerald-50 to-white'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className={`text-sm transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-600'
                }`}>Valeur Vendue</p>
                <p className={`text-xl font-bold transition-colors duration-300 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {formatMontant(totaux.valeurVendue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`shadow-lg transition-colors duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
            : 'border-none bg-gradient-to-br from-amber-50 to-white'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className={`text-sm transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-600'
                }`}>Produits en alerte</p>
                <p className={`text-xl font-bold transition-colors duration-300 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {totaux.produitsAlerte}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`shadow-lg transition-colors duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
            : 'border-none bg-gradient-to-br from-red-50 to-white'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-500 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className={`text-sm transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-600'
                }`}>Ruptures de stock</p>
                <p className={`text-xl font-bold transition-colors duration-300 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {totaux.produitsRupture}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tableau détaillé */}
      <Card className={`shadow-lg transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
          : 'border-none'
      }`}>
        <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-500 text-white">
          <CardTitle>Tableau de bord Stock - Détail par produit</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={`transition-colors duration-300 ${
                  isDarkMode ? 'bg-slate-800/50' : 'bg-slate-50'
                }`}>
                  <TableHead className="font-semibold">Produit</TableHead>
                  <TableHead className="font-semibold">Catégorie</TableHead>
                  <TableHead className="font-semibold text-right">Stock Initial</TableHead>
                  <TableHead className="font-semibold text-right">Acheté</TableHead>
                  <TableHead className="font-semibold text-right">Vendu</TableHead>
                  <TableHead className="font-semibold text-right">Stock Actuel</TableHead>
                  <TableHead className="font-semibold text-right">Stock Min</TableHead>
                  <TableHead className="font-semibold text-right">Rotation</TableHead>
                  <TableHead className="font-semibold text-right">Valeur Stock</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stockData.map((item) => (
                  <TableRow key={item.id} className={`transition-colors duration-300 ${
                    isDarkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50'
                  }`}>
                    <TableCell>
                      <div>
                        <p className={`font-medium transition-colors duration-300 ${
                          isDarkMode ? 'text-white' : 'text-slate-900'
                        }`}>{item.nom}</p>
                        {item.reference && (
                          <p className={`text-xs font-mono transition-colors duration-300 ${
                            isDarkMode ? 'text-slate-500' : 'text-slate-500'
                          }`}>{item.reference}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className={`transition-colors duration-300 ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-600'
                    }`}>{item.categorie || '-'}</TableCell>
                    <TableCell className={`text-right font-medium transition-colors duration-300 ${
                      isDarkMode ? 'text-slate-300' : 'text-slate-700'
                    }`}>
                      {item.stockInitial} {item.unite}
                    </TableCell>
                    <TableCell className={`text-right font-medium transition-colors duration-300 ${
                      isDarkMode ? 'text-blue-400' : 'text-blue-700'
                    }`}>
                      +{item.quantiteAchetee} {item.unite}
                    </TableCell>
                    <TableCell className={`text-right font-medium transition-colors duration-300 ${
                      isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
                    }`}>
                      -{item.quantiteVendue} {item.unite}
                    </TableCell>
                    <TableCell className={`text-right font-bold ${
                      item.enRupture 
                        ? isDarkMode ? 'text-red-400' : 'text-red-700' 
                        : item.enAlerte 
                        ? isDarkMode ? 'text-amber-400' : 'text-amber-700' 
                        : isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>
                      {item.stockActuel} {item.unite}
                    </TableCell>
                    <TableCell className={`text-right transition-colors duration-300 ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      {item.stockMinimum} {item.unite}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className={`transition-colors duration-300 ${
                        isDarkMode 
                          ? 'bg-slate-800/50 text-slate-300 border-slate-700' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {item.tauxRotation}%
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right font-semibold transition-colors duration-300 ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>
                      {formatMontant(item.valeurStockActuel)}
                    </TableCell>
                    <TableCell>
                      {item.enRupture ? (
                        <Badge variant="outline" className={`transition-colors duration-300 ${
                          isDarkMode 
                            ? 'bg-red-900/30 text-red-400 border-red-700/50' 
                            : 'bg-red-100 text-red-800 border-red-200'
                        }`}>
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Rupture
                        </Badge>
                      ) : item.enAlerte ? (
                        <Badge variant="outline" className={`transition-colors duration-300 ${
                          isDarkMode 
                            ? 'bg-amber-900/30 text-amber-400 border-amber-700/50' 
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                        }`}>
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Alerte
                        </Badge>
                      ) : (
                        <Badge variant="outline" className={`transition-colors duration-300 ${
                          isDarkMode 
                            ? 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50' 
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          OK
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}