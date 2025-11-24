import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PAYS_INDICATIFS = [
  // Afrique de l'Ouest
  { nom: "Bénin", code: "BJ", indicatif: "+229", flag: "🇧🇯" },
  { nom: "Burkina Faso", code: "BF", indicatif: "+226", flag: "🇧🇫" },
  { nom: "Côte d'Ivoire", code: "CI", indicatif: "+225", flag: "🇨🇮" },
  { nom: "Guinée-Bissau", code: "GW", indicatif: "+245", flag: "🇬🇼" },
  { nom: "Mali", code: "ML", indicatif: "+223", flag: "🇲🇱" },
  { nom: "Niger", code: "NE", indicatif: "+227", flag: "🇳🇪" },
  { nom: "Sénégal", code: "SN", indicatif: "+221", flag: "🇸🇳" },
  { nom: "Togo", code: "TG", indicatif: "+228", flag: "🇹🇬" },
  // Afrique Centrale
  { nom: "Cameroun", code: "CM", indicatif: "+237", flag: "🇨🇲" },
  { nom: "Centrafrique", code: "CF", indicatif: "+236", flag: "🇨🇫" },
  { nom: "Congo", code: "CG", indicatif: "+242", flag: "🇨🇬" },
  { nom: "RD Congo", code: "CD", indicatif: "+243", flag: "🇨🇩" },
  { nom: "Gabon", code: "GA", indicatif: "+241", flag: "🇬🇦" },
  { nom: "Guinée Équatoriale", code: "GQ", indicatif: "+240", flag: "🇬🇶" },
  { nom: "Tchad", code: "TD", indicatif: "+235", flag: "🇹🇩" },
  // Autres pays africains populaires
  { nom: "Ghana", code: "GH", indicatif: "+233", flag: "🇬🇭" },
  { nom: "Nigeria", code: "NG", indicatif: "+234", flag: "🇳🇬" },
  { nom: "Maroc", code: "MA", indicatif: "+212", flag: "🇲🇦" },
  { nom: "Algérie", code: "DZ", indicatif: "+213", flag: "🇩🇿" },
  { nom: "Tunisie", code: "TN", indicatif: "+216", flag: "🇹🇳" },
  // Autres
  { nom: "France", code: "FR", indicatif: "+33", flag: "🇫🇷" },
];

export default function PhoneSelector({ selectedCountry, phone, onCountryChange, onPhoneChange, error }) {
  const currentCountry = PAYS_INDICATIFS.find(p => p.code === selectedCountry) || PAYS_INDICATIFS[0];

  return (
    <div>
      <Label htmlFor="phone">Numéro de téléphone *</Label>
      <div className="flex gap-2">
        <Select
          value={selectedCountry}
          onValueChange={onCountryChange}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue>
              <div className="flex items-center gap-2">
                <span>{currentCountry.flag}</span>
                <span className="font-mono text-sm">{currentCountry.indicatif}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[300px]">
            {PAYS_INDICATIFS.map(pays => (
              <SelectItem key={pays.code} value={pays.code}>
                <div className="flex items-center gap-2">
                  <span>{pays.flag}</span>
                  <span>{pays.nom}</span>
                  <span className="text-slate-500 font-mono text-sm">({pays.indicatif})</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <div className="flex-1">
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={onPhoneChange}
            placeholder="XX XX XX XX XX"
            maxLength={14}
            className={error ? "border-red-500" : ""}
          />
        </div>
      </div>
      {error && (
        <p className="text-xs text-red-600 mt-1">{error}</p>
      )}
      <p className="text-xs text-slate-500 mt-1">
        Format: {currentCountry.indicatif} {phone || "XX XX XX XX XX"} (10 chiffres)
      </p>
    </div>
  );
}