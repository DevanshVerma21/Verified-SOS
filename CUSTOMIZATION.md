# 🎨 Customization Guide - Verified SOS

Quick guide to customize and extend the application.

## 🎨 Theme & Colors

### Change Primary Colors
**File:** `tailwind.config.js`

```js
colors: {
  primary: {
    dark: '#0F1724',      // Background color
    coral: '#FF5A63',     // Primary accent
    magenta: '#FF8A8A',   // Secondary accent
  },
}
```

### Change Fonts
**File:** `index.html` (Google Fonts link)
**File:** `tailwind.config.js` (Font family)

```js
fontFamily: {
  sans: ['Inter', 'sans-serif'],
  display: ['Poppins', 'sans-serif'],
}
```

### Add New Color Themes
**File:** `src/index.css`

```css
.theme-blue {
  --primary-color: #3B82F6;
  --secondary-color: #60A5FA;
}
```

## 🗺️ Map Configuration

### Change Default Map Center
**File:** `src/pages/Home.tsx`, `src/pages/Dashboard.tsx`

```tsx
const [userLocation] = useState<Coordinates>({ 
  lat: 28.6139,  // Change to your latitude
  lng: 77.2090   // Change to your longitude
});
```

### Change Map Tile Provider
**File:** `src/components/Map.tsx`

```tsx
<TileLayer
  attribution='&copy; OpenStreetMap'
  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  // Alternative: Dark theme
  // url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
  // Alternative: Satellite
  // url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
/>
```

### Add Custom Map Markers
**File:** `src/components/Map.tsx`

```tsx
const customIcon = new Icon({
  iconUrl: '/path/to/your-icon.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});
```

## 🔐 Authentication

### Add Real Backend API
**File:** `src/contexts/AuthContext.tsx`

```tsx
const login = async (email: string, password: string) => {
  // Replace mock with real API call
  const response = await fetch('https://your-api.com/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  setUser(data.user);
};
```

### Connect to Firebase
**Install:** `npm install firebase`

```tsx
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-app.firebaseapp.com",
  // ... other config
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
```

## 📊 Data & Backend

### Replace Mock Backend
**File:** `src/utils/mockBackend.ts`

Replace functions with real API calls:

```tsx
export const createAlert = async (alert: Omit<Alert, 'id' | 'timestamp'>) => {
  const response = await fetch('https://your-api.com/alerts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(alert),
  });
  return response.json();
};
```

### Add WebSocket for Real-Time
**Install:** `npm install socket.io-client`

```tsx
import io from 'socket.io-client';

const socket = io('https://your-server.com');

socket.on('newAlert', (alert) => {
  // Update state
  setAlerts(prev => [alert, ...prev]);
});
```

### Connect to Supabase
**Install:** `npm install @supabase/supabase-js`

```tsx
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://your-project.supabase.co',
  'your-anon-key'
);

// Subscribe to real-time changes
supabase
  .channel('alerts')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts' }, 
    (payload) => {
      // Handle new alert
    }
  )
  .subscribe();
```

## 🚨 Alert Types

### Add New Emergency Types
**File:** `src/types/index.ts`

```tsx
export type AlertType = 'medical' | 'safety' | 'disaster' | 'other' | 'fire' | 'flood';
```

**File:** `src/pages/SOSPage.tsx`

```tsx
{ value: 'fire', label: 'Fire', icon: '🔥' },
{ value: 'flood', label: 'Flood', icon: '🌊' },
```

## 👤 User Roles

### Add New Roles
**File:** `src/types/index.ts`

```tsx
role: 'requester' | 'volunteer' | 'doctor' | 'ngo' | 'police' | 'admin' | 'firefighter' | 'paramedic';
```

**File:** `src/pages/Profile.tsx`

```tsx
<option value="firefighter">Firefighter</option>
<option value="paramedic">Paramedic</option>
```

## 📱 Notifications

### Add Push Notifications
**Install:** `npm install firebase`

```tsx
import { getMessaging, getToken } from 'firebase/messaging';

const messaging = getMessaging();
const token = await getToken(messaging, {
  vapidKey: 'YOUR_VAPID_KEY'
});
```

### Add Email Notifications
**Use service like SendGrid, Mailgun, or AWS SES**

```tsx
const sendEmail = async (to: string, subject: string, body: string) => {
  await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: 'noreply@verifiedsos.com' },
      subject,
      content: [{ type: 'text/plain', value: body }],
    }),
  });
};
```

## 📊 Analytics

### Add Google Analytics
**Install:** `npm install react-ga4`

```tsx
import ReactGA from 'react-ga4';

ReactGA.initialize('G-XXXXXXXXXX');

// Track page views
ReactGA.send({ hitType: 'pageview', page: window.location.pathname });
```

### Add Custom Analytics Events

```tsx
import ReactGA from 'react-ga4';

// Track SOS button click
ReactGA.event({
  category: 'Emergency',
  action: 'SOS_Sent',
  label: alert.type,
});
```

## 🔒 Security Enhancements

### Add Rate Limiting
**File:** Create `src/utils/rateLimit.ts`

```tsx
const rateLimitMap = new Map<string, number[]>();

export const checkRateLimit = (userId: string, maxRequests = 5, windowMs = 60000) => {
  const now = Date.now();
  const userRequests = rateLimitMap.get(userId) || [];
  
  const recentRequests = userRequests.filter(time => now - time < windowMs);
  
  if (recentRequests.length >= maxRequests) {
    return false; // Rate limit exceeded
  }
  
  rateLimitMap.set(userId, [...recentRequests, now]);
  return true;
};
```

### Add JWT Validation
**Install:** `npm install jsonwebtoken`

```tsx
import jwt from 'jsonwebtoken';

const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, 'your-secret-key');
  } catch (error) {
    return null;
  }
};
```

## 🎨 UI Customization

### Change Button Styles
**File:** `src/index.css`

```css
.btn-primary {
  @apply bg-gradient-to-r from-blue-500 to-purple-600;
  /* Your custom styles */
}
```

### Add New Modal Components
**File:** Create `src/components/Modal.tsx`

```tsx
export const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50">
      <div className="flex items-center justify-center min-h-screen p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="card max-w-lg w-full"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
};
```

## 🌍 Internationalization

### Add Multi-language Support
**Install:** `npm install react-i18next i18next`

```tsx
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          "sos": "SOS",
          "help": "Help is on the way",
        }
      },
      es: {
        translation: {
          "sos": "Socorro",
          "help": "La ayuda está en camino",
        }
      }
    },
    lng: "en",
    fallbackLng: "en",
  });
```

## 📲 Progressive Web App (PWA)

### Add Service Worker
**Install:** `npm install vite-plugin-pwa -D`

**File:** `vite.config.ts`

```tsx
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Verified SOS',
        short_name: 'SOS',
        description: 'Emergency coordination platform',
        theme_color: '#FF5A63',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});
```

## 🧪 Testing

### Add Unit Tests
**Install:** `npm install -D vitest @testing-library/react @testing-library/jest-dom`

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Home from './pages/Home';

describe('Home Page', () => {
  it('renders SOS button', () => {
    render(<Home />);
    expect(screen.getByText(/SOS/i)).toBeInTheDocument();
  });
});
```

## 🚀 Deployment

### Deploy to Vercel
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

### Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

## 📝 Environment Variables

**File:** Create `.env`

```env
VITE_API_URL=https://your-api.com
VITE_FIREBASE_API_KEY=your-key
VITE_MAPBOX_TOKEN=your-token
```

**Usage in code:**
```tsx
const apiUrl = import.meta.env.VITE_API_URL;
```

## 🔧 Performance Optimization

### Code Splitting
```tsx
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));

<Suspense fallback={<div>Loading...</div>}>
  <Dashboard />
</Suspense>
```

### Image Optimization
**Install:** `npm install vite-plugin-imagemin -D`

### Bundle Analysis
```bash
npm run build
npx vite-bundle-visualizer
```

---

## 🎯 Quick Tips

1. **Always test responsive design** - Use Chrome DevTools
2. **Keep components small** - Split into reusable pieces
3. **Use TypeScript strictly** - Catch errors early
4. **Comment complex logic** - Help future developers
5. **Follow accessibility guidelines** - WCAG 2.1 AA
6. **Test on real devices** - Not just browser
7. **Monitor performance** - Use Lighthouse
8. **Keep dependencies updated** - `npm outdated`

---

Need more help? Check the code comments or create an issue!
