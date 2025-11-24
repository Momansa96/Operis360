import React, { useRef } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function FileUploadZone({ onFileSelect, isProcessing }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-300">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileChange}
        className="hidden"
        disabled={isProcessing}
      />
      
      <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <FileSpreadsheet className="w-10 h-10 text-blue-900" />
      </div>

      <h3 className="text-xl font-semibold text-slate-900 mb-2">
        Glissez-déposez votre fichier
      </h3>
      <p className="text-slate-600 mb-6">
        ou cliquez pour sélectionner un fichier Excel ou CSV
      </p>

      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={isProcessing}
        className="bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
            Traitement en cours...
          </>
        ) : (
          <>
            <Upload className="w-5 h-5 mr-2" />
            Sélectionner un fichier
          </>
        )}
      </Button>

      <p className="text-xs text-slate-500 mt-6">
        Formats acceptés : .xlsx, .xls, .csv (max 10 Mo)
      </p>
    </div>
  );
}