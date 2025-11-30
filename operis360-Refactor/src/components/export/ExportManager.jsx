import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Download, 
  FileSpreadsheet, 
  FileText, 
  FileDown,
  CheckCircle2,
  Loader2,
  Table,
  Users,
  Package,
  Receipt,
  CreditCard,
  Truck
} from 'lucide-react';
import { EXPORT_CONFIGS, exportCustomReport } from '@/utils/exportUtils';

const ENTITY_ICONS = {
  produits: Package,
  clients: Users,
  fournisseurs: Truck,
  factures: Receipt,
  depenses: CreditCard,
  mouvements_stock: Table,
  paiements: CreditCard,
};

export default function ExportManager({
  open,
  onOpenChange,
  availableEntities = ['produits', 'clients', 'fournisseurs', 'factures', 'depenses'],
  dataFetcher,
}) {
  const [selectedEntity, setSelectedEntity] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('csv');
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const entityConfig = selectedEntity ? EXPORT_CONFIGS[selectedEntity] : null;

  const handleEntityChange = (entity) => {
    setSelectedEntity(entity);
    if (EXPORT_CONFIGS[entity]) {
      setSelectedColumns(EXPORT_CONFIGS[entity].columns.map(c => c.key));
    }
    setExportSuccess(false);
  };

  const toggleColumn = (columnKey) => {
    setSelectedColumns(prev => 
      prev.includes(columnKey)
        ? prev.filter(k => k !== columnKey)
        : [...prev, columnKey]
    );
  };

  const selectAllColumns = () => {
    if (entityConfig) {
      setSelectedColumns(entityConfig.columns.map(c => c.key));
    }
  };

  const deselectAllColumns = () => {
    setSelectedColumns([]);
  };

  const handleExport = async () => {
    if (!selectedEntity || !dataFetcher) return;

    setIsExporting(true);
    setExportSuccess(false);

    try {
      const data = await dataFetcher(selectedEntity);
      
      if (!data || data.length === 0) {
        alert('Aucune donnee a exporter');
        return;
      }

      const filteredColumns = entityConfig.columns.filter(c => 
        selectedColumns.includes(c.key)
      );

      await exportCustomReport(data, filteredColumns, entityConfig.filename, selectedFormat);
      setExportSuccess(true);
      
      setTimeout(() => {
        setExportSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Erreur export:', error);
      alert('Erreur export: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    setSelectedEntity('');
    setSelectedFormat('csv');
    setSelectedColumns([]);
    setExportSuccess(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Exporter des donnees
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label className="text-base font-medium mb-3 block">Type de donnees</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableEntities.map(entity => {
                const Icon = ENTITY_ICONS[entity] || FileDown;
                const config = EXPORT_CONFIGS[entity];
                const isSelected = selectedEntity === entity;
                
                return (
                  <button
                    key={entity}
                    type="button"
                    onClick={() => handleEntityChange(entity)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      isSelected 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                    <p className={`font-medium ${isSelected ? 'text-blue-900' : 'text-slate-700'}`}>
                      {config?.sheetName || entity}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedEntity && (
            <div>
              <Label className="text-base font-medium mb-3 block">Format export</Label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedFormat('csv')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                    selectedFormat === 'csv' 
                      ? 'border-emerald-500 bg-emerald-50' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <FileText className={`w-8 h-8 mx-auto mb-2 ${
                    selectedFormat === 'csv' ? 'text-emerald-600' : 'text-slate-400'
                  }`} />
                  <p className="font-medium text-center">CSV</p>
                  <p className="text-xs text-slate-500 text-center mt-1">Compatible tous logiciels</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFormat('xlsx')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                    selectedFormat === 'xlsx' 
                      ? 'border-emerald-500 bg-emerald-50' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <FileSpreadsheet className={`w-8 h-8 mx-auto mb-2 ${
                    selectedFormat === 'xlsx' ? 'text-emerald-600' : 'text-slate-400'
                  }`} />
                  <p className="font-medium text-center">Excel (XLSX)</p>
                  <p className="text-xs text-slate-500 text-center mt-1">Formatage avance</p>
                </button>
              </div>
            </div>
          )}

          {selectedEntity && entityConfig && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-base font-medium">Colonnes a exporter</Label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={selectAllColumns}>
                    Tout
                  </Button>
                  <Button variant="ghost" size="sm" onClick={deselectAllColumns}>
                    Aucun
                  </Button>
                </div>
              </div>
              <Card className="border-slate-200">
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {entityConfig.columns.map(column => (
                      <div key={column.key} className="flex items-center gap-2">
                        <Checkbox
                          id={column.key}
                          checked={selectedColumns.includes(column.key)}
                          onCheckedChange={() => toggleColumn(column.key)}
                        />
                        <Label 
                          htmlFor={column.key} 
                          className="text-sm cursor-pointer"
                        >
                          {column.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <p className="text-sm text-slate-500 mt-2">
                {selectedColumns.length} colonne(s) selectionnee(s)
              </p>
            </div>
          )}

          {exportSuccess && (
            <Card className="border-emerald-200 bg-emerald-50">
              <CardContent className="p-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <p className="text-emerald-800 font-medium">Export reussi !</p>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={handleClose}>
            Fermer
          </Button>
          <Button
            onClick={handleExport}
            disabled={!selectedEntity || selectedColumns.length === 0 || isExporting}
            className="bg-gradient-to-r from-blue-900 to-blue-700"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Export...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Exporter {selectedFormat.toUpperCase()}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

