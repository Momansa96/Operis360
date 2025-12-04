import React, { useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Filter, X, Calendar } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, format } from 'date-fns';

export default function FiltresVentes({ filters, setFilters, factures, clients }) {
  const options = useMemo(() => {
    const clientsList = clients.map(c => ({ id: c.id, nom: c.nom })).sort((a, b) => a.nom.localeCompare(b.nom));
    return { clients: clientsList };
  }, [clients]);

  const resetFilters = () => {
    setFilters({
      periode: 'mois',
      startDate: '',
      endDate: '',
      client_id: ''
    });
  };

  const handlePeriodeChange = (periode) => {
    const today = new Date();
    let startDate = '';
    let endDate = '';

    switch (periode) {
      case 'mois':
        startDate = format(startOfMonth(today), 'yyyy-MM-dd');
        endDate = format(endOfMonth(today), 'yyyy-MM-dd');
        break;
      case 'trimestre':
        startDate = format(startOfQuarter(today), 'yyyy-MM-dd');
        endDate = format(endOfQuarter(today), 'yyyy-MM-dd');
        break;
      case 'annee':
        startDate = format(startOfYear(today), 'yyyy-MM-dd');
        endDate = format(endOfYear(today), 'yyyy-MM-dd');
        break;
      case 'tout':
        startDate = '';
        endDate = '';
        break;
      case 'personnalise':
        // Garder les dates actuelles
        break;
    }

    setFilters({
      ...filters,
      periode,
      startDate,
      endDate
    });
  };

  const hasActiveFilters = filters.client_id !== '';

  return (
    <Card className="border-none shadow-lg bg-white">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="w-5 h-5 text-blue-900" />
          <h3 className="font-semibold text-slate-900">Filtres</h3>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="ml-auto text-slate-600 hover:text-slate-900"
            >
              <X className="w-4 h-4 mr-1" />
              Réinitialiser
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Période prédéfinie */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Période
            </label>
            <Select
              value={filters.periode || 'mois'}
              onValueChange={handlePeriodeChange}
            >
              <SelectTrigger className="border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mois">Ce mois</SelectItem>
                <SelectItem value="trimestre">Ce trimestre</SelectItem>
                <SelectItem value="annee">Cette année</SelectItem>
                <SelectItem value="tout">Tout</SelectItem>
                <SelectItem value="personnalise">Personnalisé</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date début (actif si personnalisé) */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Date début</label>
            <Input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value || '', periode: 'personnalise' })}
              className="border-slate-200"
              disabled={filters.periode !== 'personnalise' && filters.periode !== undefined}
            />
          </div>

          {/* Date fin (actif si personnalisé) */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Date fin</label>
            <Input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value || '', periode: 'personnalise' })}
              className="border-slate-200"
              disabled={filters.periode !== 'personnalise' && filters.periode !== undefined}
            />
          </div>

          {/* Filtre Client */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Client</label>
            <Select
              value={filters.client_id || 'all'}
              onValueChange={(v) => setFilters({ ...filters, client_id: v === 'all' ? '' : v })}
            >
              <SelectTrigger className="border-slate-200">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les clients</SelectItem>
                {options.clients.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
