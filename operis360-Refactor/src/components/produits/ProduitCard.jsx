import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Package, Barcode, Hash, DollarSign, Tag } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const formatMontant = (montant) => {
  if (montant === null || montant === undefined) return '0 XOF';
  return Number(montant).toLocaleString('fr-FR').replace(/\s/g, '.') + ' XOF';
};

export default function ProduitCard({ produit, onEdit }) {
  const stockActuel = produit.stock_actuel || produit.stock || 0;
  const enAlerte = stockActuel <= (produit.stock_minimum || 0);
  const enRupture = stockActuel === 0;

  // Récupérer l'icône et la couleur de la catégorie
  const categorie = produit.categorie_produit || {};
  const IconComponent = categorie.icone ? LucideIcons[categorie.icone] : null;
  const categorieCouleur = categorie.couleur || '#64748B';
  const categorieNom = categorie.nom || produit.categorie || 'Sans catégorie';

  return (
    <Card className="hover:shadow-lg transition-all duration-300 border-slate-200">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              enRupture ? 'bg-gradient-to-br from-red-600 to-red-500' :
              enAlerte ? 'bg-gradient-to-br from-amber-500 to-amber-400' :
              'bg-gradient-to-br from-emerald-600 to-emerald-500'
            }`}>
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">
                {produit.nom}
              </CardTitle>
              <div className="flex flex-wrap gap-1 mt-1">
                {categorieNom !== 'Sans catégorie' && (
                  <Badge
                    variant="outline"
                    className="text-xs flex items-center gap-1"
                    style={{
                      borderColor: categorieCouleur,
                      color: categorieCouleur,
                      backgroundColor: `${categorieCouleur}10`
                    }}
                  >
                    {IconComponent && <IconComponent className="w-3 h-3" />}
                    {categorieNom}
                  </Badge>
                )}
                {!produit.actif && (
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                    Inactif
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(produit)}
            className="text-slate-400 hover:text-slate-600"
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Prix de vente (principal) */}
        <div className="flex items-center gap-2 text-sm">
          <DollarSign className="w-4 h-4 text-slate-400" />
          <span className="text-slate-600">Prix vente:</span>
          <span className="font-bold text-emerald-700">
            {formatMontant(produit.prix_vente)}
          </span>
        </div>

        {/* Stock actuel */}
        <div className="flex items-center gap-2 text-sm">
          <Package className="w-4 h-4 text-slate-400" />
          <span className="text-slate-600">Stock:</span>
          <span className={`font-semibold ${
            enRupture ? 'text-red-700' :
            enAlerte ? 'text-amber-700' :
            'text-emerald-700'
          }`}>
            {stockActuel} {produit.unite || 'unités'}
          </span>
          {enRupture && (
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
              Rupture
            </Badge>
          )}
          {!enRupture && enAlerte && (
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
              Alerte
            </Badge>
          )}
        </div>

        {/* SKU / Code-barres */}
        {(produit.sku || produit.code_barres) && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            {produit.sku && (
              <div className="flex items-center gap-1">
                <Hash className="w-3 h-3" />
                <span className="font-mono text-xs">{produit.sku}</span>
              </div>
            )}
            {produit.code_barres && (
              <div className="flex items-center gap-1">
                <Barcode className="w-3 h-3" />
                <span className="font-mono text-xs">{produit.code_barres}</span>
              </div>
            )}
          </div>
        )}

        {/* Alerte stock minimum */}
        {enAlerte && !enRupture && (
          <div className="mt-3 p-2 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-700 font-medium">
              Seuil minimum: {produit.stock_minimum} {produit.unite || 'unités'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}