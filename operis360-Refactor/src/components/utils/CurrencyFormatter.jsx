import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";

// Context pour la configuration
const CurrencyContext = createContext(null);

// Hook pour utiliser le contexte de devise
export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    // Retourner une valeur par défaut si pas de provider
    return {
      config: { devise: 'XOF', symbole_devise: 'FCFA' },
      loading: false,
      formatMontant: (montant) => formatCurrency(montant, { devise: 'XOF', symbole_devise: 'FCFA' })
    };
  }
  return context;
}

// Provider de devise
export function CurrencyProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const configs = await base44.entities.Configuration.list();
      if (configs && configs.length > 0) {
        setConfig(configs[0]);
      } else {
        setConfig({ devise: 'XOF', symbole_devise: 'FCFA' });
      }
    } catch (error) {
      console.warn("Erreur chargement configuration:", error);
      setConfig({ devise: 'XOF', symbole_devise: 'FCFA' });
    } finally {
      setLoading(false);
    }
  };

  const formatMontant = (montant) => formatCurrency(montant, config);

  return (
    <CurrencyContext.Provider value={{ config, loading, formatMontant }}>
      {children}
    </CurrencyContext.Provider>
  );
}

// Fonction utilitaire pour formater les montants
export function formatCurrency(montant, config) {
  if (!montant && montant !== 0) return '0';
  
  const devise = config?.devise || 'XOF';
  const symbole = config?.symbole_devise || 'FCFA';
  
  // Formater le nombre avec séparateurs de milliers
  const formatted = montant.toLocaleString('fr-FR').replace(/\s/g, '.');
  
  // Ajouter le symbole de devise
  return `${formatted} ${symbole}`;
}

// Hook simple pour obtenir la config
export function useAppConfig() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    base44.entities.Configuration.list().then(configs => {
      console.log('✅ Configurations récupérées:', configs);
      if (configs && configs.length > 0) {
        setConfig(configs[0]);
      } else {
        console.warn('⚠️ Aucune configuration trouvée, utilisation des valeurs par défaut');
        setConfig({ devise: 'XOF', symbole_devise: 'FCFA' });
      }
    }).catch((error) => {
      console.error('❌ Erreur lors du chargement de la configuration:', error);
      setConfig({ devise: 'XOF', symbole_devise: 'FCFA' });
    });
  }, []);

  return config;
}