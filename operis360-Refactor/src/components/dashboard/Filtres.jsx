import React, { useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Filter, X } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function Filtres({ filters, setFilters, depenses }) {
  const options = useMemo(() => {
    const fournisseurs = [...new Set(depenses.map(d => d.fournisseur))].sort();
    const categories = [...new Set(depenses.map(d => d.categorie))].sort();

    return { fournisseurs, categories };
  }, [depenses]);

  const resetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      fournisseur: '',
      categorie: ''
    });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== null);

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
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Date début</label>
            <Input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value || '' })}
              className="border-slate-200"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Date fin</label>
            <Input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value || '' })}
              className="border-slate-200"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Fournisseur</label>
            <Select
              value={filters.fournisseur || 'all'}
              onValueChange={(v) => setFilters({ ...filters, fournisseur: v === 'all' ? '' : v })}
            >
              <SelectTrigger className="border-slate-200">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                {options.fournisseurs.map(f => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Catégorie</label>
            <Select
              value={filters.categorie || 'all'}
              onValueChange={(v) => setFilters({ ...filters, categorie: v === 'all' ? '' : v })}
            >
              <SelectTrigger className="border-slate-200">
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes</SelectItem>
                {options.categories.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}