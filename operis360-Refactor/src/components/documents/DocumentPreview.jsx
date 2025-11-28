import React, { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { generateDocumentPDF } from "@/utils/pdfGenerator";

import ClassiquePro from "./templates/ClassiquePro";
import ModerneMinimal from "./templates/ModerneMinimal";
import ElegantPremium from "./templates/ElegantPremium";
import CreatifColore from "./templates/CreatifColore";
import SimpleCompact from "./templates/SimpleCompact";

const TEMPLATES = {
  classiquePro: {
    name: "Classique Professionnel",
    component: ClassiquePro,
    description: "Style corporate traditionnel et épuré"
  },
  moderneMinimal: {
    name: "Moderne Minimaliste",
    component: ModerneMinimal,
    description: "Design épuré avec espaces blancs"
  },
  elegantPremium: {
    name: "Élégant Premium",
    component: ElegantPremium,
    description: "Look haut de gamme avec touches dorées"
  },
  creatifColore: {
    name: "Créatif Coloré",
    component: CreatifColore,
    description: "Design dynamique pour industries créatives"
  },
  simpleCompact: {
    name: "Simple Compact",
    component: SimpleCompact,
    description: "Maximum d'infos, style condensé"
  },
};

export default function DocumentPreview({ document, type, config, client, onClose }) {
  const [selectedTemplate, setSelectedTemplate] = useState('classiquePro');
  const [isGenerating, setIsGenerating] = useState(false);
  const templateRef = useRef(null);

  const TemplateComponent = TEMPLATES[selectedTemplate].component;

  const handleDownloadPDF = async () => {
    if (!templateRef.current) {
      toast.error('Erreur: Template non trouvé');
      return;
    }

    setIsGenerating(true);
    try {
      await generateDocumentPDF(
        templateRef.current,
        document.numero,
        type
      );
      toast.success('PDF téléchargé avec succès');
    } catch (error) {
      console.error('Erreur génération PDF:', error);
      toast.error(error.message || 'Erreur lors de la génération du PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <Card className="w-full max-w-5xl my-8 bg-white">
        <div className="flex justify-between items-center gap-4 p-4 border-b bg-slate-50">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-blue-600" />
            <div>
              <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                <SelectTrigger className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TEMPLATES).map(([key, template]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{template.name}</span>
                        <span className="text-xs text-slate-500">{template.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="bg-blue-900 text-white hover:bg-blue-800"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Génération...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger PDF
                </>
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <CardContent className="p-0 max-h-[80vh] overflow-y-auto">
          <div ref={templateRef}>
            <TemplateComponent
              document={document}
              type={type}
              config={config}
              client={client}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}