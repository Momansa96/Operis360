import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, AlertCircle, CheckCircle, Package, Barcode, Hash, Truck } from 'lucide-react';

const formatMontant = (montant) => {
  if (montant === null || montant === undefined) return '0 XOF';
  return Number(montant).toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function ProduitCard({ produit, onEdit }) {
  const stockActuel = produit.stock_actuel || produit.stock || 0;
  const stockInitial = produit.stock_initial || 0;
  const enAlerte = stockActuel <= (produit.stock_minimum || 0);
  const enRupture = stockActuel === 0;
  
  const stockUtilise = stockInitial - stockActuel;
  const tauxUtilisation = stockInitial > 0 ? ((stockUtilise / stockInitial) * 100).toFixed(0) : 0;

  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
      <div className={`h-2 ${
        enRupture ? 'bg-red-600' : 
        enAlerte ? 'bg-amber-500' : 
        'bg-emerald-600'
      }`} />
      
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-xl mb-2 text-slate-900">
              {produit.nom}
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-slate-100 text-slate-700">
                {produit.categorie}
              </Badge>
              {produit.sku && (
                <Badge variant="outline" className="font-mono text-xs">
                  <Hash className="w-3 h-3 mr-1" />
                  {produit.sku}
                </Badge>
              )}
              {!produit.actif && (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                  Inactif
                </Badge>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(produit)}
            className="text-slate-400 hover:text-slate-700"
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {produit.description && (
          <p className="text-sm text-slate-600 line-clamp-2">
            {produit.description}
          </p>
        )}

        {/* Code-barres et fournisseur préféré */}
        {(produit.code_barres || produit.fournisseur_prefere) && (
          <div className="flex flex-wrap gap-2 text-xs">
            {produit.code_barres && (
              <div className="flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-1 rounded">
                <Barcode className="w-3 h-3" />
                <span className="font-mono">{produit.code_barres}</span>
              </div>
            )}
            {produit.fournisseur_prefere && (
              <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded">
                <Truck className="w-3 h-3" />
                <span>{produit.fournisseur_prefere.nom}</span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs text-slate-500 mb-1">Prix vente</p>
            <p className="text-lg font-bold text-slate-900">
              {formatMontant(produit.prix_vente)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Prix achat</p>
            <p className="text-lg font-semibold text-slate-700">
              {formatMontant(produit.prix_achat)}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Stock initial:</span>
            <span className="font-semibold text-slate-700">
              {stockInitial} {produit.unite}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Stock actuel:</span>
            <span className={`font-bold text-lg ${
              enRupture ? 'text-red-700' : 
              enAlerte ? 'text-amber-700' : 
              'text-emerald-700'
            }`}>
              {stockActuel} {produit.unite}
            </span>
          </div>

          {stockInitial > 0 && (
            <div className="pt-2">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>Taux utilisation:</span>
                <span className="font-semibold">{tauxUtilisation}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    tauxUtilisation > 80 ? 'bg-red-600' : 
                    tauxUtilisation > 50 ? 'bg-amber-500' : 
                    'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.min(tauxUtilisation, 100)}%` }}
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            {enRupture ? (
              <Badge variant="outline" className="w-full justify-center bg-red-100 text-red-800 border-red-200 py-2">
                <AlertCircle className="w-4 h-4 mr-2" />
                Rupture de stock
              </Badge>
            ) : enAlerte ? (
              <Badge variant="outline" className="w-full justify-center bg-amber-100 text-amber-800 border-amber-200 py-2">
                <AlertCircle className="w-4 h-4 mr-2" />
                Stock faible (min: {produit.stock_minimum})
              </Badge>
            ) : (
              <Badge variant="outline" className="w-full justify-center bg-emerald-100 text-emerald-800 border-emerald-200 py-2">
                <CheckCircle className="w-4 h-4 mr-2" />
                Stock OK
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}