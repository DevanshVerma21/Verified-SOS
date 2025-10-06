# 🧪 Verified SOS - Complete Testing Guide

## 🚀 Pre-Testing Setup

### 1. Start Development Server
```bash
npm run dev
```
The server will start on `http://localhost:3001` (or 3000 if available)

### 2. Access the Application
Open your browser and navigate to the URL shown in the terminal.

---

## ✅ Feature Testing Checklist

### 📱 **1. Theme Toggle (Dark/Light Mode)**
**Location:** Header (top-right)

- [ ] Click the sun/moon icon in the header
- [ ] Verify page switches between dark and light themes
- [ ] Refresh page - theme should persist
- [ ] Check all pages maintain theme consistency

**Expected Behavior:**
- Smooth transition between themes
- All text remains readable
- Colors change appropriately
- Theme saved in localStorage

---

### 🏠 **2. Home Page - Landing**
**Location:** `/` (root)

#### Visual Elements
- [ ] Large pulsing red SOS button is visible in center
- [ ] Background map with default location (New Delhi, India)
- [ ] Header with navigation visible
- [ ] Footer present at bottom

#### SOS Button Hold Functionality
- [ ] Click and hold the SOS button
- [ ] Progress ring should animate from 0-100%
- [ ] Button text shows "HOLD FOR 2 SECONDS"
- [ ] Release before 2 seconds - nothing happens
- [ ] Hold for full 2 seconds - redirects to `/sos` page
- [ ] Location data should be captured

**Expected Behavior:**
- Smooth circular progress animation
- Button pulses continuously
- Toast notification if GPS is blocked
- Automatic navigation after 2 seconds

---

### 🚨 **3. SOS Page - Emergency Creation**
**Location:** `/sos`

#### Step 1: Emergency Type Selection
- [ ] Grid of 6 emergency cards displayed:
  - 🚑 Medical Emergency
  - 🔥 Fire
  - 🚓 Crime/Security
  - 🌊 Natural Disaster
  - 🚗 Accident
  - 🆘 Other
- [ ] Click each card - should select with visual feedback
- [ ] Only one can be selected at a time
- [ ] Click "Next" button to proceed

#### Step 2: Details Form
- [ ] Description textarea (required)
- [ ] Severity selector (low/medium/high/critical) with color coding
- [ ] Click "Submit Emergency" button

#### Step 3: OTP Verification
- [ ] 6-digit OTP input fields appear
- [ ] Auto-generated OTP shown in UI (for demo)
- [ ] Enter the OTP digits
- [ ] Click "Verify & Send Alert"

#### Final Result
- [ ] Success message appears
- [ ] Alert is created and visible on map
- [ ] Redirects to Dashboard
- [ ] Alert appears in Dashboard feed

**Expected Behavior:**
- Smooth step transitions with animations
- Form validation prevents empty submission
- OTP verification required
- Real-time alert broadcast

---

### 📊 **4. Dashboard - Responder View**
**Location:** `/dashboard`

**⚠️ Note:** Must be logged in as responder role

#### View Toggle
- [ ] Toggle between Map View and List View (top buttons)
- [ ] Map View shows all alerts as markers
- [ ] List View shows alerts as cards

#### Alert Filtering
- [ ] Role selector dropdown (all/volunteer/doctor/ngo/police)
- [ ] Filter by proximity - alerts sorted by distance
- [ ] Each alert shows:
  - Type and severity badge
  - Location address
  - Distance from user
  - Time elapsed
  - Trust score indicator

#### Alert Interaction
- [ ] Click "Accept Alert" button
- [ ] Alert status changes to "accepted"
- [ ] Route drawn on map between user and alert
- [ ] "Mark Resolved" button appears
- [ ] Click "Mark Resolved" - alert disappears

#### Real-Time Updates
- [ ] Create new alert from another tab
- [ ] New alert appears automatically in dashboard
- [ ] No page refresh needed

**Expected Behavior:**
- Instant alert updates via event system
- Distance calculations accurate
- Map markers clickable with popups
- Smooth animations on state changes

---

### 👤 **5. Profile Page - User Management**
**Location:** `/profile`

#### Quick Start (Demo Login)
- [ ] Click "Quick Start (Demo)" button
- [ ] Automatically logged in as demo user
- [ ] User details populated:
  - Name: Demo User
  - Email: demo@verifiedsos.com
  - Phone: +91-9876543210
  - Role: Volunteer

#### Profile Editing
- [ ] Edit name, email, phone fields
- [ ] Change role from dropdown
- [ ] Click "Save Changes" button
- [ ] Success toast notification appears
- [ ] Changes reflected immediately

#### Verification System
- [ ] Phone verification status indicator
- [ ] ID verification status indicator
- [ ] Trust score displayed (0-5 stars)
- [ ] Click "Verify Phone" button
  - [ ] OTP generated and displayed
  - [ ] Enter OTP in input field
  - [ ] Phone verified - trust score increases (+2)
- [ ] Click "Verify ID" button
  - [ ] Upload file input appears
  - [ ] Select any file
  - [ ] ID verified - trust score increases (+2)

#### Trust Score
- [ ] Base score: 1 star
- [ ] Phone verified: +2 stars
- [ ] ID verified: +2 stars
- [ ] Maximum: 5 stars
- [ ] Visual star rating updates live

**Expected Behavior:**
- Form validation on save
- Real-time trust score calculation
- Verification state persists
- Toast notifications for all actions

---

### 🛡️ **6. Admin Dashboard - Analytics**
**Location:** `/admin`

**⚠️ Note:** Must be logged in as admin role

#### Overview Tab
- [ ] Total alerts count card
- [ ] Active alerts count card
- [ ] Resolved alerts count card
- [ ] Average response time card
- [ ] Pie chart showing alert type distribution
- [ ] Bar chart showing response times by type

#### Alerts Tab
- [ ] Complete list of all alerts in system
- [ ] Each alert shows full details
- [ ] "Flag Alert" button for suspicious alerts
- [ ] Flagged alerts highlighted in red
- [ ] Real-time alert count updates

#### Heatmap Tab
- [ ] Map showing alert density
- [ ] Clustered markers for multiple alerts
- [ ] Color coding by severity
- [ ] Click markers for alert details

**Expected Behavior:**
- Charts render correctly with Recharts
- Data updates when new alerts created
- Flag action persists
- Map clusters work properly

---

### 🗺️ **7. Map Component (Global)**
**Used in:** Home, Dashboard, Admin Dashboard

#### Basic Functionality
- [ ] Map tiles load from OpenStreetMap
- [ ] Zoom controls work (+ / -)
- [ ] Pan/drag functionality
- [ ] Mobile touch gestures work

#### Markers
- [ ] User location marker (blue)
- [ ] Alert markers (red with severity color)
- [ ] Responder markers (green)
- [ ] Click markers to see popup details

#### Routing
- [ ] When alert accepted, route line appears
- [ ] Route connects user to alert location
- [ ] Route color matches alert severity

**Expected Behavior:**
- Smooth map interactions
- No tile loading errors
- Markers render at correct coordinates
- Responsive on mobile devices

---

### 🔔 **8. Toast Notifications**
**Global System**

Toast notifications appear for:
- [ ] Alert created successfully
- [ ] Alert accepted
- [ ] Alert resolved
- [ ] Profile updated
- [ ] Verification completed
- [ ] Errors (GPS denied, etc.)

**Expected Behavior:**
- Auto-dismiss after 3 seconds
- Positioned top-right corner
- Stack multiple toasts vertically
- Color-coded (success=green, error=red, info=blue)

---

### 📱 **9. Responsive Design**
**All Pages**

#### Desktop (>1024px)
- [ ] Full layout with sidebar navigation
- [ ] Multi-column layouts work
- [ ] Maps display at optimal size
- [ ] All features accessible

#### Tablet (768px-1024px)
- [ ] Navigation collapses to hamburger menu
- [ ] Cards stack appropriately
- [ ] Touch-friendly button sizes
- [ ] Map adapts to screen size

#### Mobile (<768px)
- [ ] Single column layout
- [ ] Large touch targets (min 44px)
- [ ] Bottom navigation bar appears
- [ ] SOS button full width
- [ ] Forms fill screen width
- [ ] Map viewport optimized

**Test on:**
- [ ] Chrome DevTools device emulation
- [ ] Actual mobile device
- [ ] Different screen orientations (portrait/landscape)

---

### 🔐 **10. Authentication Flow**
**Global System**

#### Registration
- [ ] Click "Profile" when not logged in
- [ ] Click "Quick Start (Demo)"
- [ ] User created with session token
- [ ] Token saved in localStorage
- [ ] User state persists on refresh

#### Session Persistence
- [ ] Log in and refresh page
- [ ] User remains logged in
- [ ] Dashboard accessible
- [ ] Profile shows correct data

#### Logout
- [ ] Click "Logout" button in navigation
- [ ] User state cleared
- [ ] localStorage token removed
- [ ] Redirected appropriately
- [ ] Protected routes inaccessible

**Expected Behavior:**
- JWT-style token in localStorage
- Session survives page refresh
- Clean logout removes all data

---

## 🐛 Known Issues & Limitations

### Current Mock Backend Limitations
1. **No Real Database:** Data resets on page refresh
2. **No Real OTP:** OTPs are generated but not sent via SMS
3. **No Real Routing:** Map routes are straight lines (not road-following)
4. **No Real GPS Accuracy:** Uses browser geolocation or fallback

### Future Enhancements
- Connect to real backend API
- Integrate Twilio for SMS OTP
- Use Google Maps Directions API for real routing
- Add push notifications
- Implement WebSocket for true real-time updates

---

## 🔧 Troubleshooting

### White Screen
1. Check browser console (F12) for errors
2. Verify dev server is running
3. Check correct port (3000 or 3001)
4. Clear browser cache and localStorage
5. Try incognito/private mode

### Map Not Loading
1. Check internet connection (OpenStreetMap tiles need network)
2. Verify Leaflet CSS is loaded in index.html
3. Check browser console for tile loading errors
4. Try different map tile provider in Map.tsx

### Location Not Working
1. Browser may be blocking geolocation
2. Click "Allow" when prompted for location
3. App falls back to Delhi, India if denied
4. Check HTTPS requirement for geolocation API

### Alerts Not Appearing
1. Verify you're logged in
2. Check user role matches alert filtering
3. Look in browser console for event errors
4. Try creating alert from different browser tab

---

## ✅ Testing Complete!

If all checkboxes are marked, the application is working perfectly! 🎉

### Performance Benchmarks
- Initial page load: < 2 seconds
- SOS button response: < 100ms
- Map tile loading: < 1 second
- Alert creation: < 500ms
- Real-time updates: < 100ms

---

## 📝 Bug Report Template

If you find a bug, please document:

```
**Bug Description:** 
Brief description of the issue

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happened

**Environment:**
- Browser: 
- OS: 
- Screen size: 
- Console errors: 

**Screenshots:**
(if applicable)
```

---

## 🎯 Test Summary

**Total Test Cases:** 150+
**Critical Paths:** 10
**User Flows:** 6
**Integration Points:** 8

**Happy Testing! 🚀**
