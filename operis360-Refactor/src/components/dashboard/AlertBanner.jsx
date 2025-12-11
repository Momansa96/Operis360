'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X, ArrowRight, Package, FileText, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * AlertBanner - Bannière d'alerte moderne avec animations
 * Design inspiré de Dribbble
 */
export default function AlertBanner({ alerts = [], onDismiss }) {
  if (!alerts || alerts.length === 0) return null;

  const getAlertConfig = (type) => {
    const configs = {
      invoice: {
        icon: FileText,
        gradient: 'from-amber-500 to-orange-500',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        textColor: 'text-amber-900',
        iconBg: 'bg-amber-100',
      },
      payment: {
        icon: DollarSign,
        gradient: 'from-red-500 to-rose-500',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        textColor: 'text-red-900',
        iconBg: 'bg-red-100',
      },
      stock: {
        icon: Package,
        gradient: 'from-orange-500 to-amber-500',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        textColor: 'text-orange-900',
        iconBg: 'bg-orange-100',
      },
    };
    return configs[type] || configs.invoice;
  };

  return (
    <AnimatePresence mode="popLayout">
      <div className="grid md:grid-cols-3 gap-4">
        {alerts.map((alert, index) => {
          const config = getAlertConfig(alert.type);
          const Icon = config.icon;

          return (
            <motion.div
              key={alert.id || index}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -2 }}
              className="relative"
            >
              <div className={`relative overflow-hidden rounded-2xl border-2 ${config.borderColor} ${config.bgColor} shadow-lg hover:shadow-xl transition-all group`}>
                {/* Gradient top border */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config.gradient}`}></div>

                {/* Background decoration */}
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-white to-transparent opacity-20 rounded-full blur-2xl"></div>

                <div className="relative p-5">
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <motion.div
                      className={`flex-shrink-0 w-12 h-12 ${config.iconBg} rounded-xl flex items-center justify-center`}
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Icon className={`w-6 h-6 ${config.textColor}`} />
                    </motion.div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${config.textColor} mb-1`}>
                        {alert.title}
                      </p>
                      <p className={`text-xs ${config.textColor} opacity-75 mb-3`}>
                        {alert.message}
                      </p>

                      {/* Action button */}
                      {alert.link && (
                        <Link href={alert.link}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-3 ${config.textColor} hover:bg-white/50 gap-2 group/btn`}
                          >
                            <span className="text-xs font-medium">Voir</span>
                            <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                          </Button>
                        </Link>
                      )}
                    </div>

                    {/* Dismiss button */}
                    {onDismiss && (
                      <button
                        onClick={() => onDismiss(alert.id || index)}
                        className={`flex-shrink-0 w-6 h-6 rounded-lg ${config.iconBg} ${config.textColor} hover:bg-white/70 transition-colors flex items-center justify-center`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Bottom glow effect */}
                  <motion.div
                    className={`absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r ${config.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
                    initial={{ scaleX: 0 }}
                    whileHover={{ scaleX: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </AnimatePresence>
  );
}
