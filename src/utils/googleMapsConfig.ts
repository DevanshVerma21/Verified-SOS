// Google Maps Configuration
// Add your Google Maps API key here

export const GOOGLE_MAPS_CONFIG = {
  // Get your API key from: https://console.cloud.google.com/google/maps-apis
  apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  
  // Map configuration
  defaultCenter: { lat: 28.6139, lng: 77.2090 }, // New Delhi, India
  defaultZoom: 13,
  
  // Geolocation options
  geolocationOptions: {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0,
  },
  
  // Map style (optional)
  mapStyles: [
    {
      featureType: 'all',
      elementType: 'geometry',
      stylers: [{ color: '#242f3e' }],
    },
    {
      featureType: 'water',
      elementType: 'geometry',
      stylers: [{ color: '#17263c' }],
    },
  ],
};

// Geocoding helper
export const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
  if (!GOOGLE_MAPS_CONFIG.apiKey) {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
  
  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_CONFIG.apiKey}`
    );
    const data = await response.json();
    
    if (data.results && data.results[0]) {
      return data.results[0].formatted_address;
    }
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch (error) {
    console.error('Geocoding error:', error);
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
};

// Get current location with high accuracy
export const getCurrentLocationAccurate = (): Promise<{
  lat: number;
  lng: number;
  accuracy: number;
  address?: string;
}> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };
        
        // Get address if API key is available
        if (GOOGLE_MAPS_CONFIG.apiKey) {
          const address = await reverseGeocode(location.lat, location.lng);
          resolve({ ...location, address });
        } else {
          resolve(location);
        }
      },
      (error) => {
        console.warn('Geolocation error:', error);
        // Fallback to default location
        resolve({
          lat: GOOGLE_MAPS_CONFIG.defaultCenter.lat,
          lng: GOOGLE_MAPS_CONFIG.defaultCenter.lng,
          accuracy: 100,
        });
      },
      GOOGLE_MAPS_CONFIG.geolocationOptions
    );
  });
};
