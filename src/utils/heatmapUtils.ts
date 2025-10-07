/**
 * Heatmap Utility Functions
 * Dynamically calculate alert density and generate heatmap data
 */

import { Alert, Coordinates } from '../types';

export interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number; // 0-1 scale
  count: number; // number of alerts
  types: string[]; // alert types in this area
  radius: number; // affected radius in meters
}

export interface AlertDensityData {
  gridSize: number; // in degrees
  points: HeatmapPoint[];
  maxIntensity: number;
  totalAlerts: number;
  hotspots: HeatmapPoint[]; // areas with highest density
}

/**
 * Calculate alert density for heatmap
 */
export const calculateAlertDensity = (
  alerts: Alert[],
  gridSize: number = 0.01 // ~1.1 km at equator
): AlertDensityData => {
  // Create grid cells
  const grid = new Map<string, HeatmapPoint>();

  // Process each alert
  alerts.forEach(alert => {
    if (!alert.location) return;

    // Get grid cell key
    const cellLat = Math.floor(alert.location.lat / gridSize) * gridSize;
    const cellLng = Math.floor(alert.location.lng / gridSize) * gridSize;
    const key = `${cellLat.toFixed(6)}_${cellLng.toFixed(6)}`;

    // Get or create cell
    let cell = grid.get(key);
    if (!cell) {
      cell = {
        lat: cellLat + gridSize / 2,
        lng: cellLng + gridSize / 2,
        intensity: 0,
        count: 0,
        types: [],
        radius: 500, // 500 meters default
      };
      grid.set(key, cell);
    }

    // Update cell data
    cell.count++;
    if (!cell.types.includes(alert.type)) {
      cell.types.push(alert.type);
    }

    // Increase intensity based on alert urgency and recency
    const urgencyWeight = getUrgencyWeight(alert.type);
    const timeWeight = getTimeWeight(alert.timestamp.toString());
    cell.intensity += urgencyWeight * timeWeight;
  });

  // Convert to array and normalize intensities
  const points = Array.from(grid.values());
  const maxIntensity = Math.max(...points.map(p => p.intensity), 1);
  
  points.forEach(point => {
    point.intensity = point.intensity / maxIntensity;
    // Adjust radius based on alert count
    point.radius = Math.min(1000, 300 + point.count * 50);
  });

  // Identify hotspots (top 10% intensity)
  const threshold = maxIntensity * 0.7;
  const hotspots = points
    .filter(p => p.intensity * maxIntensity >= threshold)
    .sort((a, b) => b.intensity - a.intensity);

  return {
    gridSize,
    points,
    maxIntensity,
    totalAlerts: alerts.length,
    hotspots,
  };
};

/**
 * Get urgency weight for different alert types
 */
const getUrgencyWeight = (type: string): number => {
  const weights: Record<string, number> = {
    medical: 1.5,
    fire: 1.8,
    disaster: 1.7,
    safety: 1.3,
    accident: 1.4,
    other: 1.0,
  };
  return weights[type] || 1.0;
};

/**
 * Get time weight (recent alerts have higher weight)
 */
const getTimeWeight = (timestamp: string): number => {
  const now = new Date().getTime();
  const alertTime = new Date(timestamp).getTime();
  const hoursDiff = (now - alertTime) / (1000 * 60 * 60);

  if (hoursDiff < 1) return 1.0; // Last hour: full weight
  if (hoursDiff < 6) return 0.8; // Last 6 hours: 80%
  if (hoursDiff < 24) return 0.5; // Last day: 50%
  if (hoursDiff < 72) return 0.3; // Last 3 days: 30%
  return 0.1; // Older: 10%
};

/**
 * Generate heatmap colors based on intensity
 */
export const getHeatmapColor = (intensity: number): string => {
  // Gradient from green (low) -> yellow -> orange -> red (high)
  if (intensity < 0.25) return '#10B981'; // Green
  if (intensity < 0.5) return '#F59E0B'; // Yellow
  if (intensity < 0.75) return '#F97316'; // Orange
  return '#EF4444'; // Red
};

/**
 * Get heatmap radius in pixels based on zoom level
 */
export const getHeatmapRadius = (zoom: number, baseRadius: number = 500): number => {
  // Adjust radius based on zoom level
  const scale = Math.pow(2, zoom - 12); // Base at zoom 12
  return Math.max(20, Math.min(100, baseRadius * scale / 1000));
};

/**
 * Filter alerts for heatmap by time range
 */
export const filterAlertsByTimeRange = (
  alerts: Alert[],
  hours: number = 24
): Alert[] => {
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - hours);
  
  return alerts.filter(alert => 
    new Date(alert.timestamp) >= cutoff
  );
};

/**
 * Get alert statistics by area
 */
export const getAreaStatistics = (point: HeatmapPoint): string => {
  const alertText = point.count === 1 ? 'alert' : 'alerts';
  const typesText = point.types.join(', ');
  const intensityPercent = Math.round(point.intensity * 100);
  
  return `${point.count} ${alertText}\nTypes: ${typesText}\nIntensity: ${intensityPercent}%`;
};

/**
 * Generate real-time heatmap update
 */
export const addAlertToHeatmap = (
  currentDensity: AlertDensityData,
  newAlert: Alert,
  gridSize: number = 0.01
): AlertDensityData => {
  if (!newAlert.location) return currentDensity;

  // Find or create grid cell for new alert
  const cellLat = Math.floor(newAlert.location.lat / gridSize) * gridSize;
  const cellLng = Math.floor(newAlert.location.lng / gridSize) * gridSize;

  const existingPoint = currentDensity.points.find(
    p => Math.abs(p.lat - (cellLat + gridSize / 2)) < 0.0001 &&
         Math.abs(p.lng - (cellLng + gridSize / 2)) < 0.0001
  );

  if (existingPoint) {
    // Update existing point
    existingPoint.count++;
    if (!existingPoint.types.includes(newAlert.type)) {
      existingPoint.types.push(newAlert.type);
    }
    existingPoint.intensity = Math.min(1, existingPoint.intensity + 0.1);
    existingPoint.radius = Math.min(1000, 300 + existingPoint.count * 50);
  } else {
    // Add new point
    const urgencyWeight = getUrgencyWeight(newAlert.type);
    currentDensity.points.push({
      lat: cellLat + gridSize / 2,
      lng: cellLng + gridSize / 2,
      intensity: urgencyWeight * 0.5, // Start at 50% intensity
      count: 1,
      types: [newAlert.type],
      radius: 500,
    });
  }

  // Recalculate max intensity and hotspots
  const maxIntensity = Math.max(...currentDensity.points.map(p => p.intensity));
  const threshold = maxIntensity * 0.7;
  const hotspots = currentDensity.points
    .filter(p => p.intensity >= threshold)
    .sort((a, b) => b.intensity - a.intensity);

  return {
    ...currentDensity,
    maxIntensity,
    totalAlerts: currentDensity.totalAlerts + 1,
    hotspots,
  };
};

/**
 * Convert heatmap data to Leaflet format
 */
export const convertToLeafletHeatmap = (
  density: AlertDensityData
): Array<[number, number, number]> => {
  return density.points.map(point => [
    point.lat,
    point.lng,
    point.intensity,
  ]);
};

/**
 * Get heatmap summary statistics
 */
export const getHeatmapStats = (density: AlertDensityData) => {
  const totalIntensity = density.points.reduce((sum, p) => sum + p.intensity, 0);
  const avgIntensity = totalIntensity / density.points.length;
  
  return {
    totalAreas: density.points.length,
    totalAlerts: density.totalAlerts,
    hotspots: density.hotspots.length,
    avgIntensity: avgIntensity.toFixed(2),
    maxIntensity: density.maxIntensity.toFixed(2),
    highRiskAreas: density.points.filter(p => p.intensity > 0.7).length,
    mediumRiskAreas: density.points.filter(p => p.intensity > 0.4 && p.intensity <= 0.7).length,
    lowRiskAreas: density.points.filter(p => p.intensity <= 0.4).length,
  };
};
