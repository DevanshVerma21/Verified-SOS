import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Shield, Award, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { calculateTrustScore, generateOTP, verifyOTP } from '../utils/trustUtils';

const Profile = () => {
  const { user, updateUserProfile, logout, isAuthenticated, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [verificationType, setVerificationType] = useState<'phone' | 'id' | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || 'volunteer',
  });

  const handleSave = () => {
    if (user) {
      updateUserProfile(formData);
      setIsEditing(false);
      showToast('Profile updated successfully', 'success');
    }
  };

  const handleVerify = (type: 'phone' | 'id') => {
    const otp = generateOTP();
    setGeneratedOTP(otp);
    setVerificationType(type);
    setShowOTPModal(true);
    showToast(`Verification OTP: ${otp}`, 'info');
  };

  const handleOTPVerify = () => {
    if (verifyOTP(otp, generatedOTP) && user) {
      if (verificationType === 'phone') {
        updateUserProfile({ isPhoneVerified: true });
        showToast('Phone verified successfully!', 'success');
      } else if (verificationType === 'id') {
        updateUserProfile({ isIdVerified: true });
        showToast('ID verified successfully!', 'success');
      }
      setShowOTPModal(false);
      setOtp('');
    } else {
      showToast('Invalid OTP', 'error');
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-primary-coral to-primary-magenta rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white mb-2">Welcome to Verified SOS</h2>
            <p className="text-white/60">Create an account or sign in to continue</p>
          </div>

          <button
            onClick={async () => {
              // Simulate quick login for demo
              const email = `demo${Date.now()}@example.com`;
              try {
                await register({
                  name: 'Demo User',
                  email,
                  phone: '+91-9876543210',
                  role: 'volunteer',
                  isPhoneVerified: false,
                  isIdVerified: false,
                });
                showToast('Logged in successfully', 'success');
                navigate('/');
              } catch (error) {
                showToast('Login failed', 'error');
              }
            }}
            className="btn-primary w-full"
          >
            Quick Start (Demo)
          </button>
        </motion.div>
      </div>
    );
  }

  const trustScore = calculateTrustScore(user);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="card">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 bg-gradient-to-r from-primary-coral to-primary-magenta rounded-full flex items-center justify-center text-2xl font-bold text-white">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl text-white mb-1">{user?.name}</h1>
                <p className="text-white/60 capitalize">{user?.role}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Award className="w-4 h-4 text-yellow-400" />
                  <span className="text-white text-sm">Trust Score: {trustScore}/10</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn-secondary"
            >
              {isEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>
        </div>

        {/* Trust Score Details */}
        <div className="card">
          <h3 className="font-bold text-white mb-4">Verification Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-white/60" />
                <span className="text-white">Phone Verification</span>
              </div>
              {user?.isPhoneVerified ? (
                <div className="flex items-center gap-2 text-green-400">
                  <Check className="w-5 h-5" />
                  <span className="text-sm">Verified (+2)</span>
                </div>
              ) : (
                <button
                  onClick={() => handleVerify('phone')}
                  className="btn-secondary text-sm"
                >
                  Verify
                </button>
              )}
            </div>

            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-white/60" />
                <span className="text-white">ID Verification</span>
              </div>
              {user?.isIdVerified ? (
                <div className="flex items-center gap-2 text-green-400">
                  <Check className="w-5 h-5" />
                  <span className="text-sm">Verified (+2)</span>
                </div>
              ) : (
                <button
                  onClick={() => handleVerify('id')}
                  className="btn-secondary text-sm"
                >
                  Verify
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="card">
          <h3 className="font-bold text-white mb-4">Profile Information</h3>
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm mb-2 block">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={!isEditing}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="text-white/60 text-sm mb-2 block">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!isEditing}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="text-white/60 text-sm mb-2 block">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!isEditing}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="text-white/60 text-sm mb-2 block">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                disabled={!isEditing}
                className="input-field w-full"
              >
                <option value="requester">Requester</option>
                <option value="volunteer">Volunteer</option>
                <option value="doctor">Doctor</option>
                <option value="ngo">NGO</option>
                <option value="police">Police</option>
              </select>
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-3 mt-6">
              <button onClick={handleSave} className="btn-primary flex-1">
                Save Changes
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    name: user?.name || '',
                    email: user?.email || '',
                    phone: user?.phone || '',
                    role: user?.role || 'volunteer',
                  });
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={() => {
            logout();
            showToast('Logged out successfully', 'success');
            navigate('/');
          }}
          className="btn-secondary w-full"
        >
          Logout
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
            <h3 className="font-display font-bold text-xl text-white mb-4">
              Verify {verificationType === 'phone' ? 'Phone' : 'ID'}
            </h3>
            <p className="text-white/70 mb-4">Enter the OTP to complete verification</p>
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
              <button
                onClick={() => {
                  setShowOTPModal(false);
                  setOtp('');
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Profile;
