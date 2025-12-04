import React from 'react';
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KPICard({ title, value, icon: Icon, gradient = "from-blue-900 to-blue-700", trend, trendUp, subtitle }) {
  const renderIcon = () => {
    if (Icon) {
      return <Icon className="w-6 h-6 text-white" />;
    }
    return null;
  };

  return (
    <Card className="relative overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300 group">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full transform translate-x-12 -translate-y-12 group-hover:scale-110 transition-transform duration-300`} />

      <CardHeader className="p-6 relative z-10">
        {Icon && (
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg flex items-center justify-center`}>
              {renderIcon()}
            </div>
          </div>
        )}

        <div>
          <p className="text-sm font-medium text-slate-600 mb-2">{title}</p>
          <CardTitle className="text-3xl font-bold text-slate-900">
            {value}
          </CardTitle>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-2">{subtitle}</p>
          )}
        </div>

        {trend && (
          <div className="flex items-center mt-4 text-sm">
            {trendUp ? (
              <TrendingUp className="w-4 h-4 mr-1 text-red-500" />
            ) : (
              <TrendingDown className="w-4 h-4 mr-1 text-emerald-500" />
            )}
            <span className={trendUp ? "text-red-600 font-medium" : "text-emerald-600 font-medium"}>
              {trend}
            </span>
            <span className="text-slate-500 ml-1">vs mois dernier</span>
          </div>
        )}
      </CardHeader>
    </Card>
  );
}