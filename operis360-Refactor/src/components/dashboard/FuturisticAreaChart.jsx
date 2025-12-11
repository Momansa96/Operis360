'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';

// Import dynamique pour éviter les erreurs SSR
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const FuturisticAreaChart = ({ 
  title, 
  data = [], 
  categories = [],
  color = "#ef4444",
  subtitle = ""
}) => {
  const [timeRange, setTimeRange] = useState('month');

  const chartOptions = {
    chart: {
      type: 'area',
      height: 350,
      background: 'transparent',
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: false,
        }
      },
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
      dropShadow: {
        enabled: true,
        top: 0,
        left: 0,
        blur: 10,
        opacity: 0.2,
        color: color
      }
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: 'smooth',
      width: 3,
      colors: [color]
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.6,
        opacityTo: 0.1,
        stops: [0, 90, 100],
        colorStops: [
          {
            offset: 0,
            color: color,
            opacity: 0.6
          },
          {
            offset: 100,
            color: color,
            opacity: 0.1
          }
        ]
      }
    },
    xaxis: {
      categories: categories,
      labels: {
        style: {
          colors: '#64748b',
          fontSize: '12px',
          fontWeight: 500
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: '#64748b',
          fontSize: '12px',
          fontWeight: 500
        },
        formatter: (value) => {
          if (value >= 1000000) {
            return (value / 1000000).toFixed(1) + 'M';
          } else if (value >= 1000) {
            return (value / 1000).toFixed(0) + 'K';
          }
          return value.toFixed(0);
        }
      }
    },
    grid: {
      borderColor: '#e2e8f0',
      strokeDashArray: 5,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      },
      padding: {
        top: 0,
        right: 20,
        bottom: 0,
        left: 10
      }
    },
    tooltip: {
      theme: 'dark',
      x: {
        show: true
      },
      y: {
        formatter: (value) => {
          return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
            minimumFractionDigits: 0
          }).format(value);
        }
      },
      style: {
        fontSize: '14px',
        fontFamily: 'inherit'
      },
      marker: {
        show: true,
      }
    },
    legend: {
      show: false
    },
    responsive: [{
      breakpoint: 768,
      options: {
        chart: {
          height: 250
        }
      }
    }]
  };

  const series = [{
    name: title,
    data: data
  }];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="group relative"
    >
      {/* Effet de glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 rounded-3xl blur-2xl transition-all duration-500 -z-10" />
      
      {/* Carte principale */}
      <div className="relative bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 backdrop-blur-sm overflow-hidden">
        
        {/* Effet de lumière animé */}
        <motion.div 
          animate={{ 
            x: [-100, 400, -100],
            opacity: [0, 0.3, 0]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-transparent via-red-500/20 to-transparent blur-xl"
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-black text-slate-900 mb-1">
                {title}
              </h3>
              {subtitle && (
                <p className="text-sm text-slate-500">{subtitle}</p>
              )}
            </div>

            {/* Filtres de période */}
            <div className="flex gap-2 bg-slate-100 rounded-xl p-1">
              {['week', 'month', 'year'].map((range) => (
                <motion.button
                  key={range}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                    timeRange === range
                      ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {range === 'week' ? 'Semaine' : range === 'month' ? 'Mois' : 'Année'}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Graphique */}
          <div className="-mx-4">
            {typeof window !== 'undefined' && (
              <Chart
                options={chartOptions}
                series={series}
                type="area"
                height={350}
              />
            )}
          </div>
        </div>

        {/* Effet de scan */}
        <motion.div
          animate={{ x: [-100, 500, -100] }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute inset-y-0 w-1 bg-gradient-to-b from-transparent via-red-500/50 to-transparent"
        />
      </div>
    </motion.div>
  );
};

export default FuturisticAreaChart;
