import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AOS from 'aos';
import 'aos/dist/aos.css';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { SideMenuProvider } from './contexts/SideMenuContext';

import SmartNavbar from './components/SmartNavbar';
import DashboardShell from './components/DashboardShell';
import LandingPage from './pages/LandingPage';
import StudentSignup from './pages/StudentSignup';
import StudentLogin from './pages/StudentLogin';
import AdminLogin from './pages/AdminLogin';
import AdminSignup from './pages/AdminSignup';
import OTPVerification from './pages/OTPVerification';
import StudentDashboard from './pages/StudentDashboard';
import SavedJobs from './pages/SavedJobs';
import AppliedJobs from './pages/AppliedJobs';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';
import ResetPassword from './pages/ResetPassword';
import CreateJob from './pages/CreateJob';
import CreateCompetition from './pages/CreateCompetition';
import CreateCertification from './pages/CreateCertification';
import CreateEvent from './pages/CreateEvent';
import Events from './pages/Events';
import JobScanner from './pages/JobScanner';
import AtsAnalyzer from './pages/AtsAnalyzer';

const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: 'student' | 'admin' }> = ({ 
  children, 
  requiredRole 
}) => {
  const { user, isLoading } = useAuth();
  
  // Show loading while restoring session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Restoring session...</p>
        </div>
      </div>
    );
  }
  
  // Only redirect if we're not loading and there's no user
  if (!isLoading && !user) {
    // Redirect to appropriate login page based on the required role
    if (requiredRole === 'admin') {
      return <Navigate to="/admin-login" replace />;
    } else {
      return <Navigate to="/login" replace />;
    }
  }
  
  if (requiredRole && user && user.role !== requiredRole) {
    // Redirect to appropriate dashboard based on user role
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }
  
  return <>{children}</>;
};

const SmartRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  
  // Show loading while restoring session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Restoring session...</p>
        </div>
      </div>
    );
  }
  
  // If no user, show landing page
  if (!user) {
    return <LandingPage />;
  }
  
  // If user is admin, redirect to admin dashboard (preserving any existing query params)
  if (user.role === 'admin') {
    const currentPath = location.pathname;
    const currentSearch = location.search;
    // Only redirect if we're not already on an admin route
    if (!currentPath.startsWith('/admin')) {
      return <Navigate to={`/admin${currentSearch}`} replace />;
    }
    return <AdminDashboard />;
  }
  
  // If user is student, redirect to student dashboard (preserving any existing query params)
  if (user.role === 'student') {
    const currentPath = location.pathname;
    const currentSearch = location.search;
    // Only redirect if we're not already on a student route
    if (!currentPath.startsWith('/dashboard') && !currentPath.startsWith('/saved-jobs') && !currentPath.startsWith('/applied-jobs')) {
      return <Navigate to={`/dashboard${currentSearch}`} replace />;
    }
    // If already on a student route, render the appropriate component
    if (currentPath === '/dashboard') {
      return <StudentDashboard />;
    }
    if (currentPath === '/saved-jobs') {
      return <SavedJobs />;
    }
    if (currentPath === '/applied-jobs') {
      return <AppliedJobs />;
    }
    return <StudentDashboard />;
  }
  
  // Fallback to landing page
  return <LandingPage />;
};

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: 'ease-in-out',
    });
  }, []);

  const appRoutes = (
    <Routes>
      <Route 
        path="/" 
        element={<SmartRedirect />} 
      />
          <Route 
            path="/signup" 
            element={!isLoading && user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />) : <StudentSignup />} 
          />
          <Route 
            path="/login" 
            element={!isLoading && user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />) : <StudentLogin />} 
          />
          <Route 
            path="/admin-login" 
            element={!isLoading && user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />) : <AdminLogin />} 
          />
          <Route 
            path="/admin-signup" 
            element={!isLoading && user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />) : <AdminSignup />} 
          />
          <Route 
            path="/verify-otp" 
            element={!isLoading && user ? (user.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />) : <OTPVerification />} 
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-jobs"
            element={
              <ProtectedRoute requiredRole="student">
                <SavedJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applied-jobs"
            element={
              <ProtectedRoute requiredRole="student">
                <AppliedJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-job"
            element={
              <ProtectedRoute requiredRole="admin">
                <CreateJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-competition"
            element={
              <ProtectedRoute requiredRole="admin">
                <CreateCompetition />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-certification"
            element={
              <ProtectedRoute requiredRole="admin">
                <CreateCertification />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-event"
            element={
              <ProtectedRoute requiredRole="admin">
                <CreateEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events"
            element={
              <ProtectedRoute requiredRole="student">
                <Events />
              </ProtectedRoute>
            }
          />
          <Route
            path="/job-scanner"
            element={
              <ProtectedRoute requiredRole="admin">
                <JobScanner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ats-analyzer"
            element={
              <ProtectedRoute>
                <AtsAnalyzer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-gray-950 transition-colors">
      <Router>
        <SideMenuProvider>
          {user ? (
            <DashboardShell>{appRoutes}</DashboardShell>
          ) : (
            <>
              <SmartNavbar />
              {appRoutes}
            </>
          )}
        </SideMenuProvider>
      </Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--toast-bg)',
            color: 'var(--toast-color)',
          },
        }}
      />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
