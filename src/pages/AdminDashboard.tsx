import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, AlertTriangle, CheckCircle, Activity, Shield, Download, Users, MapPin, Phone, Mail, Award, Clock, Zap } from 'lucide-react';
import { getAnalytics, flagAlert } from '../utils/mockBackend';
import { useAlerts } from '../contexts/AlertContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { isAdmin, DEMO_USERS } from '../utils/demoUsers';
import { REAL_NGOS, REGISTERED_VOLUNTEERS, getVolunteerStats, getNGOsNearLocation, getVolunteersNearLocation } from '../utils/ngoData';
import { sendAlertToResponders, getSMSStats } from '../utils/smsService';
import { calculateAlertDensity, getHeatmapStats, getHeatmapColor, filterAlertsByTimeRange } from '../utils/heatmapUtils';
import Map from '../components/Map';

const AdminDashboard = () => {
  const { alerts } = useAlerts();
  const { showToast } = useToast();
  const { user } = useAuth();
  const analytics = getAnalytics();
  const userIsAdmin = user && isAdmin(user);

  const [view, setView] = useState<'overview' | 'alerts' | 'heatmap' | 'users' | 'ngos' | 'volunteers' | 'sms'>('overview');
  const [heatmapDensity, setHeatmapDensity] = useState<any>(null);
  const [smsStats, setSmsStats] = useState<any>(null);
  const volunteerStats = getVolunteerStats();

  // Calculate heatmap density when alerts change
  useEffect(() => {
    if (alerts.length > 0) {
      const recentAlerts = filterAlertsByTimeRange(alerts, 72); // Last 3 days
      const density = calculateAlertDensity(recentAlerts);
      setHeatmapDensity(density);
    }
  }, [alerts]);

  // Update SMS stats
  useEffect(() => {
    const stats = getSMSStats();
    setSmsStats(stats);
  }, [alerts]);

  const handleFlagAlert = (alertId: string) => {
    const success = flagAlert(alertId);
    if (success) {
      showToast('Alert flagged for review', 'success');
    }
  };

  const exportAlertsData = () => {
    const dataStr = JSON.stringify(alerts, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alerts-export-${new Date().toISOString()}.json`;
    link.click();
    showToast('Alerts data exported successfully', 'success');
  };

  const typeData = Object.entries(analytics.alertsByType).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const responseTimeData = [
    { category: 'Medical', time: 8.2 },
    { category: 'Safety', time: 6.5 },
    { category: 'Disaster', time: 10.3 },
    { category: 'Other', time: 7.8 },
  ];

  const statusData = [
    { name: 'Verified', value: Math.round(analytics.verificationRate) },
    { name: 'Unverified', value: Math.round(100 - analytics.verificationRate) },
  ];

  const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6'];

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4 sm:space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <div>
            <h1 className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-white mb-2 flex items-center gap-2 sm:gap-3">
              {userIsAdmin && <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-primary-coral" />}
              <span className="truncate">{userIsAdmin ? 'System Admin Dashboard' : 'Admin Dashboard'}</span>
            </h1>
            <p className="text-white/60 text-xs sm:text-sm">
              {userIsAdmin ? 'Complete system oversight and user management' : 'System analytics and alert management'}
            </p>
          </div>
          
          {/* Tabs - Scrollable on mobile */}
          <div className="flex gap-1.5 sm:gap-2 items-center overflow-x-auto pb-2 no-scrollbar">
            {userIsAdmin && (
              <button
                onClick={exportAlertsData}
                className="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl bg-white/5 text-white/70 hover:bg-primary-coral hover:text-white transition-all flex items-center gap-1.5 sm:gap-2 whitespace-nowrap flex-shrink-0"
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            )}
            <button
              onClick={() => setView('overview')}
              className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                view === 'overview' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setView('alerts')}
              className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                view === 'alerts' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
              }`}
            >
              Alerts
            </button>
            <button
              onClick={() => setView('heatmap')}
              className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                view === 'heatmap' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
              }`}
            >
              Heatmap
            </button>
            {userIsAdmin && (
              <>
                <button
                  onClick={() => setView('users')}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                    view === 'users' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                  }`}
                >
                  <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Users</span>
                </button>
                <button
                  onClick={() => setView('ngos')}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                    view === 'ngos' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                  }`}
                >
                  🏥 NGOs
                </button>
                <button
                  onClick={() => setView('volunteers')}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                    view === 'volunteers' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                  }`}
                >
                  👥 Volunteers
                </button>
                <button
                  onClick={() => setView('sms')}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                    view === 'sms' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                  }`}
                >
                  📱 SMS
                </button>
              </>
            )}
          </div>
        </div>

        {view === 'overview' && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm mb-1">Total Alerts</p>
                    <p className="font-display font-bold text-3xl text-white">{analytics.totalAlerts}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Activity className="w-6 h-6 text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm mb-1">Active Alerts</p>
                    <p className="font-display font-bold text-3xl text-white">{analytics.activeAlerts}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm mb-1">Resolved</p>
                    <p className="font-display font-bold text-3xl text-white">{analytics.resolvedAlerts}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm mb-1">Avg Response</p>
                    <p className="font-display font-bold text-3xl text-white">{analytics.averageResponseTime.toFixed(1)}m</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-yellow-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Alert Types */}
              <div className="card">
                <h3 className="font-bold text-white mb-4">Alerts by Type</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={typeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {typeData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Response Time */}
              <div className="card">
                <h3 className="font-bold text-white mb-4">Average Response Time (minutes)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={responseTimeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="category" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                    <Bar dataKey="time" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FF5A63" />
                        <stop offset="100%" stopColor="#FF8A8A" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Verification Rate */}
            <div className="card">
              <h3 className="font-bold text-white mb-4">Verification Status</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#10B981" />
                    <Cell fill="#EF4444" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {view === 'alerts' && (
          <div className="card">
            <h3 className="font-bold text-white mb-4">All Alerts</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-white/5 rounded-xl p-4 flex items-start justify-between hover:bg-white/10 transition-all"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-white capitalize">{alert.type}</span>
                      <span className={`px-2 py-1 rounded-lg text-xs ${
                        alert.status === 'active' ? 'bg-red-500/20 text-red-300' :
                        alert.status === 'accepted' ? 'bg-yellow-500/20 text-yellow-300' :
                        alert.status === 'resolved' ? 'bg-green-500/20 text-green-300' :
                        'bg-gray-500/20 text-gray-300'
                      }`}>
                        {alert.status}
                      </span>
                      {alert.isFlagged && (
                        <span className="px-2 py-1 rounded-lg text-xs bg-orange-500/20 text-orange-300">
                          Flagged
                        </span>
                      )}
                    </div>
                    <p className="text-white/60 text-sm">From: {alert.userName}</p>
                    <p className="text-white/60 text-sm">Trust Score: {alert.trustScore}/10</p>
                  </div>
                  
                  {!alert.isFlagged && (
                    <button
                      onClick={() => handleFlagAlert(alert.id)}
                      className="btn-secondary text-sm"
                    >
                      Flag
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'heatmap' && (
          <div className="card">
            <h3 className="font-bold text-white mb-4">Alert Density Heatmap</h3>
            <div className="h-[600px] rounded-xl overflow-hidden">
              <Map
                center={{ lat: 28.6139, lng: 77.2090 }}
                alerts={alerts.filter(a => a.status === 'active')}
                zoom={11}
              />
            </div>
          </div>
        )}

        {view === 'users' && userIsAdmin && (
          <div className="card">
            <h3 className="font-bold text-white mb-4">All System Users ({DEMO_USERS.length})</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {DEMO_USERS.map((demoUser) => (
                <div
                  key={demoUser.id}
                  className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-white text-lg">{demoUser.name}</h4>
                        <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                          demoUser.role === 'admin' ? 'bg-purple-500/20 text-purple-300' :
                          demoUser.role === 'doctor' ? 'bg-blue-500/20 text-blue-300' :
                          demoUser.role === 'police' ? 'bg-red-500/20 text-red-300' :
                          demoUser.role === 'ngo' ? 'bg-green-500/20 text-green-300' :
                          demoUser.role === 'volunteer' ? 'bg-yellow-500/20 text-yellow-300' :
                          'bg-gray-500/20 text-gray-300'
                        }`}>
                          {demoUser.role.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-white/60 text-sm mb-1">📧 {demoUser.email}</p>
                      {demoUser.phone && (
                        <p className="text-white/60 text-sm mb-1">📱 {demoUser.phone}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-white/60 text-sm">Trust Score:</span>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className="text-lg">
                              {i < demoUser.trustScore ? '⭐' : '☆'}
                            </span>
                          ))}
                          <span className="text-white font-medium ml-1">
                            {demoUser.trustScore}/5
                          </span>
                        </div>
                      </div>
                      {demoUser.location && (
                        <p className="text-white/60 text-sm mt-2">
                          📍 {demoUser.location.lat.toFixed(4)}, {demoUser.location.lng.toFixed(4)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'ngos' && userIsAdmin && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-2xl">🏥 Registered NGOs ({REAL_NGOS.length})</h3>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary-coral" />
                  <span className="text-white/60">Real Locations in Delhi/NCR</span>
                </div>
              </div>
              
              {/* NGO Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Total NGOs</p>
                  <p className="text-white font-bold text-2xl">{REAL_NGOS.length}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Total Volunteers</p>
                  <p className="text-white font-bold text-2xl">
                    {REAL_NGOS.reduce((sum, ngo) => sum + ngo.volunteers, 0).toLocaleString()}
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">24/7 Services</p>
                  <p className="text-white font-bold text-2xl">
                    {REAL_NGOS.filter(ngo => ngo.operatingHours === '24/7').length}
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Avg Rating</p>
                  <p className="text-white font-bold text-2xl">
                    {(REAL_NGOS.reduce((sum, ngo) => sum + ngo.rating, 0) / REAL_NGOS.length).toFixed(1)} ⭐
                  </p>
                </div>
              </div>

              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {REAL_NGOS.map((ngo) => (
                  <div
                    key={ngo.id}
                    className="bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all border border-white/10"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-bold text-white text-lg">{ngo.name}</h4>
                          <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                            ngo.type === 'medical' ? 'bg-blue-500/20 text-blue-300' :
                            ngo.type === 'disaster' ? 'bg-orange-500/20 text-orange-300' :
                            ngo.type === 'emergency' ? 'bg-red-500/20 text-red-300' :
                            ngo.type === 'social' ? 'bg-green-500/20 text-green-300' :
                            'bg-purple-500/20 text-purple-300'
                          }`}>
                            {ngo.type.toUpperCase()}
                          </span>
                          {ngo.verified && (
                            <span className="px-2 py-1 rounded-lg text-xs bg-green-500/20 text-green-300">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                        <p className="text-white/70 mb-2">📍 {ngo.address}</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p className="text-white/60">📞 {ngo.phone}</p>
                          <p className="text-white/60">📧 {ngo.email}</p>
                          <p className="text-white/60">🕐 {ngo.operatingHours}</p>
                          <p className="text-white/60">📏 Coverage: {ngo.coverage} km</p>
                          <p className="text-white/60">👥 {ngo.volunteers.toLocaleString()} volunteers</p>
                          <p className="text-white/60">⭐ {ngo.rating}/5 rating</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {ngo.services.map((service, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 rounded-lg text-xs bg-white/5 text-white/70"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                    {ngo.website && (
                      <a
                        href={ngo.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-coral text-sm mt-2 inline-block hover:underline"
                      >
                        🔗 Visit Website
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'volunteers' && userIsAdmin && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-2xl">👥 Registered Volunteers ({REGISTERED_VOLUNTEERS.length})</h3>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary-coral" />
                  <span className="text-white/60">Verified Responders</span>
                </div>
              </div>
              
              {/* Volunteer Stats */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Total Volunteers</p>
                  <p className="text-white font-bold text-2xl">{volunteerStats.total}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Active Now</p>
                  <p className="text-white font-bold text-2xl text-green-400">{volunteerStats.active}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Total Alerts</p>
                  <p className="text-white font-bold text-2xl">{volunteerStats.totalAlerts}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Avg Response</p>
                  <p className="text-white font-bold text-2xl">{volunteerStats.avgResponseTime}m</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/60 text-sm">Success Rate</p>
                  <p className="text-white font-bold text-2xl">
                    {Math.round((REGISTERED_VOLUNTEERS.reduce((sum, v) => sum + v.resolvedAlerts, 0) / 
                      REGISTERED_VOLUNTEERS.reduce((sum, v) => sum + v.totalAlerts, 0)) * 100)}%
                  </p>
                </div>
              </div>

              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {REGISTERED_VOLUNTEERS.map((volunteer) => (
                  <div
                    key={volunteer.id}
                    className="bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all border border-white/10"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-bold text-white text-lg">{volunteer.name}</h4>
                          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                            volunteer.status === 'active' ? 'bg-green-500/20 text-green-300' :
                            volunteer.status === 'busy' ? 'bg-yellow-500/20 text-yellow-300' :
                            'bg-gray-500/20 text-gray-300'
                          }`}>
                            {volunteer.status.toUpperCase()}
                          </span>
                          <span className={`px-2 py-1 rounded-lg text-xs ${
                            volunteer.availability === 'full-time' ? 'bg-blue-500/20 text-blue-300' :
                            volunteer.availability === 'part-time' ? 'bg-purple-500/20 text-purple-300' :
                            volunteer.availability === 'on-call' ? 'bg-orange-500/20 text-orange-300' :
                            'bg-teal-500/20 text-teal-300'
                          }`}>
                            {volunteer.availability.toUpperCase()}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                          <p className="text-white/60">📧 {volunteer.email}</p>
                          <p className="text-white/60">📱 {volunteer.phone}</p>
                          <p className="text-white/60">📍 {volunteer.address}</p>
                          <p className="text-white/60">⭐ Trust: {volunteer.trustScore}/5</p>
                          <p className="text-white/60">🚨 Alerts: {volunteer.totalAlerts}</p>
                          <p className="text-white/60">✅ Resolved: {volunteer.resolvedAlerts}</p>
                          <p className="text-white/60">⏱️ Response: {volunteer.responseTime}m</p>
                          <p className="text-white/60">🗣️ {volunteer.languages.join(', ')}</p>
                          <p className="text-white/60">🚗 Vehicle: {volunteer.vehicleAccess ? 'Yes' : 'No'}</p>
                          <p className="text-white/60">📅 Joined: {new Date(volunteer.joinedDate).toLocaleDateString()}</p>
                        </div>

                        {/* Skills */}
                        <div className="mb-2">
                          <p className="text-white/60 text-sm mb-1">Skills:</p>
                          <div className="flex flex-wrap gap-1">
                            {volunteer.skills.map((skill, idx) => (
                              <span key={idx} className="px-2 py-1 rounded-lg text-xs bg-primary-coral/20 text-primary-coral">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Certifications */}
                        <div>
                          <p className="text-white/60 text-sm mb-1">Certifications:</p>
                          <div className="flex flex-wrap gap-1">
                            {volunteer.certifications.map((cert, idx) => (
                              <span key={idx} className="px-2 py-1 rounded-lg text-xs bg-white/5 text-white/70">
                                {cert}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'sms' && userIsAdmin && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-2xl">📱 SMS Alert System</h3>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary-coral" />
                  <span className="text-white/60">Real-time Notifications</span>
                </div>
              </div>

              {/* SMS Stats */}
              {smsStats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-white/60 text-sm">Total SMS Sent</p>
                    <p className="text-white font-bold text-2xl">{smsStats.total}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-white/60 text-sm">Today's SMS</p>
                    <p className="text-white font-bold text-2xl text-green-400">{smsStats.today}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-white/60 text-sm">By Type</p>
                    <div className="text-white/70 text-sm mt-1">
                      {Object.entries(smsStats.byType).map(([type, count]) => (
                        <div key={type}>{type}: {count as number}</div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SMS Service Info */}
              <div className="bg-gradient-to-r from-primary-coral/20 to-primary-magenta/20 rounded-xl p-6 mb-6 border border-primary-coral/30">
                <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  SMS Service Configuration
                </h4>
                <div className="space-y-2 text-sm">
                  <p className="text-white/80">
                    <strong>Current Mode:</strong> Simulation Mode (No API keys configured)
                  </p>
                  <p className="text-white/70">
                    To enable real SMS sending, configure one of these services in your <code className="bg-white/10 px-2 py-1 rounded">.env</code> file:
                  </p>
                  <div className="mt-3 space-y-2">
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-white font-medium">Option 1: Textbelt (FREE - 1 SMS/day)</p>
                      <p className="text-white/60 text-xs">No setup required! Works automatically for testing.</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-white font-medium">Option 2: Twilio (FREE Trial - $15 credit)</p>
                      <p className="text-white/60 text-xs">Sign up at twilio.com/try-twilio for ~450 free SMS</p>
                      <code className="text-primary-coral text-xs block mt-1">
                        VITE_TWILIO_ACCOUNT_SID=your_sid<br />
                        VITE_TWILIO_AUTH_TOKEN=your_token<br />
                        VITE_TWILIO_PHONE_NUMBER=+1234567890
                      </code>
                    </div>
                  </div>
                </div>
              </div>

              {/* How SMS Alerts Work */}
              <div className="bg-white/5 rounded-xl p-6">
                <h4 className="font-bold text-white mb-3">🔔 How Automatic SMS Alerts Work</h4>
                <div className="space-y-3 text-white/70">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">1️⃣</span>
                    <div>
                      <p className="font-medium text-white">Alert Registered</p>
                      <p className="text-sm">When a user presses the SOS button, an alert is created with GPS location</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">2️⃣</span>
                    <div>
                      <p className="font-medium text-white">Responders Identified</p>
                      <p className="text-sm">System finds nearby NGOs and volunteers within 5km radius</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">3️⃣</span>
                    <div>
                      <p className="font-medium text-white">SMS Sent Automatically</p>
                      <p className="text-sm">All nearby responders receive SMS with alert type, location, and urgency level</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">4️⃣</span>
                    <div>
                      <p className="font-medium text-white">Real-time Tracking</p>
                      <p className="text-sm">Alerts appear on the admin dashboard heatmap with increased density</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SMS Log */}
              <div className="mt-6">
                <h4 className="font-bold text-white mb-3">📋 Recent SMS Log</h4>
                <div className="bg-white/5 rounded-xl p-4 max-h-[400px] overflow-y-auto">
                  {(() => {
                    const logs = JSON.parse(localStorage.getItem('sms_log') || '[]');
                    if (logs.length === 0) {
                      return (
                        <p className="text-white/60 text-center py-8">
                          No SMS sent yet. Press the SOS button to trigger automatic alerts.
                        </p>
                      );
                    }
                    return logs.slice(-20).reverse().map((log: any, idx: number) => (
                      <div key={idx} className="border-b border-white/10 py-3 last:border-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-white font-medium">📱 {log.to}</span>
                          <span className="text-white/60 text-xs">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-white/70 text-sm mb-1">{log.message}</p>
                        <div className="flex gap-2">
                          <span className="text-xs bg-primary-coral/20 text-primary-coral px-2 py-1 rounded">
                            {log.alertType}
                          </span>
                          <span className="text-xs bg-white/10 text-white/70 px-2 py-1 rounded">
                            {log.urgency}
                          </span>
                          <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">
                            {log.status}
                          </span>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'heatmap' && heatmapDensity && (
          <div className="space-y-6">
            {/* Heatmap Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card">
                <p className="text-white/60 text-sm mb-1">Total Areas</p>
                <p className="text-white font-bold text-2xl">{heatmapDensity.points.length}</p>
                <p className="text-white/50 text-xs mt-1">Active zones</p>
              </div>
              <div className="card">
                <p className="text-white/60 text-sm mb-1">Hotspots</p>
                <p className="text-white font-bold text-2xl text-red-400">{heatmapDensity.hotspots.length}</p>
                <p className="text-white/50 text-xs mt-1">High-risk areas</p>
              </div>
              <div className="card">
                <p className="text-white/60 text-sm mb-1">Total Alerts</p>
                <p className="text-white font-bold text-2xl">{heatmapDensity.totalAlerts}</p>
                <p className="text-white/50 text-xs mt-1">Last 72 hours</p>
              </div>
              <div className="card">
                <p className="text-white/60 text-sm mb-1">Max Intensity</p>
                <p className="text-white font-bold text-2xl">{(heatmapDensity.maxIntensity * 100).toFixed(0)}%</p>
                <p className="text-white/50 text-xs mt-1">Peak density</p>
              </div>
            </div>

            {/* Heatmap with NGO/Volunteer locations */}
            <div className="card">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-coral" />
                Dynamic Alert Density Heatmap with NGO & Volunteer Locations
              </h3>
              <div className="bg-white/5 rounded-xl p-4 mb-4">
                <p className="text-white/80 text-sm mb-2">
                  <strong>Heatmap Intensity:</strong> Automatically increases when medical, fire, or disaster alerts are registered in an area
                </p>
                <div className="flex gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-green-500"></div>
                    <span className="text-white/70">Low Density</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                    <span className="text-white/70">Medium Density</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                    <span className="text-white/70">High Density</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-red-500"></div>
                    <span className="text-white/70">Critical Density</span>
                  </div>
                </div>
              </div>
              <div className="h-[600px] rounded-xl overflow-hidden">
                <Map
                  center={{ lat: 28.6139, lng: 77.2090 }}
                  alerts={alerts.filter(a => a.status === 'active')}
                  zoom={11}
                />
              </div>
            </div>

            {/* Hotspot Details */}
            {heatmapDensity.hotspots.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-white mb-4 text-red-400">🔥 Critical Hotspots (Top 5)</h3>
                <div className="space-y-3">
                  {heatmapDensity.hotspots.slice(0, 5).map((hotspot: any, idx: number) => (
                    <div key={idx} className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-white font-medium">
                            Area #{idx + 1}: {hotspot.lat.toFixed(4)}, {hotspot.lng.toFixed(4)}
                          </p>
                          <p className="text-white/60 text-sm">{hotspot.count} alerts in this zone</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold" style={{ color: getHeatmapColor(hotspot.intensity) }}>
                            {(hotspot.intensity * 100).toFixed(0)}%
                          </p>
                          <p className="text-white/60 text-xs">Intensity</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {hotspot.types.map((type: string, tidx: number) => (
                          <span key={tidx} className="px-2 py-1 rounded-lg text-xs bg-white/10 text-white">
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
