import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  X,
  Download,
  Loader2,
  Package,
  Users,
  Truck
} from 'lucide-react';

// Configurations d'import par entite
const IMPORT_CONFIGS = {
  produits: {
    label: 'Produits',
    icon: Package,
    fields: [
      { key: 'nom', label: 'Nom du produit', required: true },
      { key: 'sku', label: 'SKU/Reference', required: false },
      { key: 'code_barres', label: 'Code-barres', required: false },
      { key: 'categorie', label: 'Categorie', required: false },
      { key: 'prix_achat', label: 'Prix achat', required: false, type: 'number' },
      { key: 'prix_vente', label: 'Prix vente', required: false, type: 'number' },
      { key: 'stock', label: 'Stock initial', required: false, type: 'number' },
      { key: 'stock_minimum', label: 'Stock minimum', required: false, type: 'number' },
      { key: 'unite', label: 'Unite', required: false },
    ],
  },
  clients: {
    label: 'Clients',
    icon: Users,
    fields: [
      { key: 'nom', label: 'Nom', required: true },
      { key: 'email', label: 'Email', required: false },
      { key: 'telephone', label: 'Telephone', required: false },
      { key: 'adresse', label: 'Adresse', required: false },
      { key: 'ville', label: 'Ville', required: false },
      { key: 'pays', label: 'Pays', required: false },
    ],
  },
  fournisseurs: {
    label: 'Fournisseurs',
    icon: Truck,
    fields: [
      { key: 'nom', label: 'Nom', required: true },
      { key: 'email', label: 'Email', required: false },
      { key: 'telephone', label: 'Telephone', required: false },
      { key: 'adresse', label: 'Adresse', required: false },
      { key: 'ville', label: 'Ville', required: false },
      { key: 'pays', label: 'Pays', required: false },
      { key: 'rccm', label: 'RCCM', required: false },
      { key: 'ifu', label: 'IFU', required: false },
    ],
  },
};

const STEPS = {
  SELECT_TYPE: 0,
  UPLOAD: 1,
  MAPPING: 2,
  PREVIEW: 3,
  IMPORTING: 4,
  COMPLETE: 5,
};

export default function ImportManager({ onImport, onClose }) {
  const [step, setStep] = useState(STEPS.SELECT_TYPE);
  const [entityType, setEntityType] = useState('');
  const [file, setFile] = useState(null);
  const [fileData, setFileData] = useState([]);
  const [fileColumns, setFileColumns] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});
  const [mappedData, setMappedData] = useState([]);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState({ success: 0, errors: [] });
  const fileInputRef = useRef(null);

  const entityConfig = entityType ? IMPORT_CONFIGS[entityType] : null;

  // Parser CSV simple
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length === 0) return { columns: [], data: [] };

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const row = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });
      return row;
    });

    return { columns: headers, data };
  };

  const handleFileSelect = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);

    try {
      const text = await selectedFile.text();
      const { columns, data } = parseCSV(text);
      
      setFileColumns(columns);
      setFileData(data);

      // Auto-mapping basique
      const autoMapping = {};
      if (entityConfig) {
        entityConfig.fields.forEach(field => {
          const match = columns.find(col => 
            col.toLowerCase().includes(field.key.toLowerCase()) ||
            col.toLowerCase().includes(field.label.toLowerCase())
          );
          if (match) {
            autoMapping[field.key] = match;
          }
        });
      }
      setColumnMapping(autoMapping);
      setStep(STEPS.MAPPING);
    } catch (error) {
      console.error('Erreur lecture fichier:', error);
      alert('Erreur lors de la lecture du fichier');
    }
  };

  const handleMappingChange = (fieldKey, columnName) => {
    setColumnMapping(prev => ({
      ...prev,
      [fieldKey]: columnName === 'ignore' ? null : columnName,
    }));
  };

  const validateAndPreview = () => {
    if (!entityConfig) return;

    const mapped = fileData.map((row, idx) => {
      const newRow = { _rowIndex: idx + 2 };
      const errors = [];

      entityConfig.fields.forEach(field => {
        const sourceColumn = columnMapping[field.key];
        let value = sourceColumn ? row[sourceColumn] : null;

        // Conversion de type
        if (value && field.type === 'number') {
          value = parseFloat(value.replace(/[^\d.-]/g, '')) || 0;
        }

        // Validation required
        if (field.required && !value) {
          errors.push(`${field.label} manquant`);
        }

        newRow[field.key] = value;
      });

      newRow._errors = errors;
      newRow._isValid = errors.length === 0;
      return newRow;
    });

    setMappedData(mapped);
    setStep(STEPS.PREVIEW);
  };

  const handleImport = async () => {
    setStep(STEPS.IMPORTING);
    setImportProgress(0);
    
    const validRows = mappedData.filter(row => row._isValid);
    const results = { success: 0, errors: [] };

    for (let i = 0; i < validRows.length; i++) {
      try {
        const row = { ...validRows[i] };
        delete row._rowIndex;
        delete row._errors;
        delete row._isValid;

        await onImport(entityType, row);
        results.success++;
      } catch (error) {
        results.errors.push({
          row: validRows[i]._rowIndex,
          message: error.message || 'Erreur inconnue',
        });
      }

      setImportProgress(Math.round(((i + 1) / validRows.length) * 100));
    }

    setImportResults(results);
    setStep(STEPS.COMPLETE);
  };

  const downloadTemplate = () => {
    if (!entityConfig) return;

    const headers = entityConfig.fields.map(f => f.label).join(',');
    const example = entityConfig.fields.map(f => {
      if (f.type === 'number') return '0';
      return 'Exemple';
    }).join(',');

    const csv = `${headers}\n${example}`;
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `modele_import_${entityType}.csv`;
    link.click();
  };

  const resetImport = () => {
    setStep(STEPS.SELECT_TYPE);
    setEntityType('');
    setFile(null);
    setFileData([]);
    setFileColumns([]);
    setColumnMapping({});
    setMappedData([]);
    setImportProgress(0);
    setImportResults({ success: 0, errors: [] });
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Import de donnees en masse
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20">
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        {/* Etapes */}
        <div className="flex items-center gap-2 mt-4 text-sm">
          {['Type', 'Fichier', 'Mapping', 'Apercu', 'Import'].map((label, idx) => (
            <React.Fragment key={label}>
              <div className={`flex items-center gap-1 ${step >= idx ? 'text-white' : 'text-blue-200'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  step > idx ? 'bg-emerald-500' : step === idx ? 'bg-white text-blue-900' : 'bg-blue-600'
                }`}>
                  {step > idx ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span className="hidden md:inline">{label}</span>
              </div>
              {idx < 4 && <ArrowRight className="w-4 h-4 text-blue-300" />}
            </React.Fragment>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Etape 1: Selection du type */}
        {step === STEPS.SELECT_TYPE && (
          <div className="space-y-6">
            <p className="text-slate-600">Selectionnez le type de donnees a importer :</p>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(IMPORT_CONFIGS).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setEntityType(key);
                      setStep(STEPS.UPLOAD);
                    }}
                    className="p-6 rounded-lg border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-center"
                  >
                    <Icon className="w-10 h-10 mx-auto mb-3 text-blue-600" />
                    <p className="font-semibold">{config.label}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Etape 2: Upload fichier */}
        {step === STEPS.UPLOAD && entityConfig && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-slate-600">
                Importer des <strong>{entityConfig.label}</strong>
              </p>
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="w-4 h-4 mr-2" />
                Telecharger modele
              </Button>
            </div>

            <div 
              className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              <FileSpreadsheet className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <p className="text-lg font-medium">Cliquez ou glissez votre fichier CSV</p>
              <p className="text-sm text-slate-500 mt-2">Format accepte : CSV (UTF-8)</p>
            </div>
          </div>
        )}

        {/* Etape 3: Mapping colonnes */}
        {step === STEPS.MAPPING && entityConfig && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Associez les colonnes</p>
                <p className="text-sm text-slate-500">{file?.name} - {fileData.length} lignes detectees</p>
              </div>
            </div>

            <div className="space-y-3">
              {entityConfig.fields.map(field => (
                <div key={field.key} className="flex items-center gap-4">
                  <div className="w-40">
                    <Label className="flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-red-500">*</span>}
                    </Label>
                  </div>
                  <Select
                    value={columnMapping[field.key] || 'ignore'}
                    onValueChange={(value) => handleMappingChange(field.key, value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Selectionner une colonne" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ignore">-- Ignorer --</SelectItem>
                      {fileColumns.map(col => (
                        <SelectItem key={col} value={col}>{col}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Etape 4: Apercu */}
        {step === STEPS.PREVIEW && entityConfig && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Apercu des donnees</p>
                <p className="text-sm text-slate-500">
                  {mappedData.filter(r => r._isValid).length} sur {mappedData.length} lignes valides
                </p>
              </div>
              {mappedData.some(r => !r._isValid) && (
                <Badge variant="destructive">
                  {mappedData.filter(r => !r._isValid).length} erreur(s)
                </Badge>
              )}
            </div>

            <div className="max-h-96 overflow-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    {entityConfig.fields.slice(0, 5).map(f => (
                      <TableHead key={f.key}>{f.label}</TableHead>
                    ))}
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mappedData.slice(0, 50).map((row, idx) => (
                    <TableRow key={idx} className={!row._isValid ? 'bg-red-50' : ''}>
                      <TableCell className="text-xs text-slate-500">{row._rowIndex}</TableCell>
                      {entityConfig.fields.slice(0, 5).map(f => (
                        <TableCell key={f.key} className="text-sm">
                          {row[f.key] || '-'}
                        </TableCell>
                      ))}
                      <TableCell>
                        {row._isValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <div className="flex items-center gap-1 text-red-600">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-xs">{row._errors[0]}</span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {mappedData.length > 50 && (
              <p className="text-sm text-slate-500">... et {mappedData.length - 50} autres lignes</p>
            )}
          </div>
        )}

        {/* Etape 5: Import en cours */}
        {step === STEPS.IMPORTING && (
          <div className="text-center py-12">
            <Loader2 className="w-16 h-16 mx-auto mb-4 text-blue-600 animate-spin" />
            <p className="text-lg font-medium">Import en cours...</p>
            <Progress value={importProgress} className="mt-4 max-w-md mx-auto" />
            <p className="text-sm text-slate-500 mt-2">{importProgress}%</p>
          </div>
        )}

        {/* Etape 6: Termine */}
        {step === STEPS.COMPLETE && (
          <div className="text-center py-12">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-emerald-500" />
            <p className="text-lg font-medium">Import termine !</p>
            <p className="text-slate-600 mt-2">
              {importResults.success} enregistrement(s) importe(s) avec succes
            </p>
            {importResults.errors.length > 0 && (
              <p className="text-red-600 mt-1">
                {importResults.errors.length} erreur(s)
              </p>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="bg-slate-50 flex justify-between">
        {step > STEPS.SELECT_TYPE && step < STEPS.COMPLETE && (
          <Button variant="outline" onClick={() => setStep(step - 1)}>
            Retour
          </Button>
        )}
        {step === STEPS.COMPLETE && (
          <Button variant="outline" onClick={resetImport}>
            Nouvel import
          </Button>
        )}

        <div className="flex gap-2 ml-auto">
          {step === STEPS.MAPPING && (
            <Button onClick={validateAndPreview}>
              Apercu
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {step === STEPS.PREVIEW && (
            <Button 
              onClick={handleImport}
              disabled={!mappedData.some(r => r._isValid)}
              className="bg-gradient-to-r from-emerald-600 to-emerald-500"
            >
              Importer {mappedData.filter(r => r._isValid).length} ligne(s)
            </Button>
          )}
          {step === STEPS.COMPLETE && (
            <Button onClick={onClose}>
              Fermer
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

