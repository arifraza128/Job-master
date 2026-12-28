import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  User,
  Menu,
  X,
  Settings,
  ChevronDown,
  Shield,

  Home,
  Briefcase,
  Trophy,
  Award,
  Scan,
  FileSearch
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminNavbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Hover timer for smooth dropdown behavior
  const [userMenuTimer, setUserMenuTimer] = useState<NodeJS.Timeout | null>(null);

  const handleUserMenuMouseEnter = () => {
    if (userMenuTimer) clearTimeout(userMenuTimer);
    setIsUserMenuOpen(true);
  };

  const handleUserMenuMouseLeave = () => {
    const timer = setTimeout(() => setIsUserMenuOpen(false), 150);
    setUserMenuTimer(timer);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-[#fffff9] border-b border-gray-200 sticky top-0 z-50 shadow-lg"
    >
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo */}
          <div className="flex items-center">
            <Link to="/admin" className="flex items-center space-x-3 group">
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="w-10 h-10 bg-blue-50 rounded-xl shadow-lg border border-blue-200 overflow-hidden"
              >
                <img
                  src="/jm-logo.png"
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <div>
                <h1 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
                  Job Master
                </h1>
                <p className="text-xs text-gray-600 group-hover:text-blue-500 transition-colors">
                  Admin Dashboard
                </p>
              </div>
            </Link>
          </div>

          {/* Center Section - Navigation Tabs */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center space-x-8">
              <Link
                to="/admin"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${isActive('/admin')
                  ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200'
                  : 'text-gray-600 hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                  }`}
              >
                <Home className="w-5 h-5 text-black" />
                <span>Home</span>
              </Link>
              <Link
                to="/job-scanner"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${isActive('/job-scanner')
                  ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200'
                  : 'text-gray-600 hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                  }`}
              >
                <Scan className="w-5 h-5 text-black" />
                <span>Job Scanner</span>
              </Link>
              <Link
                to="/ats-analyzer"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${isActive('/ats-analyzer')
                  ? 'bg-indigo-100 text-indigo-700 shadow-lg border border-indigo-200'
                  : 'text-gray-600 hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                  }`}
              >
                <FileSearch className="w-5 h-5 text-black" />
                <span>ATS Analyzer</span>
              </Link>
            </div>
          </div>

          {/* Center Section - Navigation Tabs (Commented Out) */}
          {/* <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center space-x-8">
              <Link
                to="/admin?tab=jobs"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 backdrop-blur-md ${
                  location.search.includes('tab=jobs') || (!location.search.includes('tab=') && isActive('/admin'))
                    ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}
              >
                <Briefcase className="w-5 h-5 text-black" />
                <span>Jobs</span>
              </Link>
              <Link
                to="/admin?tab=competitions"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 backdrop-blur-md ${
                  location.search.includes('tab=competitions')
                    ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}
              >
                <Trophy className="w-5 h-5 text-black" />
                <span>Competitions</span>
              </Link>
              <Link
                to="/admin?tab=certifications"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 backdrop-blur-md ${
                  location.search.includes('tab=certifications')
                    ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}
              >
                <Award className="w-5 h-5 text-black" />
                <span>Certifications</span>
              </Link>
            </div>
          </div> */}

          {/* Right Section - Theme Toggle & User Actions */}
          <div className="hidden md:flex items-center space-x-4">

            {/* Admin Badge */}
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl border border-purple-200">
              <Shield className="w-4 h-4 text-black" />
              <span className="text-purple-700 text-purple-400 text-sm font-medium">Admin</span>
            </div>

            {/* User Menu */}
            <div
              className="relative"
              onMouseEnter={handleUserMenuMouseEnter}
              onMouseLeave={handleUserMenuMouseLeave}
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[#fffff9] text-gray-700 hover:bg-gray-50 transition-all duration-300 border border-gray-200"
              >
                <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center overflow-hidden">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="Profile"
                      className="w-6 h-6 object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-black" />
                  )}
                </div>
                <span className="font-medium">{user?.name}</span>
                <ChevronDown className="w-4 h-4 text-black" />
              </motion.button>

              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 bg-[#fffff9] rounded-xl border border-gray-200 shadow-2xl"
                  >
                    <div className="py-2">
                      <Link
                        to="/settings"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-black" />
                        <span>Settings</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 px-4 py-2 text-red-600 text-red-400 hover:bg-red-50 hover:bg-red-900/20 transition-colors w-full"
                      >
                        <LogOut className="w-4 h-4 text-black" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl bg-[#fffff9] text-gray-700 border border-gray-200"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6 text-black" /> : <Menu className="w-6 h-6 text-black" />}
            </motion.button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-200 border-gray-700 py-4"
            >
              {/* Mobile Navigation Links */}
              <div className="space-y-2 mb-6">
                <Link
                  to="/admin?tab=manage-posts"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${location.search.includes('tab=manage-posts') || (!location.search.includes('tab=') && isActive('/admin'))
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <Home className="w-5 h-5 text-black" />
                    <span>Dashboard</span>
                  </div>
                </Link>
                <Link
                  to="/admin?tab=jobs"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${location.search.includes('tab=jobs')
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-5 h-5 text-black" />
                    <span>Jobs</span>
                  </div>
                </Link>
                <Link
                  to="/admin?tab=competitions"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${location.search.includes('tab=competitions')
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <Trophy className="w-5 h-5 text-black" />
                    <span>Competitions</span>
                  </div>
                </Link>
                <Link
                  to="/admin?tab=certifications"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${location.search.includes('tab=certifications')
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <Award className="w-5 h-5 text-black" />
                    <span>Certifications</span>
                  </div>
                </Link>
                <Link
                  to="/job-scanner"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${isActive('/job-scanner')
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <Scan className="w-5 h-5 text-black" />
                    <span>Job Scanner</span>
                  </div>
                </Link>
                <Link
                  to="/ats-analyzer"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${isActive('/ats-analyzer')
                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                    : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <FileSearch className="w-5 h-5 text-black" />
                    <span>ATS Analyzer</span>
                  </div>
                </Link>
              </div>

              {/* Mobile User Profile */}
              <div className="flex items-center space-x-3 p-4 bg-[#fffff9] rounded-xl mb-4 border border-gray-200">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center overflow-hidden">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="Profile"
                      className="w-12 h-12 object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-black" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{user?.name}</p>
                  <p className="text-gray-600 text-sm">{user?.email}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Shield className="w-4 h-4 text-black" />
                    <span className="text-purple-700 text-xs">Administrator</span>
                  </div>
                </div>
              </div>

              {/* Mobile User Actions */}
              <div className="mt-4 pt-4 border-t border-gray-200">

                <div className="flex items-center justify-center">
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/settings"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-1.5 bg-[#fffff9] text-gray-700 rounded-xl border border-gray-200"
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-1.5 bg-red-100 text-red-700 rounded-xl border border-red-200"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default AdminNavbar;
