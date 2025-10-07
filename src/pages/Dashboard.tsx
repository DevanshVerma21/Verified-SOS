import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAlerts } from '../contexts/AlertContext';
import { Alert, Coordinates } from '../types';
import { sortAlertsByDistance, formatDistance, formatTimestamp, calculateDistance } from '../utils/geoUtils';
import { acceptAlert, resolveAlert, getNearbyResponders } from '../utils/mockBackend';
import { useToast } from '../contexts/ToastContext';
import Map from '../components/Map';

const Dashboard = () => {
  const { user } = useAuth();
  const { alerts, updateAlert } = useAlerts();
  const { showToast } = useToast();
  
  const [userLocation] = useState<Coordinates>({ lat: 28.6139, lng: 77.2090 });
  const [filterType, setFilterType] = useState<Alert['type'] | 'all'>('all');
  const [view, setView] = useState<'map' | 'list'>('map');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const responders = getNearbyResponders(userLocation, 10);
  
  const userAlerts = user?.role === 'requester' 
    ? alerts.filter(a => a.userId === user?.id)
    : alerts.filter(a => a.status === 'active' || a.assignedTo === user?.id);

  const filteredAlerts = filterType === 'all' 
    ? userAlerts 
    : userAlerts.filter(a => a.type === filterType);

  const sortedAlerts = sortAlertsByDistance(filteredAlerts, userLocation);

  const handleAccept = (alert: Alert) => {
    if (!user) return;
    const success = acceptAlert(alert.id, user.id, user.name);
    if (success) {
      updateAlert(alert.id, { 
        status: 'accepted', 
        assignedTo: user.id,
        assignedResponderName: user.name 
      });
      showToast('Alert accepted! Navigate to location.', 'success');
      setSelectedAlert(null);
    }
  };

  const handleResolve = (alertId: string) => {
    const success = resolveAlert(alertId);
    if (success) {
      updateAlert(alertId, { status: 'resolved' });
      showToast('Alert marked as resolved', 'success');
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white/5 border-b border-white/10 p-3 sm:p-4">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-white">
                {user?.role === 'requester' ? 'My Alerts' : 'Emergency Dashboard'}
              </h1>
              <p className="text-white/60 text-xs sm:text-sm">{sortedAlerts.length} active alerts</p>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {/* Filter */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as Alert['type'] | 'all')}
                className="input-field text-xs sm:text-sm flex-1 sm:flex-initial min-w-[120px]"
              >
                <option value="all">All Types</option>
                <option value="medical">Medical</option>
                <option value="safety">Safety</option>
                <option value="disaster">Disaster</option>
                <option value="other">Other</option>
              </select>

              {/* View Toggle */}
              <div className="flex gap-1.5 sm:gap-2">
                <button
                  onClick={() => setView('map')}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-xl transition-all ${
                    view === 'map' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                  }`}
                >
                  Map
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-xl transition-all ${
                    view === 'list' ? 'bg-primary-coral text-white' : 'bg-white/5 text-white/70'
                  }`}
                >
                  List
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {view === 'map' ? (
          <div className="h-full relative">
            <Map
              center={userLocation}
              alerts={sortedAlerts}
              responders={responders}
              selectedAlert={selectedAlert || undefined}
              onMarkerClick={setSelectedAlert}
              showRoute={true}
            />
            
            {selectedAlert && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-3 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-4 md:left-auto md:right-4 md:w-96 card max-h-[50vh] overflow-y-auto"
              >
                <div className="flex items-start justify-between mb-2 sm:mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white capitalize text-sm sm:text-base">{selectedAlert.type} Emergency</h3>
                    <p className="text-white/60 text-xs sm:text-sm truncate">{selectedAlert.userName}</p>
                  </div>
                  <button onClick={() => setSelectedAlert(null)} className="text-white/60 hover:text-white flex-shrink-0 ml-2">
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
                
                {selectedAlert.description && (
                  <p className="text-white/80 text-xs sm:text-sm mb-2 sm:mb-3 line-clamp-3">{selectedAlert.description}</p>
                )}
                
                <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4 text-xs sm:text-sm text-white/60 flex-wrap">
                  <span className="truncate">{formatTimestamp(selectedAlert.timestamp)}</span>
                  <span className="whitespace-nowrap">{formatDistance(calculateDistance(userLocation, selectedAlert.location))}</span>
                </div>

                {user?.role !== 'requester' && selectedAlert.status === 'active' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAccept(selectedAlert)} className="btn-primary flex-1 text-xs sm:text-sm py-2">
                      Accept
                    </button>
                    <a href={`tel:${selectedAlert.userName}`} className="btn-secondary p-2">
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                )}

                {selectedAlert.status === 'accepted' && selectedAlert.assignedTo === user?.id && (
                  <div className="flex gap-2">
                    <button onClick={() => handleResolve(selectedAlert.id)} className="btn-primary flex-1 text-xs sm:text-sm py-2">
                      Mark Resolved
                    </button>
                    <a href={`tel:${selectedAlert.userName}`} className="btn-secondary p-2">
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        ) : (
          <div className="h-full overflow-auto p-3 sm:p-4">
            <div className="container mx-auto max-w-4xl space-y-4">
              {sortedAlerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card hover:bg-white/10 transition-all cursor-pointer"
                  onClick={() => setSelectedAlert(alert)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-white capitalize">{alert.type} Emergency</h3>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          alert.status === 'active' ? 'bg-red-500/20 text-red-300' :
                          alert.status === 'accepted' ? 'bg-yellow-500/20 text-yellow-300' :
                          'bg-green-500/20 text-green-300'
                        }`}>
                          {alert.status}
                        </span>
                      </div>
                      
                      <p className="text-white/60 text-sm mb-2">{alert.userName}</p>
                      {alert.description && (
                        <p className="text-white/80 text-sm mb-2">{alert.description}</p>
                      )}
                      
                      <div className="flex items-center gap-4 text-sm text-white/60">
                        <span>{formatTimestamp(alert.timestamp)}</span>
                        <span>{formatDistance(calculateDistance(userLocation, alert.location))} away</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {user?.role !== 'requester' && alert.status === 'active' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleAccept(alert); }} 
                          className="btn-primary text-sm px-3 py-2"
                        >
                          Accept
                        </button>
                      )}
                      {alert.status === 'accepted' && alert.assignedTo === user?.id && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleResolve(alert.id); }} 
                          className="btn-primary text-sm px-3 py-2"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}

              {sortedAlerts.length === 0 && (
                <div className="text-center py-12 text-white/60">
                  <p>No alerts found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
