import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { AlertProvider } from './contexts/AlertContext';
import { ToastProvider } from './contexts/ToastContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import SOSPage from './pages/SOSPage';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import AdminLogin from './pages/AdminLogin';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AlertProvider>
          <ToastProvider>
            <Router>
              <Routes>
                {/* Login route without Layout */}
                <Route path="/login" element={<AdminLogin />} />
                
                {/* All other routes with Layout */}
                <Route path="/*" element={
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/sos" element={<SOSPage />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/admin" element={<AdminDashboard />} />
                      <Route path="/profile" element={<Profile />} />
                    </Routes>
                  </Layout>
                } />
              </Routes>
            </Router>
          </ToastProvider>
        </AlertProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
