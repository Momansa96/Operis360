'use client';

import React from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const FuturisticDonutChart = ({ 
  title, 
  data = [],
  labels = [],
  subtitle = ""
}) => {
  const chartOptions = {
    chart: {
      type: 'donut',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: {
          enabled: true,
          delay: 150
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      },
      background: 'transparent'
    },
    colors: ['#ef4444', '#f97316', '#8b5cf6', '#06b6d4', '#10b981'],
    labels: labels,
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '14px',
        fontWeight: 'bold',
        colors: ['#fff']
      },
      dropShadow: {
        enabled: true,
        top: 1,
        left: 1,
        blur: 2,
        opacity: 0.8
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: ['#dc2626', '#ea580c', '#7c3aed', '#0891b2', '#059669'],
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 0.9,
        stops: [0, 100]
      }
    },
    stroke: {
      width: 4,
      colors: ['#fff']
    },
    legend: {
      show: true,
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '14px',
      fontWeight: 600,
      labels: {
        colors: '#64748b'
      },
      markers: {
        size: 8,
        strokeWidth: 0,
        radius: 12
      },
      itemMargin: {
        horizontal: 12,
        vertical: 8
      }
    },
    plotOptions: {
      pie: {
        startAngle: 0,
        endAngle: 360,
        expandOnClick: true,
        offsetX: 0,
        offsetY: 0,
        customScale: 1,
        dataLabels: {
          offset: -10,
          minAngleToShowLabel: 10
        },
        donut: {
          size: '70%',
          background: 'transparent',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '16px',
              fontWeight: 700,
              color: '#1e293b',
              offsetY: -10
            },
            value: {
              show: true,
              fontSize: '28px',
              fontWeight: 900,
              color: '#0f172a',
              offsetY: 10,
              formatter: (val) => {
                return new Intl.NumberFormat('fr-FR', {
                  style: 'currency',
                  currency: 'XOF',
                  minimumFractionDigits: 0
                }).format(val);
              }
            },
            total: {
              show: true,
              showAlways: true,
              label: 'Total',
              fontSize: '18px',
              fontWeight: 700,
              color: '#64748b',
              formatter: (w) => {
                const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                return new Intl.NumberFormat('fr-FR', {
                  style: 'currency',
                  currency: 'XOF',
                  minimumFractionDigits: 0
                }).format(total);
              }
            }
          }
        }
      }
    },
    tooltip: {
      enabled: true,
      theme: 'dark',
      y: {
        formatter: (val) => {
          return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
            minimumFractionDigits: 0
          }).format(val);
        }
      },
      style: {
        fontSize: '14px',
        fontFamily: 'inherit'
      }
    },
    responsive: [{
      breakpoint: 768,
      options: {
        chart: {
          width: 280
        },
        legend: {
          position: 'bottom'
        }
      }
    }]
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="group relative"
    >
      {/* Effet de glow rotatif */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-pink-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 rounded-3xl blur-2xl -z-10"
      />
      
      {/* Carte principale */}
      <div className="relative bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 backdrop-blur-sm overflow-hidden">
        
        {/* Bulles décoratives animées */}
        <motion.div 
          animate={{ 
            y: [0, -20, 0],
            x: [0, 10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-10 right-10 w-20 h-20 bg-gradient-to-br from-red-400 to-pink-400 rounded-full opacity-20 blur-xl"
        />
        <motion.div 
          animate={{ 
            y: [0, 20, 0],
            x: [0, -10, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ 
            duration: 5, 
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute bottom-10 left-10 w-32 h-32 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full opacity-20 blur-xl"
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-6">
            <h3 className="text-2xl font-black text-slate-900 mb-1">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm text-slate-500">{subtitle}</p>
            )}
          </div>

          {/* Graphique Donut */}
          <div className="flex items-center justify-center">
            {typeof window !== 'undefined' && data.length > 0 && (
              <Chart
                options={chartOptions}
                series={data}
                type="donut"
                height={350}
              />
            )}
            
            {data.length === 0 && (
              <div className="flex items-center justify-center h-[350px] text-slate-400">
                <p className="text-lg font-semibold">Aucune donnée disponible</p>
              </div>
            )}
          </div>
        </div>

        {/* Effet de particules */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              y: [0, -100],
              opacity: [0, 1, 0]
            }}
            transition={{ 
              duration: 2 + i * 0.5, 
              repeat: Infinity,
              delay: i * 0.4
            }}
            className="absolute bottom-0 left-[${20 + i * 20}%] w-2 h-2 bg-red-500/50 rounded-full"
          />
        ))}
      </div>
    </motion.div>
  );
};

export default FuturisticDonutChart;
