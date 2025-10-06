import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Mic, X, AlertCircle, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAlerts } from '../contexts/AlertContext';
import { useToast } from '../contexts/ToastContext';
import { performTrustCheck, generateOTP, verifyOTP } from '../utils/trustUtils';
import { getCurrentLocation } from '../utils/geoUtils';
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

  const handleConfirm = () => {
    if (!user) return;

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

    showToast('SOS sent — help is on the way!', 'success');
    navigate('/dashboard');
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl text-white mb-2">Send SOS Alert</h1>
              <p className="text-white/60">Provide details to help responders assist you faster</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white/5 rounded-xl transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Emergency Type */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Emergency Type</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { value: 'medical', label: 'Medical', icon: '🏥' },
              { value: 'safety', label: 'Safety', icon: '🚨' },
              { value: 'disaster', label: 'Disaster', icon: '🌪️' },
              { value: 'other', label: 'Other', icon: '⚠️' },
            ].map((type) => (
              <button
                key={type.value}
                onClick={() => setEmergencyType(type.value as Alert['type'])}
                className={`p-4 rounded-xl border-2 transition-all ${
                  emergencyType === type.value
                    ? 'border-primary-coral bg-primary-coral/20'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="text-3xl mb-2">{type.icon}</div>
                <div className="text-white font-medium">{type.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Your Location
          </h3>
          <div className="h-64 rounded-xl overflow-hidden mb-4">
            <Map center={userLocation} zoom={15} />
          </div>
          <p className="text-white/60 text-sm">
            {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
          </p>
        </div>

        {/* Description */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Additional Details (Optional)</h3>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field w-full h-24 resize-none"
            placeholder="Describe your emergency..."
          />
        </div>

        {/* Media Upload */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Add Photo or Audio (Optional)</h3>
          <div className="flex gap-3">
            <label className="btn-secondary flex items-center gap-2 cursor-pointer">
              <Camera className="w-5 h-5" />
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
              className={`btn-secondary flex items-center gap-2 ${isRecording ? 'bg-red-500' : ''}`}
            >
              <Mic className="w-5 h-5" />
              <span>{isRecording ? 'Recording...' : 'Audio'}</span>
            </button>
          </div>
          {photo && (
            <div className="mt-4 relative inline-block">
              <img src={photo} alt="Preview" className="w-32 h-32 object-cover rounded-xl" />
              <button
                onClick={() => setPhoto(null)}
                className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} className="btn-primary w-full">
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
