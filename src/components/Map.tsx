import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import { Alert, Responder, Coordinates } from '../types';
import { formatTimestamp } from '../utils/geoUtils';
import { AlertCircle, User, Shield, Users } from 'lucide-react';
import { useEffect } from 'react';

interface MapProps {
  center: Coordinates;
  alerts?: Alert[];
  responders?: Responder[];
  selectedAlert?: Alert;
  onMarkerClick?: (alert: Alert) => void;
  showRoute?: boolean;
  zoom?: number;
  className?: string;
}

// Custom marker icons
const createCustomIcon = (color: string) => {
  const svgString = `
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="16" r="6" fill="white"/>
    </svg>
  `;
  
  return new Icon({
    iconUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const alertIcon = createCustomIcon('#FF5A63');
const responderIcon = createCustomIcon('#10B981');

// Component to recenter map when center changes
const RecenterMap = ({ center }: { center: Coordinates }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom());
  }, [center, map]);
  
  return null;
};

const Map = ({
  center,
  alerts = [],
  responders = [],
  selectedAlert,
  onMarkerClick,
  showRoute = false,
  zoom = 13,
  className = '',
}: MapProps) => {
  const getAlertTypeIcon = (type: Alert['type']) => {
    switch (type) {
      case 'medical': return <AlertCircle className="w-4 h-4" />;
      case 'safety': return <Shield className="w-4 h-4" />;
      case 'disaster': return <AlertCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getResponderTypeIcon = (type: Responder['type']) => {
    switch (type) {
      case 'doctor': return <Shield className="w-4 h-4" />;
      case 'police': return <Shield className="w-4 h-4" />;
      case 'ngo': return <Users className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      className={`w-full h-full ${className}`}
      style={{ minHeight: '400px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      <RecenterMap center={center} />

      {/* Alert Markers */}
      {alerts.map((alert) => (
        <Marker
          key={alert.id}
          position={[alert.location.lat, alert.location.lng]}
          icon={alertIcon}
          eventHandlers={{
            click: () => onMarkerClick?.(alert),
          }}
        >
          <Popup>
            <div className="p-2 min-w-[200px]">
              <div className="flex items-center gap-2 mb-2">
                {getAlertTypeIcon(alert.type)}
                <span className="font-bold capitalize">{alert.type} Emergency</span>
              </div>
              <p className="text-sm text-gray-600 mb-1">
                <strong>From:</strong> {alert.userName}
              </p>
              <p className="text-sm text-gray-600 mb-1">
                <strong>Time:</strong> {formatTimestamp(alert.timestamp)}
              </p>
              {alert.description && (
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Details:</strong> {alert.description}
                </p>
              )}
              <div className={`mt-2 px-2 py-1 rounded text-xs font-medium ${
                alert.status === 'active' ? 'bg-red-100 text-red-700' :
                alert.status === 'accepted' ? 'bg-yellow-100 text-yellow-700' :
                'bg-green-100 text-green-700'
              }`}>
                {alert.status.toUpperCase()}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Responder Markers */}
      {responders.map((responder) => (
        <Marker
          key={responder.id}
          position={[responder.location.lat, responder.location.lng]}
          icon={responderIcon}
        >
          <Popup>
            <div className="p-2">
              <div className="flex items-center gap-2 mb-2">
                {getResponderTypeIcon(responder.type)}
                <span className="font-bold">{responder.name}</span>
              </div>
              <p className="text-sm text-gray-600 capitalize">
                <strong>Type:</strong> {responder.type}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Rating:</strong> ⭐ {responder.rating}/5
              </p>
              <p className="text-sm text-gray-600">
                <strong>Alerts Handled:</strong> {responder.acceptedAlerts}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Route Line */}
      {showRoute && selectedAlert && selectedAlert.assignedTo && (
        <>
          {responders
            .filter(r => r.id === selectedAlert.assignedTo)
            .map(responder => (
              <Polyline
                key={`route-${responder.id}`}
                positions={[
                  [selectedAlert.location.lat, selectedAlert.location.lng],
                  [responder.location.lat, responder.location.lng],
                ] as LatLngExpression[]}
                color="#FF5A63"
                weight={3}
                opacity={0.7}
                dashArray="10, 10"
              />
            ))}
        </>
      )}
    </MapContainer>
  );
};

export default Map;
