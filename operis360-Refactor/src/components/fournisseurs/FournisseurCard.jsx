import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Building2, Pencil, Clock } from 'lucide-react';

export default function FournisseurCard({ fournisseur, onEdit }) {
  return (
    <Card className="hover:shadow-lg transition-all duration-300 border-slate-200">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {fournisseur.nom?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <CardTitle className="text-lg">{fournisseur.nom}</CardTitle>
              {fournisseur.categorie && (
                <div className="mt-1">
                  <Badge variant="outline">{fournisseur.categorie}</Badge>
                </div>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(fournisseur)}
            className="text-slate-400 hover:text-slate-600"
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {fournisseur.contact_nom && (
          <div className="text-sm text-slate-600">
            Contact : <span className="font-medium">{fournisseur.contact_nom}</span>
          </div>
        )}
        {fournisseur.email && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Mail className="w-4 h-4" />
            <span className="truncate">{fournisseur.email}</span>
          </div>
        )}
        {fournisseur.telephone && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Phone className="w-4 h-4" />
            <span>{fournisseur.telephone}</span>
          </div>
        )}
        {fournisseur.ville && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="w-4 h-4" />
            <span>{fournisseur.ville}</span>
          </div>
        )}
        {fournisseur.siret && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{fournisseur.siret}</span>
          </div>
        )}
        {fournisseur.delai_paiement && (
          <div className="mt-3 p-2 bg-orange-50 rounded-lg flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-600" />
            <p className="text-xs text-orange-700 font-medium">
              Délai de paiement : {fournisseur.delai_paiement} jours
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}