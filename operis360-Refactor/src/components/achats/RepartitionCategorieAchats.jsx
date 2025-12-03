import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PieChart } from 'lucide-react';
import { formatCurrency } from "../utils/CurrencyFormatter";

// Palette de couleurs pour les catégories d'achats/dépenses
const COULEURS_CATEGORIES = {
  'Loyer et immobilier': '#EF4444',      // Rouge
  'Salaires et charges': '#3B82F6',      // Bleu
  'Fournitures': '#10B981',              // Vert
  'Marketing': '#F59E0B',                // Orange
  'Transport': '#8B5CF6',                // Violet
  'Équipement': '#06B6D4',               // Cyan
  'Services': '#EC4899',                 // Rose
  'Énergie': '#FACC15',                  // Jaune
  'Télécommunications': '#14B8A6',       // Teal
  'Assurances': '#6366F1',               // Indigo
  'Entretien': '#84CC16',                // Lime
  'Formation': '#A855F7',                // Purple
  'Autre': '#64748B',                    // Gris
};

// Génère une couleur basée sur le hash du nom de catégorie
const getCouleurCategorie = (categorie) => {
  if (COULEURS_CATEGORIES[categorie]) {
    return COULEURS_CATEGORIES[categorie];
  }

  // Couleurs de secours pour les catégories non mappées
  const couleursFallback = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];
  const hash = categorie.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
  return couleursFallback[hash % couleursFallback.length];
};

export default function RepartitionCategorieAchats({ achats, config }) {
  const data = useMemo(() => {
    const categorieTotals = {};

    achats.forEach(a => {
      const cat = a.categorie || 'Autre';
      categorieTotals[cat] = (categorieTotals[cat] || 0) + a.montant_ttc;
    });

    return Object.entries(categorieTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8)
      .map(([categorie, montant], index) => ({
        index,
        categorie,
        montant: Math.round(montant),
        couleur: getCouleurCategorie(categorie)
      }));
  }, [achats]);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <PieChart className="w-5 h-5 text-orange-600" />
          Répartition par catégorie
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-6">
          {/* Légendes à gauche */}
          <div className="flex flex-col justify-center space-y-2 min-w-[180px]">
            {data.map((item, index) => (
              <div key={index} className="flex items-center gap-2 group cursor-default">
                <div
                  className="w-4 h-4 rounded flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: item.couleur }}
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                    {item.categorie}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatCurrency(item.montant, config)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Graphique à droite */}
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={data} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  style={{ fontSize: '13px' }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="index"
                  stroke="transparent"
                  tick={false}
                  width={0}
                />
                <Tooltip
                  formatter={(value, name, props) => [
                    formatCurrency(value, config),
                    props.payload.categorie
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                    padding: '12px'
                  }}
                />
                <Bar
                  dataKey="montant"
                  radius={[0, 8, 8, 0]}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.couleur} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}