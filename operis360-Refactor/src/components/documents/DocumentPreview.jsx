import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Download, Palette } from "lucide-react";

import ModeleClassique from "./templates/ModeleClassique";
import ModeleModerne from "./templates/ModeleModerne";
import ModeleMinimal from "./templates/ModeleMinimal";
import ModeleColore from "./templates/ModeleColore";
import ModeleElegant from "./templates/ModeleElegant";
import ModernePro from "./templates/ModernePro";
import Corporatif from "./templates/Corporatif";
import Creatif from "./templates/Creatif";
import Professionnel from "./templates/Professionnel";
import Simple from "./templates/Simple";

const TEMPLATES = {
  classique: { name: "Classique", component: ModeleClassique, defaultColors: { primary: '#1e293b', secondary: '#334155' } },
  moderne: { name: "Moderne", component: ModeleModerne, defaultColors: { primary: '#1e40af', secondary: '#3b82f6' } },
  minimal: { name: "Minimal", component: ModeleMinimal, defaultColors: { primary: '#0d9488', secondary: '#14b8a6' } },
  colore: { name: "Coloré", component: ModeleColore, defaultColors: { primary: '#f43f5e', secondary: '#fb7185' } },
  elegant: { name: "Élégant", component: ModeleElegant, defaultColors: { primary: '#7c3aed', secondary: '#a78bfa' } },
  modernePro: { name: "Moderne Pro", component: ModernePro, defaultColors: { primary: '#1e40af', secondary: '#3b82f6' } },
  corporatif: { name: "Corporatif", component: Corporatif, defaultColors: { primary: '#0f172a', secondary: '#475569' } },
  creatif: { name: "Créatif", component: Creatif, defaultColors: { primary: '#ec4899', secondary: '#f472b6' } },
  professionnel: { name: "Professionnel", component: Professionnel, defaultColors: { primary: '#059669', secondary: '#10b981' } },
  simple: { name: "Simple", component: Simple, defaultColors: { primary: '#64748b', secondary: '#94a3b8' } },
};

export default function DocumentPreview({ document, type, config, client, onClose, onExport }) {
  const [selectedTemplate, setSelectedTemplate] = useState('classique');
  const [colors, setColors] = useState(TEMPLATES.classique.defaultColors);
  
  const TemplateComponent = TEMPLATES[selectedTemplate].component;

  const handleTemplateChange = (value) => {
    setSelectedTemplate(value);
    setColors(TEMPLATES[value].defaultColors);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <Card className="w-full max-w-5xl my-8 bg-white">
        <div className="flex justify-between items-center gap-4 p-4 border-b">
          <div className="flex items-center gap-3">
            <Palette className="w-5 h-5 text-slate-600" />
            <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TEMPLATES).map(([key, template]) => (
                  <SelectItem key={key} value={key}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2 ml-4">
              <Label className="text-xs">Couleur 1:</Label>
              <Input
                type="color"
                value={colors.primary}
                onChange={(e) => setColors({ ...colors, primary: e.target.value })}
                className="w-16 h-8 p-1"
              />
              <Label className="text-xs ml-2">Couleur 2:</Label>
              <Input
                type="color"
                value={colors.secondary}
                onChange={(e) => setColors({ ...colors, secondary: e.target.value })}
                className="w-16 h-8 p-1"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onExport(document, type, selectedTemplate, colors)}>
              <Download className="w-4 h-4 mr-2" />
              Exporter HTML
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <CardContent className="p-0 max-h-[80vh] overflow-y-auto">
          <TemplateComponent
            document={document}
            type={type}
            config={config}
            client={client}
            colors={colors}
          />
        </CardContent>
      </Card>
    </div>
  );
}