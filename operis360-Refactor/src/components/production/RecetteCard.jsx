import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, Clock, DollarSign, Package, Pencil } from 'lucide-react';

export default function RecetteCard({ recette, onEdit }) {
  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300">
      <CardHeader className="bg-gradient-to-br from-green-50 to-white pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-bold text-slate-900 mb-2">
              {recette.produit_fini_nom}
            </CardTitle>
            <Badge className={recette.active ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}>
              {recette.active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(recette)}
            className="text-slate-400 hover:text-slate-600"
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-600">
            <Package className="w-4 h-4" />
            Quantité produite
          </span>
          <span className="font-semibold text-slate-900">
            {recette.quantite_produite} unité{recette.quantite_produite > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-600">
            <ClipboardList className="w-4 h-4" />
            Composants
          </span>
          <span className="font-semibold text-slate-900">
            {recette.composants?.length || 0} matière{recette.composants?.length > 1 ? 's' : ''}
          </span>
        </div>

        {recette.temps_fabrication && (
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-600">
              <Clock className="w-4 h-4" />
              Temps fabrication
            </span>
            <span className="font-semibold text-slate-900">
              {recette.temps_fabrication} min
            </span>
          </div>
        )}

        <div className="pt-3 border-t">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 text-sm">
              <DollarSign className="w-4 h-4" />
              Coût unitaire
            </span>
            <span className="font-bold text-green-600 text-lg">
              {Math.round(recette.cout_production_unitaire || 0).toLocaleString('fr-FR')} FCFA
            </span>
          </div>
        </div>

        {recette.instructions && (
          <div className="pt-2 border-t">
            <p className="text-xs text-slate-500 line-clamp-2">
              {recette.instructions}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}