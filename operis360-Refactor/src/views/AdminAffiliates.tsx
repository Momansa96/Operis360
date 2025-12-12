'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Search, Trash2, Copy, CheckCircle, Users, TrendingUp } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface Affiliate {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  isAffiliate: boolean;
  createdAt: string;
  totalReferrals: number;
  convertedReferrals: number;
  conversionRate: number;
}

export default function AdminAffiliates() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [affiliateToDelete, setAffiliateToDelete] = useState<string | null>(null);
  const [newAffiliate, setNewAffiliate] = useState({ name: '', email: '' });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isDarkMode } = useTheme();

  // Récupérer la liste des affiliés
  const { data, isLoading } = useQuery({
    queryKey: ['admin-affiliates', page, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(search && { search }),
      });

      const response = await fetch(`/api/admin/affiliates?${params}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la récupération des affiliés');
      }
      return response.json();
    },
  });

  // Créer un affilié
  const createMutation = useMutation({
    mutationFn: async (data: { name: string; email: string }) => {
      const response = await fetch('/api/admin/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-affiliates'] });
      setIsDialogOpen(false);
      setNewAffiliate({ name: '', email: '' });
      toast({
        title: 'Succès',
        description: 'Compte commercial créé avec succès',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Supprimer un affilié
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/affiliates/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la suppression');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-affiliates'] });
      toast({
        title: 'Succès',
        description: 'Compte commercial supprimé avec succès',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleCreate = () => {
    if (!newAffiliate.name || !newAffiliate.email) {
      toast({
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs',
        variant: 'destructive',
      });
      return;
    }

    createMutation.mutate(newAffiliate);
  };

  const handleDelete = (id: string) => {
    setAffiliateToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (affiliateToDelete) {
      deleteMutation.mutate(affiliateToDelete);
      setIsDeleteDialogOpen(false);
      setAffiliateToDelete(null);
    }
  };

  const copyReferralCode = (code: string) => {
    const referralUrl = `${window.location.origin}/signup?ref=${code}`;
    navigator.clipboard.writeText(referralUrl);
    setCopiedCode(code);
    toast({
      title: 'Copié !',
      description: 'Lien de parrainage copié dans le presse-papiers',
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const totalReferrals = data?.affiliates?.reduce(
    (sum: number, a: Affiliate) => sum + a.totalReferrals,
    0
  ) || 0;

  const totalConverted = data?.affiliates?.reduce(
    (sum: number, a: Affiliate) => sum + a.convertedReferrals,
    0
  ) || 0;

  return (
    <div className={`p-8 space-y-6 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-3xl font-bold transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>Comptes Commerciaux</h1>
          <p className={`mt-1 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Gérez les comptes commerciaux avec système d'affiliation
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Nouveau commercial
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un compte commercial</DialogTitle>
              <DialogDescription>
                Créez un nouveau compte commercial avec affiliation activée.
                Ce compte ne pourra pas se connecter à l'application.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>
                <Input
                  id="name"
                  placeholder="Ex: Jean Dupont"
                  value={newAffiliate.name}
                  onChange={(e) =>
                    setNewAffiliate({ ...newAffiliate, name: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Ex: jean.dupont@example.com"
                  value={newAffiliate.email}
                  onChange={(e) =>
                    setNewAffiliate({ ...newAffiliate, email: e.target.value })
                  }
                />
                <p className="text-xs text-slate-500">
                  Cet email servira uniquement d'identifiant, pas pour la connexion
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className={`transition-colors duration-300 ${
                  isDarkMode 
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800/50 hover:text-white' 
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Annuler
              </Button>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Création...' : 'Créer'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`transition-colors duration-300 ${
          isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
        }`}>
          <CardHeader className="pb-3">
            <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Total Commerciaux
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {data?.total || 0}
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className={`transition-colors duration-300 ${
          isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
        }`}>
          <CardHeader className="pb-3">
            <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Total Parrainages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {totalReferrals}
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className={`transition-colors duration-300 ${
          isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
        }`}>
          <CardHeader className="pb-3">
            <CardTitle className={`text-sm font-medium transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Conversions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {totalConverted}
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recherche */}
      <Card className={`transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
      }`}>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 transition-colors duration-300 ${
              isDarkMode ? 'text-slate-500' : 'text-slate-400'
            }`} />
            <Input
              placeholder="Rechercher par nom, email ou code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`pl-10 transition-colors duration-300 ${
                isDarkMode 
                  ? 'bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500' 
                  : 'bg-white'
              }`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Liste des affiliés */}
      <Card className={`transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' : ''
      }`}>
        <CardContent className="p-0">
          {isLoading ? (
            <div className={`p-8 text-center transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-500'
            }`}>
              Chargement...
            </div>
          ) : data?.affiliates?.length === 0 ? (
            <div className={`p-8 text-center transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-500'
            }`}>
              Aucun compte commercial trouvé
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Code de parrainage</TableHead>
                  <TableHead className="text-center">Parrainages</TableHead>
                  <TableHead className="text-center">Conversions</TableHead>
                  <TableHead className="text-center">Taux</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.affiliates?.map((affiliate: Affiliate) => (
                  <TableRow key={affiliate.id}>
                    <TableCell className="font-medium">
                      {affiliate.name}
                    </TableCell>
                    <TableCell>{affiliate.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <code className={`px-2 py-1 rounded text-sm font-mono transition-colors duration-300 ${
                            isDarkMode 
                              ? 'bg-slate-800/50 text-slate-300' 
                              : 'bg-slate-100 text-slate-900'
                          }`}>
                            {affiliate.referralCode}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyReferralCode(affiliate.referralCode)}
                            className="h-7 w-7 p-0"
                            title="Copier le lien complet"
                          >
                            {copiedCode === affiliate.referralCode ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                        <span className={`text-xs transition-colors duration-300 ${
                          isDarkMode ? 'text-slate-500' : 'text-slate-500'
                        }`}>
                          {window.location.origin}/signup?ref={affiliate.referralCode}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary">
                        {affiliate.totalReferrals}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={
                          affiliate.convertedReferrals > 0
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        {affiliate.convertedReferrals}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`font-medium transition-colors duration-300 ${
                          affiliate.conversionRate > 0
                            ? isDarkMode ? 'text-emerald-400' : 'text-green-600'
                            : isDarkMode ? 'text-slate-500' : 'text-slate-400'
                        }`}
                      >
                        {affiliate.conversionRate}%
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(affiliate.id)}
                        disabled={
                          deleteMutation.isPending ||
                          affiliate.totalReferrals > 0
                        }
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        title={
                          affiliate.totalReferrals > 0
                            ? 'Impossible de supprimer un compte avec des parrainages'
                            : 'Supprimer'
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {data && data.total > data.limit && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Précédent
          </Button>
          <span className="flex items-center px-4 text-sm text-slate-600">
            Page {page} sur {Math.ceil(data.total / data.limit)}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= Math.ceil(data.total / data.limit)}
          >
            Suivant
          </Button>
        </div>
      )}

      {/* Modale de confirmation de suppression */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer ce compte commercial ?
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <p className="text-sm text-slate-600">
              Cette action est irréversible. Le compte commercial sera définitivement supprimé.
            </p>
          </div>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setAffiliateToDelete(null);
              }}
              disabled={deleteMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Suppression...' : 'Supprimer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
