'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Loader2, CreditCard, CheckCircle2, XCircle, Clock, RefreshCw, Search, TrendingUp } from 'lucide-react';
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
  fedapayReference: string | null;
  fedapayTransactionId: string | null;
  user: {
    id: string;
    name: string | null;
    email: string;
    subscriptionStatus: string;
  };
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

export default function AdminTransactions() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-transactions', page, statusFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      if (statusFilter) params.append('status', statusFilter);
      if (search) params.append('search', search);

      const response = await fetch(`/api/admin/transactions?${params}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des transactions');
      return response.json();
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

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

  const totalPages = Math.ceil((data?.total || 0) / 20);

  // Calculer les statistiques
  const stats = data?.stats || [];
  const completedStats = stats.find((s: any) => s.status === 'completed') || { _count: { status: 0 }, _sum: { amount: 0 } };
  const pendingStats = stats.find((s: any) => s.status === 'pending') || { _count: { status: 0 }, _sum: { amount: 0 } };
  const failedStats = stats.find((s: any) => s.status === 'failed') || { _count: { status: 0 }, _sum: { amount: 0 } };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestion des transactions</h1>
          <p className="text-slate-600 mt-1">
            {data?.total || 0} transaction{(data?.total || 0) > 1 ? 's' : ''} au total
          </p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Paiements réussis</p>
                <p className="text-2xl font-bold text-green-600">{completedStats._count.status}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {(completedStats._sum.amount || 0).toLocaleString('fr-FR')} FCFA
                </p>
              </div>
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">En attente</p>
                <p className="text-2xl font-bold text-amber-600">{pendingStats._count.status}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {(pendingStats._sum.amount || 0).toLocaleString('fr-FR')} FCFA
                </p>
              </div>
              <Clock className="w-10 h-10 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Échoués</p>
                <p className="text-2xl font-bold text-red-600">{failedStats._count.status}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {(failedStats._sum.amount || 0).toLocaleString('fr-FR')} FCFA
                </p>
              </div>
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recherche et filtres */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex-1">
              <div className="flex gap-2">
                <Input
                  placeholder="Rechercher par email ou nom..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
                <Button type="submit" size="sm">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </form>

            <div className="flex gap-2">
              <Button
                variant={statusFilter === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setStatusFilter(null); setPage(1); }}
              >
                Tous
              </Button>
              <Button
                variant={statusFilter === 'completed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setStatusFilter('completed'); setPage(1); }}
              >
                Réussis
              </Button>
              <Button
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setStatusFilter('pending'); setPage(1); }}
              >
                En attente
              </Button>
              <Button
                variant={statusFilter === 'failed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setStatusFilter('failed'); setPage(1); }}
              >
                Échoués
              </Button>
            </div>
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
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <CreditCard className="w-5 h-5 text-slate-400" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-slate-900">
                              {transaction.user.name || 'Sans nom'}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {transaction.user.email}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">
                            {transaction.subscriptionPlan === 'fixed' ? 'Abonnement 12 mois' : transaction.subscriptionPlan}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {format(new Date(transaction.createdAt), 'PPP à HH:mm', { locale: fr })}
                          </p>
                        </div>
                      </div>

                      {transaction.fedapayReference && (
                        <p className="text-xs text-slate-500 mb-2">
                          Réf. FedaPay : {transaction.fedapayReference}
                        </p>
                      )}
                      
                      {transaction.failureReason && (
                        <p className="text-sm text-red-600 mt-2">
                          Raison : {transaction.failureReason}
                        </p>
                      )}

                      {transaction.status === 'completed' && transaction.subscriptionEnd && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs text-slate-600">
                            <strong>Période :</strong>{' '}
                            {transaction.subscriptionStart && format(new Date(transaction.subscriptionStart), 'PP', { locale: fr })}
                            {' → '}
                            {format(new Date(transaction.subscriptionEnd), 'PP', { locale: fr })}
                          </p>
                        </div>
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
