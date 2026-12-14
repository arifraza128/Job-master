import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  User,
  BookmarkIcon,
  Menu,
  X,
  Bell,
  Settings,
  ChevronDown,
  Clock,
  Briefcase,
  MessageSquare,
  Info,
  Trash2,
  Scan
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import JobFocusModal from './JobFocusModal';

const Navbar: React.FC = () => {
  const { user, logout, savedJobs, unreadNotifications, markNotificationAsRead, markAllNotificationsAsRead, clearAllNotifications } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationMenuOpen, setIsNotificationMenuOpen] = useState(false);
  const [isJobFocusModalOpen, setIsJobFocusModalOpen] = useState(false);
  const [focusedJobId, setFocusedJobId] = useState<string | null>(null);
  const [focusedNotification, setFocusedNotification] = useState<{ title: string, message: string } | null>(null);
  const [activeSection, setActiveSection] = useState('hero');

  // Hover timers for smooth dropdown behavior
  const [notificationTimer, setNotificationTimer] = useState<NodeJS.Timeout | null>(null);
  const [userMenuTimer, setUserMenuTimer] = useState<NodeJS.Timeout | null>(null);

  const handleNotificationMouseEnter = () => {
    if (notificationTimer) clearTimeout(notificationTimer);
    setIsNotificationMenuOpen(true);
  };

  const handleNotificationMouseLeave = () => {
    const timer = setTimeout(() => setIsNotificationMenuOpen(false), 150);
    setNotificationTimer(timer);
  };

  const handleUserMenuMouseEnter = () => {
    if (userMenuTimer) clearTimeout(userMenuTimer);
    setIsUserMenuOpen(true);
  };

  const handleUserMenuMouseLeave = () => {
    const timer = setTimeout(() => setIsUserMenuOpen(false), 150);
    setUserMenuTimer(timer);
  };

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'about', 'footer'];
      const scrollPosition = window.scrollY + 200; // Increased offset for better footer detection
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // Check if we're at the bottom of the page (footer section)
      if (scrollPosition + windowHeight >= documentHeight - 100) {
        console.log('Setting active section to footer');
        setActiveSection('footer');
        return;
      }

      // Check other sections
      for (let i = sections.length - 2; i >= 0; i--) { // Skip footer in loop
        const section = sections[i];
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          if (scrollPosition >= offsetTop) {
            console.log('Setting active section to:', section);
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial position

    return () => {
      window.removeEventListener('scroll', handleScroll);
      // Cleanup timers
      if (notificationTimer) clearTimeout(notificationTimer);
      if (userMenuTimer) clearTimeout(userMenuTimer);
    };
  }, [notificationTimer, userMenuTimer]);

  // Debug: Log active section changes
  useEffect(() => {
    console.log('Active section changed to:', activeSection);
  }, [activeSection]);


  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const handleNotificationClick = (notification: { id: string; jobId?: string; title: string; message: string }) => {
    markNotificationAsRead(notification.id);

    // If notification has a jobId, open the job focus modal
    if (notification.jobId) {
      setFocusedJobId(notification.jobId);
      setFocusedNotification({
        title: notification.title,
        message: notification.message
      });
      setIsJobFocusModalOpen(true);
      setIsNotificationMenuOpen(false); // Close notification menu
    }
  };

  const handleCloseJobFocusModal = () => {
    setIsJobFocusModalOpen(false);
    setFocusedJobId(null);
    setFocusedNotification(null);
  };

  const handleMarkAllAsRead = () => {
    markAllNotificationsAsRead();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'job':
        return <Briefcase className="w-4 h-4 text-black" />;
      case 'system':
        return <Info className="w-4 h-4 text-black" />;
      case 'message':
        return <MessageSquare className="w-4 h-4 text-black" />;
      default:
        return <Bell className="w-4 h-4 text-black" />;
    }
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-[#fffff9]/95  backdrop-blur-2xl border-b border-white/20  sticky top-0 z-50 shadow-2xl shadow-black/10"
      style={{
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)'
      }}
    >
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo */}
          <div className="flex items-center">
            {user ? (
              <div className="flex items-center space-x-3 group">
                <motion.div
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  className="w-10 h-10 backdrop-blur-md rounded-xl shadow-lg border border-white/30 overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <img
                    src="/jm-logo.jpg"
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <div>
                  <h1 className="font-bold text-white text-lg group-hover:text-blue-200 transition-colors">
                    Job Master
                  </h1>
                  <p className="text-xs text-blue-100 group-hover:text-blue-200 transition-colors">
                    Your Career Gateway
                  </p>
                </div>
              </div>
            ) : (
              <Link to="/" className="flex items-center space-x-3 group">
                <motion.div
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  className="w-10 h-10 backdrop-blur-md rounded-xl shadow-lg border border-white/30 overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <img
                    src="/au-png.jpg"
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <div>
                  <h1 className="font-bold text-white text-lg group-hover:text-blue-200 transition-colors">
                    Job Master
                  </h1>
                  <p className="text-xs text-blue-100 group-hover:text-blue-200 transition-colors">
                    Your Career Gateway
                  </p>
                </div>
              </Link>
            )}
          </div>

          {/* Center Section - Navigation Tabs */}
          <div className="hidden md:flex items-center justify-center flex-1">
            {!user && (
              <div className="flex items-center space-x-20">
                <button
                  onClick={() => {
                    if (location.pathname !== '/') {
                      navigate('/');
                    }
                    setTimeout(() => scrollToSection('hero'), 100);
                  }}
                  className={`relative font-medium transition-all duration-150 ${activeSection === 'hero'
                    ? 'text-blue-300'
                    : 'text-white/80 hover:text-white'
                    }`}
                >
                  Home
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-300 transition-all duration-150 ${activeSection === 'hero' ? 'w-full opacity-100' : 'w-full opacity-0'
                    }`}></div>
                </button>
                <button
                  onClick={() => scrollToSection('about')}
                  className={`relative font-medium transition-all duration-150 ${activeSection === 'about'
                    ? 'text-blue-300'
                    : 'text-white/80 hover:text-white'
                    }`}
                >
                  About
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-300 transition-all duration-150 ${activeSection === 'about' ? 'w-full opacity-100' : 'w-full opacity-0'
                    }`}></div>
                </button>
                <button
                  onClick={() => scrollToSection('footer')}
                  className={`relative font-medium transition-all duration-150 ${activeSection === 'footer'
                    ? 'text-blue-300'
                    : 'text-white/80 hover:text-white'
                    }`}
                >
                  Contact
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-300 transition-all duration-150 ${activeSection === 'footer' ? 'w-full opacity-100' : 'w-full opacity-0'
                    }`}></div>
                </button>
              </div>
            )}
          </div>

          {/* Right Section - User Actions */}
          <div className="hidden md:flex items-center space-x-4">

            {user && user.role === 'student' && (
              <div className="flex items-center space-x-3">
                <Link
                  to="/dashboard"
                  className={`px-3 py-1.5 rounded-xl transition-all duration-300 flex items-center space-x-2 backdrop-blur-md ${isActive('/dashboard')
                    ? 'bg-white/25 text-white shadow-lg border border-white/30'
                    : 'text-white/90 hover:bg-white/15 hover:text-white border border-transparent hover:border-white/20'
                    }`}
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <span>Browse Jobs</span>
                </Link>
                <Link
                  to="/saved-jobs"
                  className={`px-3 py-1.5 rounded-xl transition-all duration-300 flex items-center space-x-2 relative backdrop-blur-md ${isActive('/saved-jobs')
                    ? 'bg-white/25 text-white shadow-lg border border-white/30'
                    : 'text-white/90 hover:bg-white/15 hover:text-white border border-transparent hover:border-white/20'
                    }`}
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <BookmarkIcon className="w-5 h-5 text-black" />
                  <span>Saved</span>
                  {savedJobs.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {savedJobs.length}
                    </span>
                  )}
                </Link>
              </div>
            )}

            {user && user.role === 'admin' && (
              <div className="flex items-center space-x-3">
                <Link
                  to="/admin"
                  className={`px-3 py-1.5 rounded-xl transition-all duration-300 flex items-center space-x-2 backdrop-blur-md ${isActive('/admin')
                    ? 'bg-white/25 text-white shadow-lg border border-white/30'
                    : 'text-white/90 hover:bg-white/15 hover:text-white border border-transparent hover:border-white/20'
                    }`}
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <span>Admin Panel</span>
                </Link>
                <button
                  onClick={() => window.open('https://job-master-scanner.netlify.app/', '_blank')}
                  className="px-3 py-1.5 rounded-xl transition-all duration-300 flex items-center space-x-2 text-white font-medium hover:bg-white/15 border border-transparent hover:border-white/20 backdrop-blur-md"
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <Scan className="w-5 h-5" />
                  <span>Scan</span>
                </button>
              </div>
            )}


            {/* Notifications - Only show for students */}
            {user?.role === 'student' && (
              <div
                className="relative"
                onMouseEnter={handleNotificationMouseEnter}
                onMouseLeave={handleNotificationMouseLeave}
              >
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 rounded-xl bg-white/15 backdrop-blur-md text-white hover:bg-white/25 transition-all duration-300 border border-white/30 relative"
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <Bell className="w-5 h-5 text-black" />
                  {unreadNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadNotifications.length}
                    </span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {isNotificationMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white/15 backdrop-blur-2xl rounded-xl border border-white/30 shadow-2xl shadow-black/20 max-h-96 overflow-y-auto"
                      style={{
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)'
                      }}
                    >
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-white font-semibold">Notifications</h3>
                          <div className="flex items-center space-x-2">
                            {unreadNotifications.length > 0 && (
                              <button
                                onClick={handleMarkAllAsRead}
                                className="text-xs text-blue-300 hover:text-blue-200 transition-colors"
                              >
                                Mark all as read
                              </button>
                            )}
                            {unreadNotifications.length > 0 && (
                              <button
                                onClick={clearAllNotifications}
                                className="text-xs text-red-300 hover:text-red-200 transition-colors flex items-center space-x-1"
                              >
                                <Trash2 className="w-3 h-3 text-black" />
                                <span>Clear all</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {unreadNotifications.length === 0 ? (
                          <div className="text-center py-8">
                            <Bell className="w-8 h-8 text-black mx-auto mb-2" />
                            <p className="text-white/70 text-sm">No new notifications</p>
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-80 overflow-y-auto">
                            {unreadNotifications.map((notification) => (
                              <div
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className="p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
                              >
                                <div className="flex items-start space-x-3">
                                  {getNotificationIcon(notification.type)}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-white text-sm font-medium truncate">
                                      {notification.title}
                                    </p>
                                    <p className="text-white/70 text-xs mt-1 line-clamp-2">
                                      {notification.message}
                                    </p>
                                    <div className="flex items-center space-x-2 mt-2">
                                      <Clock className="w-3 h-3 text-black" />
                                      <span className="text-white/50 text-xs">
                                        {new Date(notification.createdAt).toLocaleDateString()}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* User Menu */}
            {user ? (
              <div
                className="relative"
                onMouseEnter={handleUserMenuMouseEnter}
                onMouseLeave={handleUserMenuMouseLeave}
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md text-white hover:bg-white/25 transition-all duration-300 border border-white/30"
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center overflow-hidden">
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt="Profile"
                        className="w-6 h-6 object-cover"
                      />
                    ) : (
                      <User className="w-4 h-4 text-black" />
                    )}
                  </div>
                  <span className="font-medium">{user.name}</span>
                  <ChevronDown className="w-4 h-4 text-black" />
                </motion.button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white/15 backdrop-blur-2xl rounded-xl border border-white/30 shadow-2xl shadow-black/20"
                      style={{
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)'
                      }}
                    >
                      <div className="py-2">
                        <Link
                          to="/settings"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center space-x-2 px-4 py-2 text-white hover:bg-white/10 transition-colors"
                        >
                          <Settings className="w-4 h-4 text-black" />
                          <span>Settings</span>
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-2 px-4 py-2 text-red-300 hover:bg-red-500/20 transition-colors w-full"
                        >
                          <LogOut className="w-4 h-4 text-black" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-white/80 hover:text-white font-medium transition-colors"
                >
                  Login
                </Link>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to="/signup"
                    className="px-6 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Sign Up
                  </Link>
                </motion.div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl bg-white/15 backdrop-blur-md text-white border border-white/30"
              style={{
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)'
              }}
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
              className="md:hidden border-t border-white/20 py-4"
            >


              {/* Mobile Navigation Links */}

              {/* Main Navigation Tabs - Mobile - Only show when not logged in */}
              {!user && (
                <div className="space-y-4 mb-6">
                  <button
                    onClick={() => {
                      if (location.pathname !== '/') {
                        navigate('/');
                      }
                      setTimeout(() => scrollToSection('hero'), 100);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`relative font-medium transition-all duration-150 block w-full text-left ${activeSection === 'hero'
                      ? 'text-blue-300'
                      : 'text-white/80 hover:text-white'
                      }`}
                  >
                    Home
                    <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-300 transition-all duration-150 ${activeSection === 'hero' ? 'w-full opacity-100' : 'w-full opacity-0'
                      }`}></div>
                  </button>
                  <button
                    onClick={() => {
                      scrollToSection('about');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`relative font-medium transition-all duration-150 block w-full text-left ${activeSection === 'about'
                      ? 'text-blue-300'
                      : 'text-white/80 hover:text-white'
                      }`}
                  >
                    About
                    <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-300 transition-all duration-150 ${activeSection === 'about' ? 'w-full opacity-100' : 'w-full opacity-0'
                      }`}></div>
                  </button>
                  <button
                    onClick={() => {
                      scrollToSection('footer');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`relative font-medium transition-all duration-150 block w-full text-left ${activeSection === 'footer'
                      ? 'text-blue-300'
                      : 'text-white/80 hover:text-white'
                      }`}
                  >
                    Contact
                    <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-300 transition-all duration-150 ${activeSection === 'footer' ? 'w-full opacity-100' : 'w-full opacity-0'
                      }`}></div>
                  </button>
                </div>
              )}

              {user && (
                <div className="space-y-2 mb-4">
                  {user.role === 'student' && (
                    <>
                      <Link
                        to="/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block px-3 py-2 rounded-xl transition-all backdrop-blur-md ${isActive('/dashboard')
                          ? 'bg-white/25 text-white border border-white/30'
                          : 'text-white/90 hover:bg-white/15 border border-transparent hover:border-white/20'
                          }`}
                        style={{
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)'
                        }}
                      >
                        Browse Jobs
                      </Link>
                      <Link
                        to="/saved-jobs"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block px-3 py-2 rounded-xl transition-all backdrop-blur-md ${isActive('/saved-jobs')
                          ? 'bg-white/25 text-white border border-white/30'
                          : 'text-white/90 hover:bg-white/15 border border-transparent hover:border-white/20'
                          }`}
                        style={{
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)'
                        }}
                      >
                        Saved Jobs ({savedJobs.length})
                      </Link>
                    </>
                  )}
                  {user.role === 'admin' && (
                    <>
                      <Link
                        to="/admin"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block px-3 py-2 rounded-xl transition-all backdrop-blur-md ${isActive('/admin')
                          ? 'bg-white/25 text-white border border-white/30'
                          : 'text-white/90 hover:bg-white/15 border border-transparent hover:border-white/20'
                          }`}
                        style={{
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)'
                        }}
                      >
                        Admin Panel
                      </Link>
                      <button
                        onClick={() => {
                          window.open('https://job-master-scanner.netlify.app/', '_blank');
                          setIsMobileMenuOpen(false);
                        }}
                        className="block w-full text-left px-3 py-2 rounded-xl transition-all backdrop-blur-md text-white/90 hover:bg-white/15 border border-transparent hover:border-white/20"
                        style={{
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)'
                        }}
                      >
                        Scan
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Mobile User Profile */}
              {user && (
                <div className="flex items-center space-x-3 p-4 bg-white/10 backdrop-blur-md rounded-xl mb-4 border border-white/20"
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}>
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center overflow-hidden">
                    {user.profilePicture ? (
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
                    <p className="text-white font-medium">{user.name}</p>
                    <p className="text-white/70 text-sm">{user.email}</p>
                  </div>
                </div>
              )}

              {/* Mobile User Actions */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/20">
                <div className="flex items-center space-x-3">
                  <button className="p-1.5 rounded-xl bg-white/15 backdrop-blur-md text-white relative border border-white/30"
                    style={{
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)'
                    }}>
                    <Bell className="w-4 h-4 text-black" />
                    {unreadNotifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadNotifications.length}
                      </span>
                    )}
                  </button>
                </div>

                {user ? (
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/settings"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-1.5 bg-white/15 backdrop-blur-md text-white rounded-xl border border-white/30"
                      style={{
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)'
                      }}
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-1.5 bg-red-500/20 backdrop-blur-md text-red-300 rounded-xl border border-red-500/30"
                      style={{
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)'
                      }}
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-1.5 text-white/90 backdrop-blur-md border border-white/20 rounded-xl"
                      style={{
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)'
                      }}
                    >
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-1.5 bg-white/90 backdrop-blur-md text-blue-600 rounded-xl border border-white/30"
                      style={{
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)'
                      }}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Job Focus Modal */}
      <JobFocusModal
        isOpen={isJobFocusModalOpen}
        onClose={handleCloseJobFocusModal}
        jobId={focusedJobId}
        notificationTitle={focusedNotification?.title}
        notificationMessage={focusedNotification?.message}
      />
    </motion.nav>
  );
};

export default Navbar;
