# Verified SOS

**Help, verified & faster — when every second counts.**

A digital emergency coordination platform for real-time SOS alerts with GPS tracking, verified responders, and role-based dashboards.

![Verified SOS](https://img.shields.io/badge/Version-1.0.0-coral)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🚨 Features

### Core Functionality
- **One-Tap SOS Button** - Hold for 2 seconds to send emergency alerts
- **Real-Time GPS Detection** - Automatic location capture with fallback
- **Live Map Integration** - Leaflet maps showing active alerts and responders
- **Role-Based Dashboards** - Different views for requesters, responders, and admins
- **Trust & Verification System** - OTP verification, trust scoring, spam detection
- **AI Anomaly Detection** - Simulated pattern recognition for fake alerts

### Emergency Types
- 🏥 Medical
- 🚨 Women's Safety
- 🌪️ Natural Disasters
- ⚠️ Other Emergencies

### User Roles
- **Requester** - Send SOS alerts, track assigned responders
- **Volunteer** - Accept and respond to nearby alerts
- **Doctor** - Medical emergency response
- **NGO** - Community support and assistance
- **Police** - Law enforcement response
- **Admin** - System analytics and alert management

### Security & Privacy
- ✅ Phone & ID verification
- ✅ Trust score calculation
- ✅ Duplicate alert detection
- ✅ Encrypted data simulation
- ✅ Consent modals for location/media
- ✅ JWT-based session management

### UI/UX Features
- 🌙 Dark mode / Light mode toggle
- 📱 Fully responsive (mobile & desktop)
- ✨ Smooth Framer Motion animations
- 🗺️ Interactive maps with routing
- 📊 Analytics dashboard with charts
- 🎨 Modern gradient design
- ♿ Accessibility compliant

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation

1. **Navigate to the project directory**
```bash
cd "d:\Verified SOS"
```

2. **Install dependencies** (Already done!)
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Open your browser**
Navigate to the URL shown in terminal (usually `http://localhost:3000` or `http://localhost:3001`)

### Build for Production
```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
verified-sos/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Layout.tsx     # Main app layout with navigation
│   │   └── Map.tsx        # Leaflet map component
│   ├── contexts/          # React context providers
│   │   ├── AlertContext.tsx
│   │   ├── AuthContext.tsx
│   │   ├── ThemeContext.tsx
│   │   └── ToastContext.tsx
│   ├── pages/             # Route pages
│   │   ├── Home.tsx       # Landing page with SOS button
│   │   ├── SOSPage.tsx    # SOS alert creation flow
│   │   ├── Dashboard.tsx  # Responder dashboard
│   │   ├── AdminDashboard.tsx
│   │   └── Profile.tsx    # User profile & verification
│   ├── types/             # TypeScript interfaces
│   │   └── index.ts
│   ├── utils/             # Utility functions
│   │   ├── geoUtils.ts    # GPS and distance calculations
│   │   ├── trustUtils.ts  # Verification and trust scoring
│   │   └── mockBackend.ts # Simulated backend API
│   ├── App.tsx            # Root component with routing
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles with Tailwind
├── public/                # Static assets
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 🎯 Usage Guide

### Sending an SOS Alert

1. **Login/Quick Start** - Click "Quick Start (Demo)" on profile page
2. **Press & Hold SOS Button** - Hold for 2 seconds on home page
3. **Select Emergency Type** - Choose Medical, Safety, Disaster, or Other
4. **Add Details** - Optional description, photo, or audio
5. **Verify** - Complete OTP if required (low trust score)
6. **Confirm** - Review and send alert

### Responding to Alerts (Volunteer/Doctor/NGO/Police)

1. **Switch to Dashboard** - View map or list of active alerts
2. **Filter by Type** - Medical, Safety, Disaster, Other
3. **Accept Alert** - Click accept button
4. **Navigate** - Use map routing to reach location
5. **Mark Resolved** - Complete the response

### Admin Features

1. **Overview Dashboard** - View stats and charts
2. **Alert Management** - Flag suspicious alerts
3. **Heatmap View** - See alert density by region
4. **Analytics** - Response times, verification rates

### Profile & Verification

1. **Edit Profile** - Update name, email, phone, role
2. **Verify Phone** - Enter OTP (increases trust score +2)
3. **Verify ID** - Complete ID verification (increases trust score +2)
4. **Trust Score** - View your verification level (0-10)

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations

### Maps & Location
- **Leaflet** - Map rendering
- **React Leaflet** - React integration
- **Geolocation API** - GPS detection

### Data Visualization
- **Recharts** - Charts and graphs

### Icons & UI
- **Lucide React** - Icon library
- **Custom gradients** - Coral to Magenta theme

### State Management
- **React Context** - Global state
- **Zustand** - (Available but not actively used)

### Backend Simulation
- **Mock API** - Local JSON with event emitters
- **WebStorage** - JWT tokens in localStorage
- **Custom Events** - Real-time updates simulation

## 🎨 Design System

### Colors
- **Primary Dark**: `#0F1724`
- **Coral**: `#FF5A63`
- **Magenta**: `#FF8A8A`
- **Gradient**: Coral → Magenta

### Typography
- **Headings**: Poppins (Bold, 600-800)
- **Body**: Inter (Regular, 400-600)

### Components
- **Buttons**: Rounded 16px, gradient backgrounds
- **Cards**: Glass-morphism effect, backdrop blur
- **Inputs**: Rounded 12px, subtle borders
- **Modals**: Centered, animated entrance

## 📊 Data Flow

```
User Action → Context Provider → Mock Backend → Event Broadcast → UI Update
```

1. User interacts with UI
2. Context function called
3. Mock backend processes request
4. Custom event emitted
5. All subscribed components update

## 🔐 Security Features

### Trust Score Calculation
- Phone Verified: +2 points
- ID Verified: +2 points
- No spam: Baseline
- Total: 0-10 scale

### Alert Validation
- Duplicate detection (same GPS + type within 1 min)
- Anomaly detection (suspicious text patterns)
- OTP requirement for low trust scores (<3)
- Manual review option for flagged alerts

### Privacy
- Phone numbers masked (****-1234)
- Email addresses partially hidden
- Simulated data encryption (base64)
- Consent modals before location/media access

## 🧪 Testing

The app includes simulated data and responses:

- **Mock Users**: Demo users with different roles
- **Mock Alerts**: Sample emergency alerts
- **Mock Responders**: Nearby volunteers, doctors, etc.
- **Mock Analytics**: Generated statistics

All features work without a real backend!

## 📱 Responsive Design

### Mobile (< 768px)
- SOS button at bottom-center
- Hamburger menu
- Stacked layouts
- Touch-optimized controls

### Desktop (≥ 768px)
- SOS button at bottom-right
- Horizontal navigation
- Side-by-side layouts
- Hover states

## ♿ Accessibility

- ARIA labels on interactive elements
- Large tap targets (48x48px minimum)
- High contrast text (WCAG AA compliant)
- Keyboard navigation support
- Screen reader friendly

## 🐛 Known Limitations

- Backend is simulated (no persistence)
- GPS uses mock data if denied
- OTP is shown in toast (demo only)
- Real-time updates use polling (5s interval)
- No actual phone/SMS integration

## 🚀 Future Enhancements

- Firebase/WebSocket integration
- Real SMS/phone verification
- Push notifications
- Multi-language support
- Offline mode with service workers
- Voice commands
- Video call integration
- Insurance integration

## 📄 License

MIT License - Feel free to use this project for learning or demonstration purposes.

## 🙏 Acknowledgments

- OpenStreetMap for map tiles
- Lucide for beautiful icons
- Tailwind CSS for utility classes
- Framer Motion for smooth animations

---

**Built with ❤️ for emergency response and community safety**

For questions or support, please check the code comments or create an issue.
