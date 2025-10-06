import { Alert, Responder, User, Coordinates } from '../types';

// Simulated database
let alerts: Alert[] = [];
let responders: Responder[] = [];
let users: User[] = [];

// Initialize with some dummy data
const initializeData = () => {
  // Add some responders around Delhi area
  responders = [
    {
      id: 'r1',
      name: 'Dr. Sharma',
      type: 'doctor',
      location: { lat: 28.6139, lng: 77.2090 },
      isAvailable: true,
      acceptedAlerts: 45,
      rating: 4.8,
    },
    {
      id: 'r2',
      name: 'Officer Singh',
      type: 'police',
      location: { lat: 28.6200, lng: 77.2150 },
      isAvailable: true,
      acceptedAlerts: 120,
      rating: 4.9,
    },
    {
      id: 'r3',
      name: 'NGO Helper',
      type: 'ngo',
      location: { lat: 28.6100, lng: 77.2050 },
      isAvailable: true,
      acceptedAlerts: 85,
      rating: 4.7,
    },
    {
      id: 'r4',
      name: 'Volunteer Rahul',
      type: 'volunteer',
      location: { lat: 28.6180, lng: 77.2100 },
      isAvailable: true,
      acceptedAlerts: 32,
      rating: 4.6,
    },
  ];
};

initializeData();

// Alert operations
export const createAlert = (alert: Omit<Alert, 'id' | 'timestamp'>): Alert => {
  const newAlert: Alert = {
    ...alert,
    id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    status: 'active',
  };
  
  alerts.unshift(newAlert);
  
  // Simulate backend broadcast
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('newAlert', { detail: newAlert }));
  }, 100);
  
  return newAlert;
};

export const getAlerts = (filter?: {
  status?: Alert['status'];
  type?: Alert['type'];
  userId?: string;
}): Alert[] => {
  let filtered = [...alerts];
  
  if (filter?.status) {
    filtered = filtered.filter(a => a.status === filter.status);
  }
  
  if (filter?.type) {
    filtered = filtered.filter(a => a.type === filter.type);
  }
  
  if (filter?.userId) {
    filtered = filtered.filter(a => a.userId === filter.userId);
  }
  
  return filtered;
};

export const getAlertById = (id: string): Alert | undefined => {
  return alerts.find(a => a.id === id);
};

export const updateAlert = (id: string, updates: Partial<Alert>): Alert | null => {
  const index = alerts.findIndex(a => a.id === id);
  if (index === -1) return null;
  
  alerts[index] = { ...alerts[index], ...updates };
  
  // Simulate backend broadcast
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('alertUpdated', { detail: alerts[index] }));
  }, 100);
  
  return alerts[index];
};

export const acceptAlert = (alertId: string, responderId: string, responderName: string): boolean => {
  const alert = getAlertById(alertId);
  if (!alert || alert.status !== 'active') return false;
  
  updateAlert(alertId, {
    status: 'accepted',
    assignedTo: responderId,
    assignedResponderName: responderName,
    eta: Math.floor(Math.random() * 15) + 5, // 5-20 minutes
  });
  
  return true;
};

export const resolveAlert = (alertId: string): boolean => {
  return updateAlert(alertId, { status: 'resolved' }) !== null;
};

export const flagAlert = (alertId: string): boolean => {
  return updateAlert(alertId, { isFlagged: true }) !== null;
};

// Responder operations
export const getResponders = (type?: Responder['type']): Responder[] => {
  if (!type) return responders;
  return responders.filter(r => r.type === type);
};

export const getNearbyResponders = (location: Coordinates, radiusKm: number = 5): Responder[] => {
  return responders.filter(responder => {
    const R = 6371; // Earth radius in km
    const dLat = ((responder.location.lat - location.lat) * Math.PI) / 180;
    const dLng = ((responder.location.lng - location.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((location.lat * Math.PI) / 180) *
        Math.cos((responder.location.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance <= radiusKm && responder.isAvailable;
  });
};

// User operations
export const createUser = (user: Omit<User, 'id' | 'trustScore'>): User => {
  const newUser: User = {
    ...user,
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    trustScore: 0,
  };
  
  users.push(newUser);
  return newUser;
};

export const getUserById = (id: string): User | undefined => {
  return users.find(u => u.id === id);
};

export const updateUser = (id: string, updates: Partial<User>): User | null => {
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  
  users[index] = { ...users[index], ...updates };
  return users[index];
};

// Analytics
export const getAnalytics = () => {
  const totalAlerts = alerts.length;
  const activeAlerts = alerts.filter(a => a.status === 'active').length;
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved').length;
  const falseAlerts = alerts.filter(a => a.status === 'false').length;
  
  const alertsByType = alerts.reduce((acc, alert) => {
    acc[alert.type] = (acc[alert.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const resolvedWithTime = alerts.filter(a => a.status === 'resolved' && a.eta);
  const averageResponseTime = resolvedWithTime.length > 0
    ? resolvedWithTime.reduce((sum, a) => sum + (a.eta || 0), 0) / resolvedWithTime.length
    : 0;
  
  const verifiedAlerts = alerts.filter(a => a.trustScore >= 3).length;
  const verificationRate = totalAlerts > 0 ? (verifiedAlerts / totalAlerts) * 100 : 0;
  
  // Group alerts by approximate region for heatmap
  const alertsByRegion = alerts.map(a => ({
    lat: Math.round(a.location.lat * 100) / 100,
    lng: Math.round(a.location.lng * 100) / 100,
    count: 1,
  }));
  
  return {
    totalAlerts,
    activeAlerts,
    resolvedAlerts,
    falseAlerts,
    averageResponseTime,
    alertsByType,
    alertsByRegion,
    verificationRate,
  };
};

// JWT Simulation
export const generateToken = (user: User): string => {
  return btoa(JSON.stringify({ userId: user.id, timestamp: Date.now() }));
};

export const verifyToken = (token: string): string | null => {
  try {
    const decoded = JSON.parse(atob(token));
    const age = Date.now() - decoded.timestamp;
    if (age > 24 * 60 * 60 * 1000) return null; // 24 hours
    return decoded.userId;
  } catch {
    return null;
  }
};
