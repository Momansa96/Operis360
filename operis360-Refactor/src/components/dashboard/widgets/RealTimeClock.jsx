'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';

export default function RealTimeClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 shadow-2xl border border-slate-700/50"
    >
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10" />
      <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center backdrop-blur-sm">
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-sm font-semibold text-blue-400">Temps réel</span>
        </div>

        {/* Time Display */}
        <div className="mb-4">
          <motion.div
            key={format(time, 'HH:mm:ss')}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-5xl font-bold text-white mb-1 font-mono tabular-nums"
          >
            {format(time, 'HH:mm:ss')}
          </motion.div>
          
          <div className="flex items-center gap-2 text-slate-400">
            <CalendarIcon className="w-4 h-4" />
            <span className="text-sm font-medium">
              {format(time, "EEEE d MMMM yyyy", { locale: fr })}
            </span>
          </div>
        </div>

        {/* Progress bar for seconds */}
        <div className="w-full h-1 bg-slate-700/50 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
            initial={{ width: '0%' }}
            animate={{ width: `${(time.getSeconds() / 60) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </motion.div>
  );
}
