'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, CreditCard, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string | null;
  subscriptionPlan: string;
  subscriptionStart: string | null;
  subscriptionEnd: string | null;
  failureReason: string | null;
  createdAt: string;
  completedAt: string | null;
}

const statusConfig = {
  completed: {
    label: 'Réussi',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle2,
  },
  pending: {
    label: 'En attente',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: Clock,
  },
  failed: {
    label: 'Échoué',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle,
  },
};

export default function PaymentHistory() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['payment-history', page, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/payment/history?${params}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération de l\'historique');
      return response.json();
    },
  });

  const StatusIcon = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    if (!config) return null;
    const Icon = config.icon;
    return <Icon className="w-4 h-4" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const totalPages = Math.ceil((data?.total || 0) / 10);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Historique des paiements</h1>
          <p className="text-slate-600 mt-1">
            {data?.total || 0} transaction{(data?.total || 0) > 1 ? 's' : ''} au total
          </p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Filtres */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Button
              variant={statusFilter === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(null)}
            >
              Tous
            </Button>
            <Button
              variant={statusFilter === 'completed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('completed')}
            >
              Réussis
            </Button>
            <Button
              variant={statusFilter === 'pending' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('pending')}
            >
              En attente
            </Button>
            <Button
              variant={statusFilter === 'failed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('failed')}
            >
              Échoués
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Liste des transactions */}
      <div className="space-y-4">
        {data?.transactions?.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CreditCard className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">Aucune transaction trouvée</p>
            </CardContent>
          </Card>
        ) : (
          data?.transactions?.map((transaction: Transaction) => {
            const config = statusConfig[transaction.status as keyof typeof statusConfig] || statusConfig.pending;
            return (
              <Card key={transaction.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CreditCard className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="font-semibold text-slate-900">
                            {transaction.subscriptionPlan === 'fixed' ? 'Abonnement 12 mois' : transaction.subscriptionPlan}
                          </p>
                          <p className="text-sm text-slate-500">
                            {format(new Date(transaction.createdAt), 'PPP à HH:mm', { locale: fr })}
                          </p>
                        </div>
                      </div>
                      
                      {transaction.failureReason && (
                        <p className="text-sm text-red-600 mt-2">
                          Raison : {transaction.failureReason}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900 mb-2">
                        {transaction.amount.toLocaleString('fr-FR')} {transaction.currency}
                      </p>
                      <Badge className={config.color}>
                        <StatusIcon status={transaction.status} />
                        <span className="ml-1">{config.label}</span>
                      </Badge>
                    </div>
                  </div>

                  {transaction.status === 'completed' && transaction.subscriptionEnd && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-slate-600">
                        <strong>Période :</strong>{' '}
                        {transaction.subscriptionStart && format(new Date(transaction.subscriptionStart), 'PP', { locale: fr })}
                        {' → '}
                        {format(new Date(transaction.subscriptionEnd), 'PP', { locale: fr })}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            Précédent
          </Button>
          <span className="flex items-center px-4 text-sm text-slate-600">
            Page {page} sur {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          >
            Suivant
          </Button>
        </div>
      )}
    </div>
  );
}
