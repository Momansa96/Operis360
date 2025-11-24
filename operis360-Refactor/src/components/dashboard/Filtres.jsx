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
    const departements = [...new Set(depenses.map(d => d.departement).filter(Boolean))].sort();
    
    return { fournisseurs, categories, departements };
  }, [depenses]);

  const resetFilters = () => {
    setFilters({
      dateDebut: null,
      dateFin: null,
      fournisseur: null,
      categorie: null,
      departement: null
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
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Date début</label>
            <Input
              type="date"
              value={filters.dateDebut || ''}
              onChange={(e) => setFilters({ ...filters, dateDebut: e.target.value || null })}
              className="border-slate-200"
            />
          </div>
          
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Date fin</label>
            <Input
              type="date"
              value={filters.dateFin || ''}
              onChange={(e) => setFilters({ ...filters, dateFin: e.target.value || null })}
              className="border-slate-200"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Fournisseur</label>
            <Select 
              value={filters.fournisseur || 'all'} 
              onValueChange={(v) => setFilters({ ...filters, fournisseur: v === 'all' ? null : v })}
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
              onValueChange={(v) => setFilters({ ...filters, categorie: v === 'all' ? null : v })}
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

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">Département</label>
            <Select 
              value={filters.departement || 'all'} 
              onValueChange={(v) => setFilters({ ...filters, departement: v === 'all' ? null : v })}
            >
              <SelectTrigger className="border-slate-200">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                {options.departements.map(d => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}