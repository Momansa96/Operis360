import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, AlertCircle, Package, XCircle } from 'lucide-react';
import { formatCurrency, useAppConfig } from "../utils/CurrencyFormatter";
import { useTheme } from '@/contexts/ThemeContext';

export default function StockStats({ stats }) {
  const config = useAppConfig();
  const formatMontant = (montant) => formatCurrency(montant, config);
  const { isDarkMode } = useTheme();

  return (
    <div className="grid md:grid-cols-4 gap-6">
      <Card className={`shadow-lg transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
          : 'border-none bg-gradient-to-br from-purple-50 to-white'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-500 rounded-xl flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Valeur du stock</p>
              <p className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {formatMontant(stats.valeurStock)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={`shadow-lg transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
          : 'border-none bg-gradient-to-br from-emerald-50 to-white'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Produits en stock</p>
              <p className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {stats.produitsEnStock}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={`shadow-lg transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
          : 'border-none bg-gradient-to-br from-amber-50 to-white'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Alertes stock</p>
              <p className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {stats.produitsAlerte}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={`shadow-lg transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-slate-900/50 backdrop-blur-sm border-slate-800/50' 
          : 'border-none bg-gradient-to-br from-red-50 to-white'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-500 rounded-xl flex items-center justify-center">
              <XCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>Ruptures</p>
              <p className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {stats.produitsRupture}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}