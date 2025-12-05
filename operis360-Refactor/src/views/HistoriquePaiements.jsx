'use client';

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Search, 
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  Filter
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function HistoriquePaiements() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const { data: session } = useSession();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin_payments', page, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/admin/payments?${params}`);
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des paiements');
      }
      return response.json();
    },
    enabled: !!session?.user && session.user.role === 'admin',
  });

  const transactions = data?.transactions || [];
  const stats = data?.stats || {};
  const pagination = data?.pagination || {};

  // Filtrer par terme de recherche (nom, email, référence)
  const filteredTransactions = transactions.filter(transaction => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      transaction.user?.name?.toLowerCase().includes(search) ||
      transaction.user?.email?.toLowerCase().includes(search) ||
      transaction.user?.companyName?.toLowerCase().includes(search) ||
      transaction.fedapayReference?.toLowerCase().includes(search) ||
      transaction.id?.toLowerCase().includes(search)
    );
  });

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: {
        variant: "default",
        className: "bg-green-100 text-green-800 border-green-200",
        icon: CheckCircle2,
        label: "Complété"
      },
      pending: {
        variant: "default",
        className: "bg-amber-100 text-amber-800 border-amber-200",
        icon: Clock,
        label: "En attente"
      },
      failed: {
        variant: "default",
        className: "bg-red-100 text-red-800 border-red-200",
        icon: XCircle,
        label: "Échoué"
      }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const formatAmount = (amount, currency = 'XOF') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
    }).format(amount) + ' ' + currency;
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return format(new Date(date), 'dd MMM yyyy à HH:mm', { locale: fr });
  };

  if (!session?.user || session.user.role !== 'admin') {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600">Accès réservé aux administrateurs</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600">Erreur lors du chargement des paiements</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <CreditCard className="w-8 h-8" />
          Historique des Paiements
        </h1>
        <p className="text-slate-600 mt-1">
          Gestion et suivi de toutes les transactions
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Revenus</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatAmount(stats.completed || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Paiements Complétés</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.countCompleted || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">En Attente</p>
                <p className="text-2xl font-bold text-amber-600">
                  {stats.countPending || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Échoués</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.countFailed || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Rechercher par nom, email, entreprise, référence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
                size="sm"
              >
                <Filter className="w-4 h-4 mr-2" />
                Tous
              </Button>
              <Button
                variant={statusFilter === 'completed' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('completed')}
                size="sm"
                className={statusFilter === 'completed' ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                Complétés
              </Button>
              <Button
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('pending')}
                size="sm"
                className={statusFilter === 'pending' ? 'bg-amber-600 hover:bg-amber-700' : ''}
              >
                En attente
              </Button>
              <Button
                variant={statusFilter === 'failed' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('failed')}
                size="sm"
                className={statusFilter === 'failed' ? 'bg-red-600 hover:bg-red-700' : ''}
              >
                Échoués
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table des transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Transactions ({filteredTransactions.length})</span>
            {pagination.total > 0 && (
              <span className="text-sm font-normal text-slate-600">
                Page {pagination.page} sur {pagination.totalPages}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Utilisateur</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Entreprise</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Référence</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Montant</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Plan</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Statut</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Période</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-8 text-slate-500">
                      Aucune transaction trouvée
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span>{formatDate(transaction.createdAt)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-slate-900">
                            {transaction.user?.name || 'N/A'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {transaction.user?.email}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-600">
                        {transaction.user?.companyName || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <code className="text-xs bg-slate-100 px-2 py-1 rounded">
                          {transaction.fedapayReference || transaction.id.slice(0, 8)}
                        </code>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {formatAmount(transaction.amount, transaction.currency)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="text-xs">
                          {transaction.subscriptionPlan === 'annual' ? '12 mois' : '1 mois'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(transaction.status)}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-600">
                        {transaction.subscriptionStart && transaction.subscriptionEnd ? (
                          <div className="space-y-1">
                            <p className="text-xs">
                              Du {format(new Date(transaction.subscriptionStart), 'dd/MM/yy', { locale: fr })}
                            </p>
                            <p className="text-xs">
                              Au {format(new Date(transaction.subscriptionEnd), 'dd/MM/yy', { locale: fr })}
                            </p>
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Précédent
              </Button>
              <div className="flex items-center gap-2">
                {[...Array(pagination.totalPages)].map((_, i) => (
                  <Button
                    key={i + 1}
                    variant={page === i + 1 ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages}
              >
                Suivant
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
