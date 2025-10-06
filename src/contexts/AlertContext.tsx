import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from '../types';
import { getAlerts, createAlert as createAlertAPI, updateAlert as updateAlertAPI } from '../utils/mockBackend';

interface AlertContextType {
  alerts: Alert[];
  activeAlerts: Alert[];
  createAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => Alert;
  updateAlert: (id: string, updates: Partial<Alert>) => void;
  refreshAlerts: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const refreshAlerts = () => {
    const allAlerts = getAlerts();
    setAlerts(allAlerts);
  };

  useEffect(() => {
    refreshAlerts();

    // Listen for real-time updates
    const handleNewAlert = (event: Event) => {
      const customEvent = event as CustomEvent;
      setAlerts(prev => [customEvent.detail, ...prev]);
    };

    const handleAlertUpdated = (event: Event) => {
      const customEvent = event as CustomEvent;
      setAlerts(prev =>
        prev.map(alert =>
          alert.id === customEvent.detail.id ? customEvent.detail : alert
        )
      );
    };

    window.addEventListener('newAlert', handleNewAlert);
    window.addEventListener('alertUpdated', handleAlertUpdated);

    // Simulate real-time updates
    const interval = setInterval(refreshAlerts, 5000);

    return () => {
      window.removeEventListener('newAlert', handleNewAlert);
      window.removeEventListener('alertUpdated', handleAlertUpdated);
      clearInterval(interval);
    };
  }, []);

  const createAlert = (alert: Omit<Alert, 'id' | 'timestamp'>) => {
    const newAlert = createAlertAPI(alert);
    setAlerts(prev => [newAlert, ...prev]);
    return newAlert;
  };

  const updateAlert = (id: string, updates: Partial<Alert>) => {
    updateAlertAPI(id, updates);
    setAlerts(prev =>
      prev.map(alert => (alert.id === id ? { ...alert, ...updates } : alert))
    );
  };

  const activeAlerts = alerts.filter(a => a.status === 'active');

  return (
    <AlertContext.Provider
      value={{
        alerts,
        activeAlerts,
        createAlert,
        updateAlert,
        refreshAlerts,
      }}
    >
      {children}
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlerts must be used within AlertProvider');
  return context;
};
