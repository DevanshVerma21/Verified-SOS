import { User } from '../types';

// Demo Users with different roles
export const DEMO_USERS: User[] = [
  {
    id: 'admin_001',
    name: 'Admin User',
    email: 'admin@verifiedsos.com',
    phone: '+91-9999999999',
    role: 'admin',
    trustScore: 5,
    isPhoneVerified: true,
    isIdVerified: true,
    password: 'admin123', // In production, this would be hashed
  },
  {
    id: 'doctor_001',
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@hospital.com',
    phone: '+91-9876543210',
    role: 'doctor',
    trustScore: 5,
    isPhoneVerified: true,
    isIdVerified: true,
    password: 'doctor123',
  },
  {
    id: 'police_001',
    name: 'Officer Raj Kumar',
    email: 'raj.kumar@police.gov',
    phone: '+91-9876543211',
    role: 'police',
    trustScore: 5,
    isPhoneVerified: true,
    isIdVerified: true,
    password: 'police123',
  },
  {
    id: 'ngo_001',
    name: 'Red Cross Representative',
    email: 'redcross@ngo.org',
    phone: '+91-9876543212',
    role: 'ngo',
    trustScore: 4,
    isPhoneVerified: true,
    isIdVerified: true,
    password: 'ngo123',
  },
  {
    id: 'volunteer_001',
    name: 'Amit Sharma',
    email: 'amit.sharma@gmail.com',
    phone: '+91-9876543213',
    role: 'volunteer',
    trustScore: 4,
    isPhoneVerified: true,
    isIdVerified: false,
    password: 'volunteer123',
  },
  {
    id: 'volunteer_002',
    name: 'Priya Patel',
    email: 'priya.patel@gmail.com',
    phone: '+91-9876543214',
    role: 'volunteer',
    trustScore: 3,
    isPhoneVerified: true,
    isIdVerified: false,
    password: 'volunteer123',
  },
  {
    id: 'requester_001',
    name: 'John Doe',
    email: 'john.doe@email.com',
    phone: '+91-9876543215',
    role: 'volunteer',
    trustScore: 2,
    isPhoneVerified: false,
    isIdVerified: false,
    password: 'user123',
  },
];

// Admin credentials
export const ADMIN_CREDENTIALS = {
  email: 'admin@verifiedsos.com',
  password: 'admin123',
};

// Helper functions
export const findUserByEmail = (email: string): User | undefined => {
  return DEMO_USERS.find(user => user.email.toLowerCase() === email.toLowerCase());
};

export const findUserById = (id: string): User | undefined => {
  return DEMO_USERS.find(user => user.id === id);
};

export const authenticateUser = (email: string, password: string): User | null => {
  const user = findUserByEmail(email);
  if (user && user.password === password) {
    return user;
  }
  return null;
};

export const isAdmin = (user: User | null): boolean => {
  return user?.role === 'admin';
};

// Get demo user by role
export const getDemoUserByRole = (role: string): User | undefined => {
  return DEMO_USERS.find(user => user.role === role);
};

// Get all demo users for testing
export const getAllDemoUsers = (): User[] => {
  return DEMO_USERS;
};
