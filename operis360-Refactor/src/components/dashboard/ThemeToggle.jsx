'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Sparkles } from 'lucide-react';

export default function ThemeToggle({ isDarkMode, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5 }}
      className="fixed bottom-8 right-8 z-50"
    >
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onToggle}
        className={`
          relative overflow-hidden rounded-2xl p-4 shadow-2xl backdrop-blur-lg border-2
          transition-all duration-500 group
          ${isDarkMode 
            ? 'bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 shadow-blue-500/20' 
            : 'bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-red-500/20'
          }
        `}
      >
        {/* Glow effect */}
        <div className={`
          absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
          ${isDarkMode 
            ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20' 
            : 'bg-gradient-to-br from-red-500/20 to-rose-500/20'
          }
        `} />

        {/* Icon container */}
        <div className="relative z-10 flex items-center gap-3">
          <motion.div
            animate={{ rotate: isDarkMode ? 180 : 0 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            {isDarkMode ? (
              <Sparkles className="w-6 h-6 text-blue-400" />
            ) : (
              <Sun className="w-6 h-6 text-red-500" />
            )}
          </motion.div>

          <div className="text-left">
            <p className={`text-xs font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              Mode {isDarkMode ? 'Futuriste' : 'Classique'}
            </p>
            <p className={`text-[10px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Cliquer pour changer
            </p>
          </div>

          {/* Switch indicator */}
          <div className={`
            w-12 h-6 rounded-full relative
            ${isDarkMode ? 'bg-blue-500/30' : 'bg-red-500/30'}
          `}>
            <motion.div
              animate={{ x: isDarkMode ? 24 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className={`
                absolute top-0.5 left-0.5 w-5 h-5 rounded-full shadow-lg
                ${isDarkMode 
                  ? 'bg-gradient-to-br from-blue-400 to-purple-500' 
                  : 'bg-gradient-to-br from-red-500 to-rose-600'
                }
              `}
            />
          </div>
        </div>

        {/* Pulse animation */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`
            absolute inset-0 rounded-2xl
            ${isDarkMode 
              ? 'bg-blue-500/20' 
              : 'bg-red-500/20'
            }
          `}
        />
      </motion.button>

      {/* Tooltip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileHover={{ opacity: 1, y: 0 }}
        className={`
          absolute bottom-full right-0 mb-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap
          pointer-events-none
          ${isDarkMode 
            ? 'bg-slate-800 text-slate-300 border border-slate-700' 
            : 'bg-white text-slate-700 border border-slate-200 shadow-lg'
          }
        `}
      >
        Passer en mode {isDarkMode ? 'Classique' : 'Futuriste'}
        <div className={`
          absolute top-full right-4 w-2 h-2 rotate-45
          ${isDarkMode ? 'bg-slate-800 border-r border-b border-slate-700' : 'bg-white border-r border-b border-slate-200'}
        `} />
      </motion.div>
    </motion.div>
  );
}
