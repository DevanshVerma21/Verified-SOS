import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Mic, X, AlertCircle, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAlerts } from '../contexts/AlertContext';
import { useToast } from '../contexts/ToastContext';
import { performTrustCheck, generateOTP, verifyOTP } from '../utils/trustUtils';
import { getCurrentLocation } from '../utils/geoUtils';
import { reverseGeocode } from '../utils/googleMapsConfig';
import { getVolunteersNearLocation, getNGOsNearLocation } from '../utils/ngoData';
import { sendAlertToResponders } from '../utils/smsService';
import { Coordinates, Alert } from '../types';
import Map from '../components/Map';

const SOSPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createAlert, alerts } = useAlerts();
  const { showToast } = useToast();

  const [userLocation, setUserLocation] = useState<Coordinates>(
    location.state?.location || { lat: 28.6139, lng: 77.2090 }
  );
  const [emergencyType, setEmergencyType] = useState<Alert['type']>('medical');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    if (!user) {
      showToast('Please login first', 'info');
      navigate('/profile');
      return;
    }

    getCurrentLocation()
      .then(setUserLocation)
      .catch(console.error);
  }, [user, navigate, showToast]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRecording = () => {
    setIsRecording(!isRecording);
    // Simulate recording
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        showToast('Audio recorded', 'success');
      }, 3000);
    }
  };

  const handleSubmit = () => {
    if (!user) return;

    // Create alert object
    const newAlert: Omit<Alert, 'id' | 'timestamp'> = {
      userId: user.id,
      userName: user.name,
      type: emergencyType,
      location: userLocation,
      description,
      photo: photo || undefined,
      status: 'active',
      trustScore: user.trustScore,
    };

    // Perform trust check
    const trustCheck = performTrustCheck(user, newAlert as Alert, alerts);

    if (trustCheck.isDuplicate) {
      showToast('Duplicate alert detected. Please wait.', 'error');
      return;
    }

    if (trustCheck.requiresOTP) {
      // Show OTP modal
      const otp = generateOTP();
      setGeneratedOTP(otp);
      setShowOTPModal(true);
      showToast(`Verification required. OTP: ${otp}`, 'info');
    } else {
      setShowConfirmModal(true);
    }
  };

  const handleOTPVerify = () => {
    if (verifyOTP(otp, generatedOTP)) {
      setShowOTPModal(false);
      setShowConfirmModal(true);
      showToast('Verified successfully', 'success');
    } else {
      showToast('Invalid OTP', 'error');
    }
  };

  const handleConfirm = async () => {
    if (!user) return;

    // Create the alert
    createAlert({
      userId: user.id,
      userName: user.name,
      type: emergencyType,
      location: userLocation,
      description,
      photo: photo || undefined,
      status: 'active',
      trustScore: user.trustScore,
    });

    // Get address for SMS
    let address = `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`;
    try {
      address = await reverseGeocode(userLocation.lat, userLocation.lng);
    } catch (error) {
      console.log('Could not get address, using coordinates');
    }

    // Find nearby responders (volunteers and NGOs within 5km)
    const nearbyVolunteers = getVolunteersNearLocation(userLocation, 5);
    const nearbyNGOs = getNGOsNearLocation(userLocation, 10);

    // Prepare responder list with phone numbers
    const responders = [
      ...nearbyVolunteers.map(v => ({
        phone: v.phone,
        name: v.name,
        role: 'Volunteer',
      })),
      ...nearbyNGOs.map(ngo => ({
        phone: ngo.phone,
        name: ngo.name,
        role: 'NGO',
      })),
    ];

    // Determine urgency based on alert type
    const urgency = emergencyType === 'disaster' 
      ? 'critical' 
      : emergencyType === 'medical' 
      ? 'high' 
      : 'medium';

    // Send SMS to all nearby responders
    if (responders.length > 0) {
      console.log(`📱 Sending SMS to ${responders.length} nearby responders...`);
      await sendAlertToResponders(
        {
          type: emergencyType,
          location: userLocation,
          address,
          urgency,
        },
        responders
      );
      showToast(`SOS sent! ${responders.length} responders notified via SMS`, 'success');
    } else {
      showToast('SOS sent — help is on the way!', 'success');
      console.log('⚠️ No nearby responders found within 5km');
    }

    navigate('/dashboard');
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4 sm:space-y-6"
      >
        {/* Header */}
        <div className="card">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-white mb-1 sm:mb-2">Send SOS Alert</h1>
              <p className="text-white/60 text-xs sm:text-sm">Provide details to help responders assist you faster</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="p-1.5 sm:p-2 hover:bg-white/5 rounded-xl transition-colors flex-shrink-0"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Emergency Type */}
        <div className="card">
          <h3 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Emergency Type</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
            {[
              { value: 'medical', label: 'Medical', icon: '🏥' },
              { value: 'safety', label: 'Safety', icon: '🚨' },
              { value: 'disaster', label: 'Disaster', icon: '🌪️' },
              { value: 'other', label: 'Other', icon: '⚠️' },
            ].map((type) => (
              <button
                key={type.value}
                onClick={() => setEmergencyType(type.value as Alert['type'])}
                className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${
                  emergencyType === type.value
                    ? 'border-primary-coral bg-primary-coral/20'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{type.icon}</div>
                <div className="text-white font-medium text-xs sm:text-sm">{type.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="card">
          <h3 className="font-semibold text-white mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            Your Location
          </h3>
          <div className="h-48 sm:h-64 rounded-xl overflow-hidden mb-3 sm:mb-4">
            <Map center={userLocation} zoom={15} />
          </div>
          <p className="text-white/60 text-xs sm:text-sm break-all">
            {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
          </p>
        </div>

        {/* Description */}
        <div className="card">
          <h3 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Additional Details (Optional)</h3>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field w-full h-20 sm:h-24 resize-none text-sm"
            placeholder="Describe your emergency..."
          />
        </div>

        {/* Media Upload */}
        <div className="card">
          <h3 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Add Photo or Audio (Optional)</h3>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <label className="btn-secondary flex items-center gap-2 cursor-pointer text-sm">
              <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            <button
              onClick={handleRecording}
              className={`btn-secondary flex items-center gap-2 text-sm ${isRecording ? 'bg-red-500' : ''}`}
            >
              <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{isRecording ? 'Recording...' : 'Audio'}</span>
            </button>
          </div>
          {photo && (
            <div className="mt-3 sm:mt-4 relative inline-block">
              <img src={photo} alt="Preview" className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-xl" />
              <button
                onClick={() => setPhoto(null)}
                className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </button>
            </div>
          )}
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} className="btn-primary w-full text-sm sm:text-base py-3 sm:py-4">
          Send SOS Alert
        </button>
      </motion.div>

      {/* OTP Modal */}
      {showOTPModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card max-w-md w-full"
          >
            <h3 className="font-display font-bold text-xl text-white mb-4">Verification Required</h3>
            <p className="text-white/70 mb-4">Enter the OTP sent to verify your alert</p>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="input-field w-full mb-4"
              placeholder="Enter OTP"
              maxLength={6}
            />
            <div className="flex gap-3">
              <button onClick={handleOTPVerify} className="btn-primary flex-1">
                Verify
              </button>
              <button onClick={() => setShowOTPModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card max-w-md w-full"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-primary-coral to-primary-magenta rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-display font-bold text-xl text-white">Confirm SOS Alert</h3>
            </div>
            <p className="text-white/70 mb-6">
              Your emergency alert will be sent to nearby verified responders. Confirm to proceed.
            </p>
            <div className="flex gap-3">
              <button onClick={handleConfirm} className="btn-primary flex-1">
                Confirm & Send
              </button>
              <button onClick={() => setShowConfirmModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default SOSPage;
