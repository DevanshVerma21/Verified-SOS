export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'requester' | 'volunteer' | 'doctor' | 'ngo' | 'police' | 'admin';
  trustScore: number;
  isPhoneVerified: boolean;
  isIdVerified: boolean;
  location?: Coordinates;
  avatar?: string;
  password?: string; // For demo purposes only
}

export interface Coordinates {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface Alert {
  id: string;
  userId: string;
  userName: string;
  type: 'medical' | 'safety' | 'disaster' | 'other';
  location: Coordinates;
  description?: string;
  photo?: string;
  audio?: string;
  timestamp: number;
  status: 'active' | 'accepted' | 'resolved' | 'false';
  assignedTo?: string;
  assignedResponderName?: string;
  eta?: number;
  isFlagged?: boolean;
  trustScore: number;
}

export interface Responder {
  id: string;
  name: string;
  type: 'volunteer' | 'doctor' | 'ngo' | 'police';
  location: Coordinates;
  isAvailable: boolean;
  acceptedAlerts: number;
  rating: number;
}

export interface TrustCheckResult {
  score: number;
  requiresOTP: boolean;
  isDuplicate: boolean;
  isAnomalous: boolean;
  reasons: string[];
}

export interface AnalyticsData {
  totalAlerts: number;
  activeAlerts: number;
  resolvedAlerts: number;
  falseAlerts: number;
  averageResponseTime: number;
  alertsByType: Record<string, number>;
  alertsByRegion: Array<{ lat: number; lng: number; count: number }>;
  verificationRate: number;
}
