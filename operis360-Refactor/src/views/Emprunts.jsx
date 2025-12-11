'use client';

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, TrendingDown, DollarSign, Calendar, AlertCircle } from "lucide-react";
import { formatCurrency, useAppConfig } from "../components/utils/CurrencyFormatter";
import EmpruntForm from "../components/emprunts/EmpruntForm";
import EmpruntCard from "../components/emprunts/EmpruntCard";
import PaiementEmpruntDialog from "../components/emprunts/PaiementEmpruntDialog";

export default function Emprunts() {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  const [showForm, setShowForm] = useState(false);
  const [editingEmprunt, setEditingEmprunt] = useState(null);
  const [selectedEmprunt, setSelectedEmprunt] = useState(null);

  const { data: emprunts = [], isLoading } = useQuery({
    queryKey: ['emprunts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Emprunt.filter({ created_by: user.id }, '-date_debut');
    },
    enabled: !!user?.id,
  });

  // Calculer les statistiques
  const stats = {
    total: emprunts.reduce((sum, e) => sum + (e.montant_initial || 0), 0),
    restant: emprunts.reduce((sum, e) => {
      const rembourse = e.montant_rembourse || 0;
      return sum + (e.montant_initial - rembourse);
    }, 0),
    rembourse: emprunts.reduce((sum, e) => sum + (e.montant_rembourse || 0), 0),
    enCours: emprunts.filter(e => e.statut === 'En cours').length,
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-blue-500' : 'border-blue-900'
        }`}></div>
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              Emprunts
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Gérez vos emprunts et remboursements
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-900 to-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvel emprunt
          </Button>
        </div>

        {/* KPIs */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="border-none shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Total emprunté
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-slate-900">
                {formatMontant(stats.total)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <TrendingDown className="w-4 h-4" />
                Restant à payer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">
                {formatMontant(stats.restant)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Déjà remboursé
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                {formatMontant(stats.rembourse)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                En cours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-900">
                {stats.enCours}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Liste des emprunts */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle>Liste des emprunts</CardTitle>
          </CardHeader>
          <CardContent>
            {emprunts.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 mb-4">Aucun emprunt enregistré</p>
                <Button
                  onClick={() => setShowForm(true)}
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter un emprunt
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {emprunts.map((emprunt) => (
                  <EmpruntCard
                    key={emprunt.id}
                    emprunt={emprunt}
                    onEdit={(e) => {
                      setEditingEmprunt(e);
                      setShowForm(true);
                    }}
                    onPaiement={(e) => setSelectedEmprunt(e)}
                    formatMontant={formatMontant}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <EmpruntForm
          emprunt={editingEmprunt}
          onClose={() => {
            setShowForm(false);
            setEditingEmprunt(null);
          }}
        />
      )}

      {selectedEmprunt && (
        <PaiementEmpruntDialog
          emprunt={selectedEmprunt}
          onClose={() => setSelectedEmprunt(null)}
        />
      )}
    </div>
  );
}