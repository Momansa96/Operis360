'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from './ThemeToggle';

export default function DashboardWrapper({ 
  ClassicComponent, 
  FuturisticComponent 
}) {
  // Récupérer le thème depuis localStorage au montage
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Charger la préférence depuis localStorage
    const savedTheme = localStorage.getItem('dashboard-theme');
    if (savedTheme === 'futuristic') {
      setIsDarkMode(true);
    }
    setIsLoaded(true);
  }, []);

  const handleToggle = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    
    // Sauvegarder dans localStorage
    localStorage.setItem('dashboard-theme', newMode ? 'futuristic' : 'classic');
    
    // Animation de transition avec confetti effect
    if (typeof window !== 'undefined' && window.navigator.vibrate) {
      window.navigator.vibrate(50);
    }
  };

  // Ne rien afficher tant que le thème n'est pas chargé (évite le flash)
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Theme Toggle Button */}
      <ThemeToggle isDarkMode={isDarkMode} onToggle={handleToggle} />

      {/* Dashboard Content avec animation de transition */}
      <AnimatePresence mode="wait">
        {isDarkMode ? (
          <motion.div
            key="futuristic"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          >
            <FuturisticComponent />
          </motion.div>
        ) : (
          <motion.div
            key="classic"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          >
            <ClassicComponent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transition overlay effect */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white z-50 pointer-events-none"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
