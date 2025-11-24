'use client';

import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatCurrency } from "../components/utils/CurrencyFormatter";

import PaiementsStats from "../components/paiements/PaiementsStats";

export default function Paiements() {
  const queryClient = useQueryClient();
  const [factureAConfirmer, setFactureAConfirmer] = useState(null);

  const { data: session } = useSession();
  const user = session?.user;

  const { data: config } = useQuery({
    queryKey: ['configuration', user?.id],
    queryFn: async () => {
      if (!user?.email) return null;
      const configs = await base44.entities.Configuration.filter({ created_by: user.id });
      return configs?.[0] || null;
    },
    enabled: !!user?.id,
  });

  const { data: paiements, isLoading: loadingPaiements } = useQuery({
    queryKey: ['paiements'],
    queryFn: () => base44.entities.Paiement.list('-date_paiement'),
    initialData: [],
  });

  const { data: factures, isLoading: loadingFactures } = useQuery({
    queryKey: ['factures', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Facture.filter({ created_by: user.id }, '-date_emission');
    },
    enabled: !!user?.id,
    initialData: [],
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const marquerPayeeMutation = useMutation({
    mutationFn: async ({ factureId, montantTTC }) => {
      console.log("💰 Marquage de la facture comme payée:", factureId);
      
      // Mettre à jour la facture
      await base44.entities.Facture.update(factureId, {
        montant_paye: montantTTC,
        statut: 'Payée'
      });

      // Créer un enregistrement de paiement pour l'historique
      const facture = factures.find(f => f.id === factureId);
      if (facture) {
        const client = clients.find(c => c.id === facture.client_id);
        await base44.entities.Paiement.create({
          facture_id: factureId,
          numero_facture: facture.numero,
          client_nom: client?.nom || '',
          date_paiement: new Date().toISOString(),
          montant: montantTTC,
          mode_paiement: 'Espèces',
          notes: 'Paiement marqué via interface'
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      queryClient.invalidateQueries({ queryKey: ['paiements'] });
      setFactureAConfirmer(null);
    },
  });

  const facturesParStatut = useMemo(() => {
    const enAttente = factures.filter(f =>
      f.statut === 'Non payée' || f.statut === 'Partielle' || f.statut === 'En retard'
    );
    const payees = factures.filter(f => f.statut === 'Payée');

    return { enAttente, payees };
  }, [factures]);

  const handleMarquerPayee = (facture) => {
    setFactureAConfirmer(facture);
  };

  const confirmerPaiement = () => {
    if (factureAConfirmer) {
      marquerPayeeMutation.mutate({
        factureId: factureAConfirmer.id,
        montantTTC: factureAConfirmer.montant_total
      });
    }
  };

  const getStatutBadge = (statut) => {
    switch (statut) {
      case 'Payée':
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Payée
          </Badge>
        );
      case 'Partielle':
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-200">
            <Clock className="w-3 h-3 mr-1" />
            Partielle
          </Badge>
        );
      case 'En retard':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            En retard
          </Badge>
        );
      default:
        return (
          <Badge className="bg-orange-100 text-orange-800 border-orange-200">
            <Clock className="w-3 h-3 mr-1" />
            Non payée
          </Badge>
        );
    }
  };

  const FactureRow = ({ facture, showPayButton }) => {
    const client = clients.find(c => c.id === facture.client_id);
    return (
      <TableRow className="hover:bg-slate-50">
        <TableCell className="font-mono font-medium">{facture.numero}</TableCell>
        <TableCell>{client?.nom || 'Client inconnu'}</TableCell>
      <TableCell>{format(parseISO(facture.date_emission), 'dd MMM yyyy', { locale: fr })}</TableCell>
      <TableCell>{format(parseISO(facture.date_echeance), 'dd MMM yyyy', { locale: fr })}</TableCell>
      <TableCell className="font-bold">{formatCurrency(facture.montant_total, config)}</TableCell>
      <TableCell>{formatCurrency(facture.montant_paye || 0, config)}</TableCell>
      <TableCell>{getStatutBadge(facture.statut)}</TableCell>
      <TableCell>
        {showPayButton && facture.statut !== 'Payée' && (
          <Button
            size="sm"
            onClick={() => handleMarquerPayee(facture)}
            disabled={marquerPayeeMutation.isPending}
            className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600"
          >
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Payer
          </Button>
        )}
      </TableCell>
      </TableRow>
    );
  };

  if (loadingPaiements || loadingFactures) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Suivi des Paiements
            </h1>
            <p className="text-slate-600">
              Gérez les encaissements de vos factures
            </p>
          </div>
        </div>

        <PaiementsStats paiements={paiements} factures={factures} />

        <Tabs defaultValue="en-attente" className="space-y-6">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger 
              value="en-attente" 
              className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-800"
            >
              <Clock className="w-4 h-4 mr-2" />
              En attente ({facturesParStatut.enAttente.length})
            </TabsTrigger>
            <TabsTrigger 
              value="payees"
              className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-800"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Payées ({facturesParStatut.payees.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="en-attente">
            <Card className="border-none shadow-lg">
              <CardContent className="p-0">
                {facturesParStatut.enAttente.length === 0 ? (
                  <div className="py-20 text-center">
                    <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg">Toutes vos factures sont payées !</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50">
                          <TableHead className="font-semibold">N° Facture</TableHead>
                          <TableHead className="font-semibold">Client</TableHead>
                          <TableHead className="font-semibold">Date</TableHead>
                          <TableHead className="font-semibold">Échéance</TableHead>
                          <TableHead className="font-semibold">Montant TTC</TableHead>
                          <TableHead className="font-semibold">Payé</TableHead>
                          <TableHead className="font-semibold">Statut</TableHead>
                          <TableHead className="font-semibold">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {facturesParStatut.enAttente.map((facture) => (
                          <FactureRow key={facture.id} facture={facture} showPayButton={true} />
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payees">
            <Card className="border-none shadow-lg">
              <CardContent className="p-0">
                {facturesParStatut.payees.length === 0 ? (
                  <div className="py-20 text-center">
                    <AlertCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg">Aucune facture payée pour le moment</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-emerald-50">
                          <TableHead className="font-semibold">N° Facture</TableHead>
                          <TableHead className="font-semibold">Client</TableHead>
                          <TableHead className="font-semibold">Date</TableHead>
                          <TableHead className="font-semibold">Échéance</TableHead>
                          <TableHead className="font-semibold">Montant TTC</TableHead>
                          <TableHead className="font-semibold">Payé</TableHead>
                          <TableHead className="font-semibold">Statut</TableHead>
                          <TableHead className="font-semibold"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {facturesParStatut.payees.map((facture) => (
                          <FactureRow key={facture.id} facture={facture} showPayButton={false} />
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dialog de confirmation */}
        <Dialog open={!!factureAConfirmer} onOpenChange={(open) => !open && setFactureAConfirmer(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                Confirmer le paiement
              </DialogTitle>
            </DialogHeader>
            {factureAConfirmer && (() => {
              const client = clients.find(c => c.id === factureAConfirmer.client_id);
              return (
                <div className="space-y-3 pt-4">
                  <p className="text-slate-700">
                    Voulez-vous marquer cette facture comme payée ?
                  </p>
                  <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Facture :</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {factureAConfirmer.numero}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Client :</span>
                      <span className="font-semibold text-slate-900">
                        {client?.nom || 'Client inconnu'}
                      </span>
                    </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-slate-600">Montant :</span>
                    <span className="text-xl font-bold text-emerald-600">
                      {formatCurrency(factureAConfirmer.montant_total, config)}
                    </span>
                  </div>
                </div>
              </div>
              );
            })()}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setFactureAConfirmer(null)}
                disabled={marquerPayeeMutation.isPending}
              >
                Annuler
              </Button>
              <Button
                onClick={confirmerPaiement}
                disabled={marquerPayeeMutation.isPending}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {marquerPayeeMutation.isPending ? 'Traitement...' : 'Confirmer le paiement'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}