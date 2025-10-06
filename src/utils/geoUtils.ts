import { Coordinates, Alert } from '../types';

export const getCurrentLocation = async (): Promise<Coordinates> => {
  // Try to use Google Maps high-accuracy location if available
  try {
    const { getCurrentLocationAccurate } = await import('./googleMapsConfig');
    const googleLocation = await getCurrentLocationAccurate();
    if (googleLocation) {
      return {
        lat: googleLocation.lat,
        lng: googleLocation.lng,
        accuracy: googleLocation.accuracy,
      };
    }
  } catch (error) {
    console.log('Google Maps location unavailable, using browser geolocation');
  }

  // Fallback to browser geolocation
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      () => {
        // Simulate location if denied (for development)
        console.warn('Location access denied, using simulated location');
        resolve({
          lat: 28.6139 + (Math.random() - 0.5) * 0.1,
          lng: 77.2090 + (Math.random() - 0.5) * 0.1,
          accuracy: 100,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );
  });
};

export const calculateDistance = (
  coord1: Coordinates,
  coord2: Coordinates
): number => {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

export const sortAlertsByDistance = (
  alerts: Alert[],
  userLocation: Coordinates
): Alert[] => {
  return [...alerts].sort((a, b) => {
    const distA = calculateDistance(userLocation, a.location);
    const distB = calculateDistance(userLocation, b.location);
    return distA - distB;
  });
};

export const generateShareLink = (alert: Alert): string => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/alert/${alert.id}?lat=${alert.location.lat}&lng=${alert.location.lng}`;
};

export const formatDistance = (km: number): string => {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
};

export const formatTimestamp = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export const requestLocationPermission = async (): Promise<boolean> => {
  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state === 'granted';
  } catch {
    return false;
  }
};
