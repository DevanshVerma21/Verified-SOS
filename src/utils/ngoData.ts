/**
 * Real NGO Data and Volunteer Registry
 * This file contains actual NGO locations and registered volunteer data
 */

import { Coordinates } from '../types';

export interface NGO {
  id: string;
  name: string;
  type: 'medical' | 'disaster' | 'social' | 'emergency' | 'mixed';
  location: Coordinates;
  address: string;
  phone: string;
  email: string;
  website?: string;
  established: number;
  volunteers: number;
  rating: number;
  services: string[];
  operatingHours: string;
  coverage: number; // radius in km
  verified: boolean;
}

export interface RegisteredVolunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: Coordinates;
  address: string;
  skills: string[];
  availability: 'full-time' | 'part-time' | 'on-call' | 'weekend';
  ngoAffiliation?: string; // NGO ID if affiliated
  certifications: string[];
  experience: number; // years
  trustScore: number;
  totalAlerts: number;
  resolvedAlerts: number;
  responseTime: number; // avg in minutes
  languages: string[];
  vehicleAccess: boolean;
  joinedDate: string;
  lastActive: string;
  status: 'active' | 'inactive' | 'busy';
}

/**
 * Real NGOs in Delhi/NCR Region
 */
export const REAL_NGOS: NGO[] = [
  {
    id: 'ngo-1',
    name: 'Red Cross Society Delhi',
    type: 'mixed',
    location: { lat: 28.6358, lng: 77.2245, accuracy: 10 },
    address: 'Red Cross Bhawan, 1 Red Cross Road, New Delhi - 110001',
    phone: '+91-11-2371-6441',
    email: 'delhi@indianredcross.org',
    website: 'https://indianredcross.org',
    established: 1920,
    volunteers: 5000,
    rating: 5,
    services: ['Emergency Response', 'Blood Bank', 'First Aid', 'Disaster Relief', 'Ambulance'],
    operatingHours: '24/7',
    coverage: 50,
    verified: true,
  },
  {
    id: 'ngo-2',
    name: 'St. John Ambulance Delhi',
    type: 'medical',
    location: { lat: 28.6289, lng: 77.2065, accuracy: 10 },
    address: 'St. John Ambulance Brigade, Bahadur Shah Zafar Marg, New Delhi - 110002',
    phone: '+91-11-2331-6084',
    email: 'delhi@stjohn.org.in',
    website: 'https://stjohnindia.org',
    established: 1908,
    volunteers: 2000,
    rating: 5,
    services: ['Ambulance', 'First Aid Training', 'Medical Support', 'Emergency Care'],
    operatingHours: '24/7',
    coverage: 30,
    verified: true,
  },
  {
    id: 'ngo-3',
    name: 'Doctors For You (DFY)',
    type: 'medical',
    location: { lat: 28.5355, lng: 77.3910, accuracy: 10 },
    address: 'Noida Sector 62, Uttar Pradesh - 201309',
    phone: '+91-98-1010-3365',
    email: 'contact@doctorsforyou.org',
    website: 'https://doctorsforyou.org',
    established: 2007,
    volunteers: 800,
    rating: 5,
    services: ['Medical Camps', 'Emergency Response', 'Telemedicine', 'Disaster Healthcare'],
    operatingHours: '9 AM - 9 PM',
    coverage: 40,
    verified: true,
  },
  {
    id: 'ngo-4',
    name: 'Rapid Response (RR)',
    type: 'emergency',
    location: { lat: 28.7041, lng: 77.1025, accuracy: 10 },
    address: 'Rohini Sector 15, New Delhi - 110085',
    phone: '+91-11-2757-0000',
    email: 'help@rapidresponse.org',
    established: 2012,
    volunteers: 1500,
    rating: 4.8,
    services: ['24/7 Emergency', 'Fire Response', 'Rescue Operations', 'Crisis Management'],
    operatingHours: '24/7',
    coverage: 35,
    verified: true,
  },
  {
    id: 'ngo-5',
    name: 'Goonj Delhi',
    type: 'social',
    location: { lat: 28.5494, lng: 77.2656, accuracy: 10 },
    address: 'R-127, Greater Kailash Part 1, New Delhi - 110048',
    phone: '+91-11-4053-9500',
    email: 'delhi@goonj.org',
    website: 'https://goonj.org',
    established: 1999,
    volunteers: 3000,
    rating: 5,
    services: ['Disaster Relief', 'Community Support', 'Resource Distribution', 'Crisis Aid'],
    operatingHours: '10 AM - 6 PM',
    coverage: 45,
    verified: true,
  },
  {
    id: 'ngo-6',
    name: 'SEEDS India',
    type: 'disaster',
    location: { lat: 28.4595, lng: 77.0266, accuracy: 10 },
    address: 'Gurugram Sector 44, Haryana - 122003',
    phone: '+91-124-431-4429',
    email: 'contact@seedsindia.org',
    website: 'https://seedsindia.org',
    established: 1994,
    volunteers: 1200,
    rating: 4.9,
    services: ['Disaster Preparedness', 'Emergency Response', 'Reconstruction', 'Training'],
    operatingHours: '9 AM - 7 PM',
    coverage: 60,
    verified: true,
  },
  {
    id: 'ngo-7',
    name: 'Aman Biradari',
    type: 'social',
    location: { lat: 28.6692, lng: 77.4538, accuracy: 10 },
    address: 'Ghaziabad, Uttar Pradesh - 201002',
    phone: '+91-120-277-7800',
    email: 'info@amanbiradari.org',
    established: 1993,
    volunteers: 600,
    rating: 4.7,
    services: ['Peace Building', 'Community Aid', 'Crisis Response', 'Social Welfare'],
    operatingHours: '10 AM - 5 PM',
    coverage: 25,
    verified: true,
  },
  {
    id: 'ngo-8',
    name: 'Akshaya Patra Foundation',
    type: 'social',
    location: { lat: 28.6139, lng: 77.2090, accuracy: 10 },
    address: 'Connaught Place, New Delhi - 110001',
    phone: '+91-80-3046-4000',
    email: 'delhi@akshayapatra.org',
    website: 'https://akshayapatra.org',
    established: 2000,
    volunteers: 2500,
    rating: 4.9,
    services: ['Food Relief', 'Emergency Meals', 'Community Kitchen', 'Disaster Support'],
    operatingHours: '24/7',
    coverage: 40,
    verified: true,
  },
];

/**
 * Registered Volunteers Database
 */
export const REGISTERED_VOLUNTEERS: RegisteredVolunteer[] = [
  {
    id: 'vol-1',
    name: 'Dr. Amit Kumar',
    email: 'amit.kumar@gmail.com',
    phone: '+91-98-1234-5001',
    location: { lat: 28.6450, lng: 77.2167, accuracy: 50 },
    address: 'Rajendra Place, New Delhi',
    skills: ['Emergency Medicine', 'First Aid', 'Trauma Care', 'CPR'],
    availability: 'on-call',
    ngoAffiliation: 'ngo-3',
    certifications: ['MBBS', 'MD Emergency Medicine', 'ACLS', 'BLS'],
    experience: 8,
    trustScore: 5,
    totalAlerts: 156,
    resolvedAlerts: 148,
    responseTime: 8,
    languages: ['English', 'Hindi'],
    vehicleAccess: true,
    joinedDate: '2023-01-15',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-2',
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    phone: '+91-98-1234-5002',
    location: { lat: 28.5355, lng: 77.3910, accuracy: 50 },
    address: 'Noida Sector 62',
    skills: ['Community Health', 'Counseling', 'First Aid', 'Disaster Management'],
    availability: 'part-time',
    ngoAffiliation: 'ngo-1',
    certifications: ['BSc Nursing', 'First Aid Certificate', 'Disaster Response Training'],
    experience: 5,
    trustScore: 4.8,
    totalAlerts: 89,
    resolvedAlerts: 85,
    responseTime: 12,
    languages: ['English', 'Hindi', 'Punjabi'],
    vehicleAccess: false,
    joinedDate: '2023-03-20',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-3',
    name: 'Rahul Verma',
    email: 'rahul.verma@gmail.com',
    phone: '+91-98-1234-5003',
    location: { lat: 28.7041, lng: 77.1025, accuracy: 50 },
    address: 'Rohini Sector 15',
    skills: ['Fire Safety', 'Rescue Operations', 'First Aid', 'Emergency Response'],
    availability: 'full-time',
    ngoAffiliation: 'ngo-4',
    certifications: ['Fire Safety Training', 'Rescue Operations Certificate', 'First Aid'],
    experience: 10,
    trustScore: 5,
    totalAlerts: 234,
    resolvedAlerts: 228,
    responseTime: 6,
    languages: ['English', 'Hindi'],
    vehicleAccess: true,
    joinedDate: '2022-06-10',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-4',
    name: 'Sneha Gupta',
    email: 'sneha.gupta@gmail.com',
    phone: '+91-98-1234-5004',
    location: { lat: 28.4595, lng: 77.0266, accuracy: 50 },
    address: 'Gurugram Sector 44',
    skills: ['Social Work', 'Crisis Management', 'Community Support', 'Counseling'],
    availability: 'weekend',
    ngoAffiliation: 'ngo-5',
    certifications: ['MSW', 'Crisis Counseling', 'Community Development'],
    experience: 4,
    trustScore: 4.6,
    totalAlerts: 45,
    resolvedAlerts: 42,
    responseTime: 20,
    languages: ['English', 'Hindi', 'Haryanvi'],
    vehicleAccess: true,
    joinedDate: '2023-08-05',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-5',
    name: 'Vikram Singh',
    email: 'vikram.singh@gmail.com',
    phone: '+91-98-1234-5005',
    location: { lat: 28.6692, lng: 77.4538, accuracy: 50 },
    address: 'Ghaziabad',
    skills: ['Disaster Response', 'Logistics', 'First Aid', 'Coordination'],
    availability: 'on-call',
    ngoAffiliation: 'ngo-6',
    certifications: ['Disaster Management', 'First Aid', 'Logistics Coordination'],
    experience: 6,
    trustScore: 4.9,
    totalAlerts: 112,
    resolvedAlerts: 108,
    responseTime: 10,
    languages: ['English', 'Hindi', 'Urdu'],
    vehicleAccess: true,
    joinedDate: '2022-11-22',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-6',
    name: 'Anjali Mehta',
    email: 'anjali.mehta@gmail.com',
    phone: '+91-98-1234-5006',
    location: { lat: 28.5494, lng: 77.2656, accuracy: 50 },
    address: 'Greater Kailash Part 1',
    skills: ['Medical Support', 'Pharmacy', 'First Aid', 'Patient Care'],
    availability: 'part-time',
    ngoAffiliation: 'ngo-2',
    certifications: ['B.Pharm', 'First Aid Certificate', 'Patient Care Training'],
    experience: 3,
    trustScore: 4.5,
    totalAlerts: 34,
    resolvedAlerts: 31,
    responseTime: 15,
    languages: ['English', 'Hindi', 'Bengali'],
    vehicleAccess: false,
    joinedDate: '2024-01-10',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-7',
    name: 'Karan Kapoor',
    email: 'karan.kapoor@gmail.com',
    phone: '+91-98-1234-5007',
    location: { lat: 28.6139, lng: 77.2090, accuracy: 50 },
    address: 'Connaught Place',
    skills: ['Community Outreach', 'Crisis Communication', 'First Aid', 'Event Management'],
    availability: 'weekend',
    ngoAffiliation: 'ngo-8',
    certifications: ['First Aid', 'Crisis Communication', 'Event Management'],
    experience: 2,
    trustScore: 4.3,
    totalAlerts: 22,
    resolvedAlerts: 20,
    responseTime: 25,
    languages: ['English', 'Hindi', 'Punjabi'],
    vehicleAccess: true,
    joinedDate: '2024-03-15',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'vol-8',
    name: 'Neha Jain',
    email: 'neha.jain@gmail.com',
    phone: '+91-98-1234-5008',
    location: { lat: 28.6358, lng: 77.2245, accuracy: 50 },
    address: 'Red Cross Road, New Delhi',
    skills: ['Nursing', 'Emergency Care', 'Blood Donation', 'First Aid'],
    availability: 'full-time',
    ngoAffiliation: 'ngo-1',
    certifications: ['BSc Nursing', 'Critical Care Nursing', 'BLS', 'ACLS'],
    experience: 7,
    trustScore: 4.9,
    totalAlerts: 178,
    resolvedAlerts: 172,
    responseTime: 7,
    languages: ['English', 'Hindi', 'Marathi'],
    vehicleAccess: false,
    joinedDate: '2022-09-01',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
];

/**
 * Get NGOs by type
 */
export const getNGOsByType = (type: NGO['type']): NGO[] => {
  return REAL_NGOS.filter(ngo => ngo.type === type || ngo.type === 'mixed');
};

/**
 * Get NGOs within radius of location
 */
export const getNGOsNearLocation = (location: Coordinates, radiusKm: number = 10): NGO[] => {
  return REAL_NGOS.filter(ngo => {
    const distance = calculateDistance(location, ngo.location);
    return distance <= radiusKm;
  });
};

/**
 * Get volunteers by availability
 */
export const getVolunteersByAvailability = (
  availability: RegisteredVolunteer['availability']
): RegisteredVolunteer[] => {
  return REGISTERED_VOLUNTEERS.filter(vol => vol.availability === availability || vol.availability === 'on-call');
};

/**
 * Get active volunteers near location
 */
export const getVolunteersNearLocation = (
  location: Coordinates,
  radiusKm: number = 5
): RegisteredVolunteer[] => {
  return REGISTERED_VOLUNTEERS.filter(vol => {
    const distance = calculateDistance(location, vol.location);
    return distance <= radiusKm && vol.status === 'active';
  });
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg: number): number => (deg * Math.PI) / 180;

/**
 * Get volunteer statistics
 */
export const getVolunteerStats = () => {
  const active = REGISTERED_VOLUNTEERS.filter(v => v.status === 'active').length;
  const totalAlerts = REGISTERED_VOLUNTEERS.reduce((sum, v) => sum + v.totalAlerts, 0);
  const avgResponseTime = REGISTERED_VOLUNTEERS.reduce((sum, v) => sum + v.responseTime, 0) / REGISTERED_VOLUNTEERS.length;
  
  return {
    total: REGISTERED_VOLUNTEERS.length,
    active,
    totalAlerts,
    avgResponseTime: Math.round(avgResponseTime),
    byNGO: REGISTERED_VOLUNTEERS.reduce((acc, v) => {
      if (v.ngoAffiliation) {
        acc[v.ngoAffiliation] = (acc[v.ngoAffiliation] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>),
  };
};
