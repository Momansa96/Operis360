'use client';


import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Users, CheckCircle2, Clock, XCircle, Search, Calendar, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { format, addMonths } from "date-fns";
import { toast } from "sonner";

export default function GestionUtilisateurs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [activationDate, setActivationDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: currentUser, isLoading: loadingCurrentUser } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me()
  });

  const { data: users = [], isLoading: loadingUsers, error: usersError } = useQuery({
    queryKey: ['all_users'],
    queryFn: async () => {
      try {
        const response = await base44.functions.invoke('adminUsers', { action: 'listUsers' });
        return response.data.users || [];
      } catch (error) {
        console.error("Erreur lors de la récupération des utilisateurs:", error);
        throw error;
      }
    },
    enabled: !!currentUser && currentUser?.role === 'admin',
  });

  const activateMutation = useMutation({
    mutationFn: async ({ userId, activationDate, notes, userEmail, userName }) => {
      const endDate = format(addMonths(new Date(activationDate), 12), 'yyyy-MM-dd');
      const response = await base44.functions.invoke('adminUsers', {
        action: 'updateUser',
        userId,
        data: {
          account_status: 'active',
          activation_date: activationDate,
          subscription_end_date: endDate,
          notes_admin: notes
        }
      });

      // Envoyer l'email de notification
      await base44.integrations.Core.SendEmail({
        to: userEmail,
        subject: "🎉 Votre compte Operis360 a été activé !",
        body: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Operis360</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e3a8a; margin-top: 0;">Bonjour ${userName},</h2>
              
              <p style="color: #334155; font-size: 16px; line-height: 1.6;">
                Bonne nouvelle ! Votre compte Operis360 a été <strong style="color: #10b981;">activé avec succès</strong>.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
                <p style="margin: 0; color: #334155; font-size: 14px;">
                  <strong>Date d'activation :</strong> ${format(new Date(activationDate), 'dd/MM/yyyy')}<br/>
                  <strong>Fin d'abonnement :</strong> ${format(addMonths(new Date(activationDate), 12), 'dd/MM/yyyy')}<br/>
                  <strong>Durée :</strong> 12 mois d'accès complet
                </p>
              </div>
              
              <p style="color: #334155; font-size: 16px; line-height: 1.6;">
                Vous pouvez maintenant profiter de toutes les fonctionnalités de la plateforme :
              </p>
              
              <ul style="color: #334155; font-size: 15px; line-height: 1.8;">
                <li>✅ Gestion complète des ventes et factures</li>
                <li>✅ Suivi des stocks en temps réel</li>
                <li>✅ Module de production</li>
                <li>✅ Analyses et rapports détaillés</li>
                <li>✅ Support prioritaire</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${window.location.origin}" 
                   style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); 
                          color: white; 
                          padding: 15px 40px; 
                          text-decoration: none; 
                          border-radius: 8px; 
                          display: inline-block;
                          font-weight: bold;
                          font-size: 16px;">
                  Accéder à Operis360
                </a>
              </div>
              
              <p style="color: #64748b; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
                Besoin d'aide ? Contactez-nous sur WhatsApp : <strong>+229 63 30 81 30</strong>
              </p>
              
              <p style="color: #94a3b8; font-size: 12px; margin-top: 20px; text-align: center;">
                © 2024 Operis360 - Logiciel de gestion d'entreprise
              </p>
            </div>
          </div>
        `
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      setSelectedUser(null);
      setNotes("");
      setDialogOpen(false);
      toast.success("Compte activé et email envoyé à l'utilisateur");
    },
    onError: (error) => {
      toast.error("Erreur lors de l'activation du compte");
      console.error(error);
    }
  });

  const expireMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await base44.functions.invoke('adminUsers', {
        action: 'updateUser',
        userId,
        data: {
          account_status: 'expired'
        }
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      toast.success("Compte désactivé");
    }
  });

  const migrateMutation = useMutation({
    mutationFn: async () => {
      const usersToMigrate = users.filter(u => !u.account_status || u.account_status === 'pending');
      const promises = usersToMigrate.map(async (user) => {
        const response = await base44.functions.invoke('adminUsers', {
          action: 'updateUser',
          userId: user.id,
          data: {
            account_status: 'active',
            activation_date: format(new Date(), 'yyyy-MM-dd'),
            subscription_end_date: format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
            notes_admin: 'Migration automatique - compte existant activé'
          }
        });

        // Envoyer email pour chaque utilisateur migré
        await base44.integrations.Core.SendEmail({
          to: user.email,
          subject: "🎉 Votre compte Operis360 a été activé !",
          body: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 28px;">Operis360</h1>
              </div>
              
              <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
                <h2 style="color: #1e3a8a; margin-top: 0;">Bonjour ${user.full_name},</h2>
                
                <p style="color: #334155; font-size: 16px; line-height: 1.6;">
                  Votre compte Operis360 a été <strong style="color: #10b981;">activé automatiquement</strong> pour 12 mois.
                </p>
                
                <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
                  <p style="margin: 0; color: #334155; font-size: 14px;">
                    <strong>Fin d'abonnement :</strong> ${format(addMonths(new Date(), 12), 'dd/MM/yyyy')}<br/>
                    <strong>Durée :</strong> 12 mois d'accès complet
                  </p>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${window.location.origin}" 
                     style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); 
                            color: white; 
                            padding: 15px 40px; 
                            text-decoration: none; 
                            border-radius: 8px; 
                            display: inline-block;
                            font-weight: bold;
                            font-size: 16px;">
                    Accéder à Operis360
                  </a>
                </div>
              </div>
            </div>
          `
        });

        return response;
      });
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all_users'] });
      toast.success("Tous les comptes ont été activés et les emails envoyés");
    }
  });

  const handleActivate = () => {
    if (selectedUser) {
      activateMutation.mutate({
        userId: selectedUser.id,
        activationDate,
        notes,
        userEmail: selectedUser.email,
        userName: selectedUser.full_name
      });
    }
  };

  const filteredUsers = users.filter(u =>
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (user) => {
    const status = user.account_status || 'pending';
    
    if (status === 'active') {
      const isExpired = user.subscription_end_date && new Date(user.subscription_end_date) < new Date();
      if (isExpired) {
        return <Badge className="bg-orange-500"><XCircle className="w-3 h-3 mr-1" />Expiré</Badge>;
      }
      return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Actif</Badge>;
    }
    if (status === 'expired') {
      return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Expiré</Badge>;
    }
    return <Badge className="bg-amber-500"><Clock className="w-3 h-3 mr-1" />En attente</Badge>;
  };

  const usersWithoutStatus = users.filter(u => !u.account_status);
  const pendingUsers = users.filter(u => u.account_status === 'pending');
  const activeUsers = users.filter(u => u.account_status === 'active' && 
    (!u.subscription_end_date || new Date(u.subscription_end_date) >= new Date()));
  const expiredUsers = users.filter(u => u.account_status === 'expired' || 
    (u.subscription_end_date && new Date(u.subscription_end_date) < new Date()));

  if (loadingCurrentUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="p-8">
        <div className="max-w-md mx-auto text-center py-20">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Accès refusé</h2>
          <p className="text-slate-600">Cette page est réservée aux administrateurs.</p>
        </div>
      </div>
    );
  }

  if (loadingUsers) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (usersError) {
    return (
      <div className="p-8">
        <div className="max-w-md mx-auto text-center py-20">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Erreur de chargement</h2>
          <p className="text-slate-600 mb-4">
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
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Gestion des Utilisateurs
          </h1>
          <p className="text-slate-600">
            Gérez les abonnements et les accès ({users.length} utilisateur{users.length > 1 ? 's' : ''})
          </p>
        </div>

        {usersWithoutStatus.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-amber-900 font-medium mb-2">
                    {usersWithoutStatus.length} utilisateur(s) existant(s) sans statut détecté(s)
                  </p>
                  <p className="text-amber-800 text-sm mb-3">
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
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">{users.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">En attente</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-amber-600">
                {pendingUsers.length + usersWithoutStatus.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Actifs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                {activeUsers.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Expirés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-red-600">
                {expiredUsers.length}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Rechercher un utilisateur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white"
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
                const userStatus = user.account_status || 'pending';
                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-medium text-slate-900">{user.full_name}</p>
                        {getStatusBadge(user)}
                        {user.role === 'admin' && (
                          <Badge variant="outline" className="text-blue-600 border-blue-600">Admin</Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{user.email}</p>
                      {user.subscription_end_date && (
                        <p className="text-xs text-slate-500 mt-1">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          Fin d'abonnement: {format(new Date(user.subscription_end_date), 'dd/MM/yyyy')}
                        </p>
                      )}
                      {user.notes_admin && (
                        <p className="text-xs text-slate-500 mt-1 italic">Note: {user.notes_admin}</p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {(userStatus === 'pending' || !user.account_status) && (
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
                                  Utilisateur: <strong>{user.full_name}</strong> ({user.email})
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

                              <div>
                                <Label htmlFor="notes">Notes (optionnel)</Label>
                                <Textarea
                                  id="notes"
                                  value={notes}
                                  onChange={(e) => setNotes(e.target.value)}
                                  placeholder="Mode de paiement, montant, etc."
                                  rows={3}
                                />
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

                      {userStatus === 'expired' && (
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
                                  Utilisateur: <strong>{user.full_name}</strong> ({user.email})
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

                              <div>
                                <Label htmlFor="notes">Notes (optionnel)</Label>
                                <Textarea
                                  id="notes"
                                  value={notes}
                                  onChange={(e) => setNotes(e.target.value)}
                                  placeholder="Mode de paiement, montant, etc."
                                  rows={3}
                                />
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
