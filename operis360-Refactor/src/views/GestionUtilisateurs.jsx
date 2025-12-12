'use client';

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle2, Clock, XCircle, Search, Calendar, AlertTriangle, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { format, addMonths } from "date-fns";
import { toast } from "sonner";

export default function GestionUtilisateurs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [activationDate, setActivationDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: session, status: sessionStatus } = useSession();
  const currentUser = session?.user;
  const loadingCurrentUser = sessionStatus === 'loading';
  const { isDarkMode } = useTheme();

  const { data: usersData, isLoading: loadingUsers, error: usersError } = useQuery({
    queryKey: ['all_users'],
    queryFn: async () => {
      const response = await fetch('/api/admin/users');
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs');
      }
      return response.json();
    },
    enabled: !!currentUser && currentUser?.role === 'admin',
  });

  const users = usersData?.users || [];

  const activateMutation = useMutation({
    mutationFn: async ({ userId, activationDate }) => {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'activate',
          userId,
          data: { activationDate }
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'activation');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      setSelectedUser(null);
      setDialogOpen(false);
      toast.success("Compte activé avec succès");
    },
    onError: (error) => {
      toast.error("Erreur lors de l'activation du compte");
      console.error(error);
    }
  });

  const expireMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'deactivate',
          userId,
          data: {}
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la désactivation');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      toast.success("Compte désactivé");
    }
  });

  const migrateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'migrateAll',
          data: {}
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la migration');
      }

      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      toast.success(data.message || "Tous les comptes ont été activés");
    }
  });

  const toggleAffiliateMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggleAffiliate',
          userId,
          data: {}
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors du changement de statut affilié');
      }

      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      toast.success(data.message);
    },
    onError: (error) => {
      toast.error("Erreur lors du changement de statut affilié");
      console.error(error);
    }
  });

  const handleActivate = () => {
    if (selectedUser) {
      activateMutation.mutate({
        userId: selectedUser.id,
        activationDate
      });
    }
  };

  const filteredUsers = users.filter(u =>
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (user) => {
    const status = user.subscriptionStatus || 'pending';

    if (status === 'active') {
      const isExpired = user.subscriptionExpiry && new Date(user.subscriptionExpiry) < new Date();
      if (isExpired) {
        return <Badge className="bg-orange-500"><XCircle className="w-3 h-3 mr-1" />Expiré</Badge>;
      }
      return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Actif</Badge>;
    }
    if (status === 'suspended' || status === 'cancelled') {
      return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Désactivé</Badge>;
    }
    return <Badge className="bg-amber-500"><Clock className="w-3 h-3 mr-1" />En attente</Badge>;
  };

  const usersWithoutStatus = users.filter(u => !u.subscriptionStatus);
  const pendingUsers = users.filter(u => u.subscriptionStatus === 'pending');
  const activeUsers = users.filter(u => u.subscriptionStatus === 'active' &&
    (!u.subscriptionExpiry || new Date(u.subscriptionExpiry) >= new Date()));
  const expiredUsers = users.filter(u => ['suspended', 'cancelled'].includes(u.subscriptionStatus) ||
    (u.subscriptionExpiry && new Date(u.subscriptionExpiry) < new Date()));

  if (loadingCurrentUser) {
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

  if (currentUser?.role !== 'admin') {
    return (
      <div className={`p-8 min-h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className="max-w-md mx-auto text-center py-20">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className={`text-2xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>Accès refusé</h2>
          <p className={`transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>Cette page est réservée aux administrateurs.</p>
        </div>
      </div>
    );
  }

  if (loadingUsers) {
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

  if (usersError) {
    return (
      <div className={`p-8 min-h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className="max-w-md mx-auto text-center py-20">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className={`text-2xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>Erreur de chargement</h2>
          <p className={`mb-4 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Impossible de charger les utilisateurs.
          </p>
          <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['all_users'] })}>
            Réessayer
          </Button>
        </div>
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
        <div className="mb-8">
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            Gestion des Utilisateurs
          </h1>
          <p className={`transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Gérez les abonnements et les accès ({users.length} utilisateur{users.length > 1 ? 's' : ''})
          </p>
        </div>

        {usersWithoutStatus.length > 0 && (
          <Card className={`transition-colors duration-300 ${
            isDarkMode 
              ? 'border-amber-700/50 bg-amber-900/20' 
              : 'border-amber-200 bg-amber-50'
          }`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 transition-colors duration-300 ${
                  isDarkMode ? 'text-amber-400' : 'text-amber-600'
                }`} />
                <div className="flex-1">
                  <p className={`font-medium mb-2 transition-colors duration-300 ${
                    isDarkMode ? 'text-amber-300' : 'text-amber-900'
                  }`}>
                    {usersWithoutStatus.length} utilisateur(s) existant(s) sans statut détecté(s)
                  </p>
                  <p className={`text-sm mb-3 transition-colors duration-300 ${
                    isDarkMode ? 'text-amber-400/80' : 'text-amber-800'
                  }`}>
                    Ces utilisateurs ont créé leur compte avant la mise en place du système d'abonnement.
                    Vous pouvez les activer automatiquement ou individuellement.
                  </p>
                  <Button
                    onClick={() => migrateMutation.mutate()}
                    disabled={migrateMutation.isPending}
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    {migrateMutation.isPending ? 'Activation en cours...' : 'Activer tous les comptes existants'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-4 gap-6">
          <Card className={`transition-colors duration-300 ${
            isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
          }`}>
            <CardHeader className="pb-3">
              <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Total</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>{users.length}</p>
            </CardContent>
          </Card>

          <Card className={`transition-colors duration-300 ${
            isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
          }`}>
            <CardHeader className="pb-3">
              <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>En attente</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-amber-400' : 'text-amber-600'
              }`}>
                {pendingUsers.length + usersWithoutStatus.length}
              </p>
            </CardContent>
          </Card>

          <Card className={`transition-colors duration-300 ${
            isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
          }`}>
            <CardHeader className="pb-3">
              <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Actifs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-emerald-400' : 'text-green-600'
              }`}>
                {activeUsers.length}
              </p>
            </CardContent>
          </Card>

          <Card className={`transition-colors duration-300 ${
            isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
          }`}>
            <CardHeader className="pb-3">
              <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Expirés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-red-400' : 'text-red-600'
              }`}>
                {expiredUsers.length}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-500' : 'text-slate-400'
          }`} />
          <Input
            placeholder="Rechercher un utilisateur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 border transition-colors duration-300 ${
              isDarkMode 
                ? 'bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500' 
                : 'bg-white'
            }`}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Liste des utilisateurs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filteredUsers.map((user) => {
                const userStatus = user.subscriptionStatus || 'pending';
                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-medium text-slate-900">{user.name}</p>
                        {getStatusBadge(user)}
                        {user.role === 'admin' && (
                          <Badge variant="outline" className="text-blue-600 border-blue-600">Admin</Badge>
                        )}
                        {user.role === 'commercial' && (
                          <Badge variant="outline" className="text-orange-600 border-orange-600 font-semibold">
                            Commercial
                          </Badge>
                        )}
                        {user.isAffiliate && user.role !== 'commercial' && (
                          <Badge variant="outline" className="text-purple-600 border-purple-600">
                            <Share2 className="w-3 h-3 mr-1" />
                            Affilié
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{user.email}</p>
                      {user.subscriptionExpiry && (
                        <p className="text-xs text-slate-500 mt-1">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          Fin d'abonnement: {format(new Date(user.subscriptionExpiry), 'dd/MM/yyyy')}
                        </p>
                      )}
                      {user.isAffiliate && user.affiliateStats && (
                        <div className="flex items-center gap-4 mt-2">
                          <div className="text-xs">
                            <span className="text-slate-500">Filleuls inscrits: </span>
                            <span className="font-semibold text-purple-600">{user.affiliateStats.totalReferrals}</span>
                          </div>
                          <div className="text-xs">
                            <span className="text-slate-500">Filleuls actifs: </span>
                            <span className="font-semibold text-green-600">{user.affiliateStats.activeReferrals}</span>
                          </div>
                          {user.affiliateStats.pendingReferrals > 0 && (
                            <div className="text-xs">
                              <span className="text-slate-500">En attente: </span>
                              <span className="font-semibold text-amber-600">{user.affiliateStats.pendingReferrals}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className={user.isAffiliate 
                          ? "border-purple-600 text-purple-600 hover:bg-purple-50" 
                          : "border-slate-300 text-slate-600 hover:bg-slate-50"}
                        onClick={() => toggleAffiliateMutation.mutate(user.id)}
                        disabled={toggleAffiliateMutation.isPending}
                        title={user.isAffiliate ? "Retirer le statut affilié" : "Activer comme affilié"}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>

                      {(userStatus === 'pending' || !user.subscriptionStatus) && (
                        <Dialog open={dialogOpen && selectedUser?.id === user.id} onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (!open) setSelectedUser(null);
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => {
                                setSelectedUser(user);
                                setDialogOpen(true);
                              }}
                            >
                              Activer
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Activer l'abonnement</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <p className="text-sm text-slate-600 mb-2">
                                  Utilisateur: <strong>{user.name}</strong> ({user.email})
                                </p>
                              </div>

                              <div>
                                <Label htmlFor="activation_date">Date d'activation</Label>
                                <Input
                                  id="activation_date"
                                  type="date"
                                  value={activationDate}
                                  onChange={(e) => setActivationDate(e.target.value)}
                                />
                                <p className="text-xs text-slate-500 mt-1">
                                  Fin prévue: {format(addMonths(new Date(activationDate), 12), 'dd/MM/yyyy')}
                                </p>
                              </div>

<Button
                                onClick={handleActivate}
                                disabled={activateMutation.isPending}
                                className="w-full bg-green-600 hover:bg-green-700"
                              >
                                {activateMutation.isPending ? 'Activation...' : 'Confirmer l\'activation'}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      {userStatus === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-600 text-red-600 hover:bg-red-50"
                          onClick={() => expireMutation.mutate(user.id)}
                          disabled={expireMutation.isPending}
                        >
                          Désactiver
                        </Button>
                      )}

                      {(userStatus === 'suspended' || userStatus === 'cancelled' || userStatus === 'expired') && (
                        <Dialog open={dialogOpen && selectedUser?.id === user.id} onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (!open) setSelectedUser(null);
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700"
                              onClick={() => {
                                setSelectedUser(user);
                                setDialogOpen(true);
                              }}
                            >
                              Réactiver
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Réactiver l'abonnement</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <p className="text-sm text-slate-600 mb-2">
                                  Utilisateur: <strong>{user.name}</strong> ({user.email})
                                </p>
                              </div>

                              <div>
                                <Label htmlFor="activation_date">Date d'activation</Label>
                                <Input
                                  id="activation_date"
                                  type="date"
                                  value={activationDate}
                                  onChange={(e) => setActivationDate(e.target.value)}
                                />
                                <p className="text-xs text-slate-500 mt-1">
                                  Fin prévue: {format(addMonths(new Date(activationDate), 12), 'dd/MM/yyyy')}
                                </p>
                              </div>

<Button
                                onClick={handleActivate}
                                disabled={activateMutation.isPending}
                                className="w-full bg-green-600 hover:bg-green-700"
                              >
                                {activateMutation.isPending ? 'Réactivation...' : 'Confirmer la réactivation'}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                Aucun utilisateur trouvé
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
