import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, AlertTriangle, CheckCircle, Activity, Shield, Download, Users } from 'lucide-react';
import { getAnalytics, flagAlert } from '../utils/mockBackend';
import { useAlerts } from '../contexts/AlertContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { isAdmin, DEMO_USERS } from '../utils/demoUsers';
import Map from '../components/Map';

const AdminDashboard = () => {
  const { alerts } = useAlerts();
  const { showToast } = useToast();
  const { user } = useAuth();
  const analytics = getAnalytics();
  const userIsAdmin = user && isAdmin(user);

  const [view, setView] = useState<'overview' | 'alerts' | 'heatmap' | 'users'>('overview');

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
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-3xl text-white mb-2 flex items-center gap-3">
              {userIsAdmin && <Shield className="w-8 h-8 text-primary-coral" />}
              {userIsAdmin ? 'System Admin Dashboard' : 'Admin Dashboard'}
            </h1>
            <p className="text-white/60">
              {userIsAdmin ? 'Complete system oversight and user management' : 'System analytics and alert management'}
            </p>
          </div>
          
          <div className="flex gap-2 items-center">
            {userIsAdmin && (
              <button
                onClick={exportAlertsData}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 hover:bg-primary-coral hover:text-white transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            )}
            <button
              onClick={() => setView('overview')}
              className={`px-4 py-2 rounded-xl transition-all ${
                view === 'overview' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setView('alerts')}
              className={`px-4 py-2 rounded-xl transition-all ${
                view === 'alerts' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
              }`}
            >
              Alerts
            </button>
            <button
              onClick={() => setView('heatmap')}
              className={`px-4 py-2 rounded-xl transition-all ${
                view === 'heatmap' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
              }`}
            >
              Heatmap
            </button>
            {userIsAdmin && (
              <button
                onClick={() => setView('users')}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
                  view === 'users' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                }`}
              >
                <Users className="w-4 h-4" />
                Users
              </button>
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
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
