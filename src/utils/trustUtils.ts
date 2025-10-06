import { Alert, User, TrustCheckResult } from '../types';

export const calculateTrustScore = (user: User): number => {
  let score = 0;
  
  if (user.isPhoneVerified) score += 2;
  if (user.isIdVerified) score += 2;
  
  // Additional factors could be added here
  return Math.max(0, Math.min(10, score));
};

export const checkForDuplicateAlert = (
  newAlert: Alert,
  existingAlerts: Alert[]
): boolean => {
  const oneMinuteAgo = Date.now() - 60000;
  
  return existingAlerts.some((alert) => {
    if (alert.timestamp < oneMinuteAgo) return false;
    if (alert.type !== newAlert.type) return false;
    
    // Check if locations are very close (within 100m)
    const latDiff = Math.abs(alert.location.lat - newAlert.location.lat);
    const lngDiff = Math.abs(alert.location.lng - newAlert.location.lng);
    
    return latDiff < 0.001 && lngDiff < 0.001;
  });
};

export const detectAnomalousText = (text: string): boolean => {
  if (!text || text.trim().length === 0) return false;
  
  // Simulate AI-based anomaly detection
  const spamPatterns = [
    /test/i,
    /fake/i,
    /spam/i,
    /(.)\1{10,}/, // Repeated characters
    /^[^a-zA-Z0-9\s]{20,}$/, // Too many special characters
  ];
  
  return spamPatterns.some(pattern => pattern.test(text));
};

export const performTrustCheck = (
  user: User,
  alert: Alert,
  existingAlerts: Alert[]
): TrustCheckResult => {
  const score = calculateTrustScore(user);
  const isDuplicate = checkForDuplicateAlert(alert, existingAlerts);
  const isAnomalous = detectAnomalousText(alert.description || '');
  
  const reasons: string[] = [];
  let requiresOTP = false;
  
  if (score < 3) {
    reasons.push('Low trust score');
    requiresOTP = true;
  }
  
  if (isDuplicate) {
    reasons.push('Duplicate alert detected');
  }
  
  if (isAnomalous) {
    reasons.push('Suspicious content detected');
    requiresOTP = true;
  }
  
  if (!user.isPhoneVerified) {
    reasons.push('Phone not verified');
  }
  
  return {
    score,
    requiresOTP,
    isDuplicate,
    isAnomalous,
    reasons,
  };
};

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const verifyOTP = (entered: string, actual: string): boolean => {
  return entered === actual;
};

export const maskPhoneNumber = (phone: string): string => {
  if (!phone || phone.length < 4) return phone;
  const last4 = phone.slice(-4);
  return `****-${last4}`;
};

export const maskEmail = (email: string): string => {
  if (!email) return email;
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const maskedLocal = local.slice(0, 2) + '***';
  return `${maskedLocal}@${domain}`;
};

export const encryptSensitiveData = (data: string): string => {
  // Simulate encryption (in production, use proper encryption)
  return btoa(data);
};

export const decryptSensitiveData = (encrypted: string): string => {
  // Simulate decryption
  try {
    return atob(encrypted);
  } catch {
    return encrypted;
  }
};
