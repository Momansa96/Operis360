import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, DollarSign, Percent, Edit, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function EmpruntCard({ emprunt, onEdit, onPaiement, formatMontant }) {
  const montantRembourse = emprunt.montant_rembourse || 0;
  const montantRestant = emprunt.montant_initial - montantRembourse;
  const pourcentageRembourse = (montantRembourse / emprunt.montant_initial) * 100;

  // Parser les paiements si c'est une chaîne JSON
  const paiements = typeof emprunt.paiements === 'string'
    ? (emprunt.paiements ? JSON.parse(emprunt.paiements) : [])
    : (emprunt.paiements || []);

  const getStatutBadge = (statut) => {
    const variants = {
      'En cours': 'default',
      'Soldé': 'success',
      'En retard': 'destructive'
    };
    return <Badge variant={variants[statut]}>{statut}</Badge>;
  };

  return (
    <div className="p-6 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-lg text-slate-900">{emprunt.preteur}</h3>
            {getStatutBadge(emprunt.statut)}
            {emprunt.reference && (
              <Badge variant="outline">{emprunt.reference}</Badge>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span>Montant initial: <strong>{formatMontant(emprunt.montant_initial)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4" />
              <span>Taux: <strong>{emprunt.taux_interet}% / an</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Début: {format(new Date(emprunt.date_debut), 'dd/MM/yyyy', { locale: fr })}</span>
            </div>
            {emprunt.duree_mois && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Durée: <strong>{emprunt.duree_mois} mois</strong></span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onEdit(emprunt)}>
            <Edit className="w-4 h-4" />
          </Button>
          {emprunt.statut !== 'Soldé' && (
            <Button size="sm" onClick={() => onPaiement(emprunt)} className="bg-green-600 hover:bg-green-700">
              <CreditCard className="w-4 h-4 mr-2" />
              Payer
            </Button>
          )}
        </div>
      </div>

      {/* Barre de progression */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">
            Remboursé: {formatMontant(montantRembourse)}
          </span>
          <span className="text-slate-600">
            Restant: <strong className="text-red-600">{formatMontant(montantRestant)}</strong>
          </span>
        </div>
        <Progress value={pourcentageRembourse} className="h-3" />
        <p className="text-xs text-slate-500 text-right">
          {pourcentageRembourse.toFixed(1)}% remboursé
        </p>
      </div>

      {/* Paiements récents */}
      {paiements && paiements.length > 0 && (
        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs text-slate-500 mb-2">
            Derniers paiements ({paiements.length})
          </p>
          <div className="flex gap-2 flex-wrap">
            {paiements.slice(-3).reverse().map((p, idx) => {
              // Gérer différents formats de date
              let dateStr = 'N/A';
              try {
                const dateValue = p.date || p.date_paiement;
                if (dateValue) {
                  dateStr = format(new Date(dateValue), 'dd/MM/yy');
                }
              } catch (e) {
                dateStr = 'Date invalide';
              }

              return (
                <Badge key={idx} variant={p.valide ? "success" : "secondary"} className="text-xs">
                  {formatMontant(p.montant)} - {dateStr}
                  {p.valide && ' ✓'}
                </Badge>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}