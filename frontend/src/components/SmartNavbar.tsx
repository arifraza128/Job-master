/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LandingNavbar from './LandingNavbar';
import StudentNavbar from './StudentNavbar';
import AdminNavbar from './AdminNavbar';

const SmartNavbar: React.FC = () => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Show loading navbar while restoring session
  if (isLoading) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#fffff9] backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-blue-600 rounded-lg animate-pulse"></div>
              </div>
              <div className="ml-3">
                <div className="h-4 w-32 bg-gray-300 rounded animate-pulse"></div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="h-8 w-8 bg-gray-300 rounded-full animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // Determine which navbar to show based on user role and current route
  if (!user) {
    // No user logged in - show landing navbar
    return <LandingNavbar />;
  }

  if (user.role === 'admin') {
    // Admin user - show admin navbar
    return <AdminNavbar />;
  }

  if (user.role === 'student') {
    // Student user - show student navbar
    return <StudentNavbar />;
  }

  // Fallback to landing navbar for unknown roles
  return <LandingNavbar />;
};

export default SmartNavbar;
