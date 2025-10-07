import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAlerts } from '../contexts/AlertContext';
import { useToast } from '../contexts/ToastContext';
import { getCurrentLocation } from '../utils/geoUtils';
import { Coordinates } from '../types';
import Map from '../components/Map';
import { getResponders } from '../utils/mockBackend';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeAlerts } = useAlerts();
  const { showToast } = useToast();
  
  const [userLocation, setUserLocation] = useState<Coordinates>({ lat: 28.6139, lng: 77.2090 });
  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const progressIntervalRef = useRef<number | null>(null);
  
  const responders = getResponders();

  useEffect(() => {
    // Get user's location on mount
    getCurrentLocation()
      .then(setUserLocation)
      .catch(console.error);
  }, []);

  const handleSOSStart = () => {
    setIsHolding(true);
    setHoldProgress(0);
    
    // Progress animation
    progressIntervalRef.current = setInterval(() => {
      setHoldProgress(prev => {
        if (prev >= 100) {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
    
    // Trigger SOS after 2 seconds
    holdTimerRef.current = setTimeout(() => {
      triggerSOS();
    }, 2000);
  };

  const handleSOSEnd = () => {
    setIsHolding(false);
    setHoldProgress(0);
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
  };

  const triggerSOS = () => {
    setIsHolding(false);
    setHoldProgress(0);
    
    if (!user) {
      showToast('Please login to send SOS', 'info');
      navigate('/profile');
      return;
    }
    
    // Navigate to SOS page
    navigate('/sos', { state: { location: userLocation } });
  };

  return (
    <div className="relative h-screen">
      {/* Map Background */}
      <div className="absolute inset-0 z-0">
        <Map
          center={userLocation}
          alerts={activeAlerts}
          responders={responders}
          zoom={12}
        />
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary-dark/60 via-transparent to-primary-dark/80 z-10 pointer-events-none" />

      {/* Content */}
      <div className="relative z-20 h-full flex flex-col">
        {/* Header Info */}
        <div className="p-3 sm:p-4 md:p-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card max-w-md mx-auto"
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-primary-coral to-primary-magenta rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-white mb-1">
                  Emergency Assistance
                </h2>
                <p className="text-white/70 text-xs sm:text-sm">
                  Hold the SOS button for 2 seconds to send an emergency alert to nearby verified responders.
                </p>
              </div>
            </div>
            
            {activeAlerts.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-white/60 text-sm">
                  <span className="font-semibold text-primary-coral">{activeAlerts.length}</span> active {activeAlerts.length === 1 ? 'alert' : 'alerts'} in your area
                </p>
              </div>
            )}
          </motion.div>
        </div>

        {/* SOS Button - Mobile Bottom, Desktop Bottom-Right */}
        <div className="flex-1 flex items-end justify-center md:justify-end p-4 sm:p-6 md:p-12 pointer-events-none">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="pointer-events-auto"
          >
            <div className="relative">
              {/* Progress Ring */}
              {isHolding && (
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="70"
                    className="sm:hidden"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.2)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="70"
                    className="sm:hidden"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 70}`}
                    strokeDashoffset={`${2 * Math.PI * 70 * (1 - holdProgress / 100)}`}
                    style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="95"
                    className="hidden sm:block"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.2)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="95"
                    className="hidden sm:block"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 95}`}
                    strokeDashoffset={`${2 * Math.PI * 95 * (1 - holdProgress / 100)}`}
                    style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FF5A63" />
                      <stop offset="100%" stopColor="#FF8A8A" />
                    </linearGradient>
                  </defs>
                </svg>
              )}
              
              {/* SOS Button */}
              <button
                onMouseDown={handleSOSStart}
                onMouseUp={handleSOSEnd}
                onMouseLeave={handleSOSEnd}
                onTouchStart={handleSOSStart}
                onTouchEnd={handleSOSEnd}
                className={`relative w-36 h-36 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br from-primary-coral to-primary-magenta shadow-2xl flex flex-col items-center justify-center transition-all duration-300 ${
                  isHolding ? 'scale-95' : 'scale-100 pulse-glow animate-pulse-sos'
                }`}
                aria-label="Hold to send SOS"
              >
                <span className="font-display font-bold text-3xl sm:text-4xl text-white mb-1 sm:mb-2">SOS</span>
                <span className="text-white/90 text-xs sm:text-sm font-medium">Hold 2s</span>
                <span className="text-white/70 text-[10px] sm:text-xs mt-1">to Send</span>
              </button>
            </div>
            
            {/* Location Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-3 sm:mt-4 text-center"
            >
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl">
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-primary-coral flex-shrink-0" />
                <span className="text-white text-[10px] sm:text-sm font-medium truncate max-w-[200px] sm:max-w-none">
                  Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Home;
