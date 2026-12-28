import React, { useState } from 'react';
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
  Search,
  Trash2,
  CheckCircle,
  FileSearch,
  Scan
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSideMenu } from '../contexts/SideMenuContext';
import JobFocusModal from './JobFocusModal';

const StudentNavbar: React.FC = () => {
  const { user, logout, unreadNotifications, markNotificationAsRead, markAllNotificationsAsRead, clearAllNotifications } = useAuth();
  const { toggleSideMenu } = useSideMenu();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationMenuOpen, setIsNotificationMenuOpen] = useState(false);
  const [isJobFocusModalOpen, setIsJobFocusModalOpen] = useState(false);
  const [focusedJobId, setFocusedJobId] = useState<string | null>(null);
  const [focusedNotification, setFocusedNotification] = useState<{title: string, message: string} | null>(null);
  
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

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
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
      className="bg-[#fffff9] border-b border-gray-200 sticky top-0 z-50 shadow-lg"
    >
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo and Menu Button */}
          <div className="flex items-center space-x-3">
            {/* Menu Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleSideMenu}
              className="p-2 rounded-xl bg-[#fffff9] text-gray-700 hover:bg-gray-50 transition-all duration-300 border border-gray-200"
            >
              <Menu className="w-5 h-5 text-black" />
            </motion.button>
            
            <Link to="/dashboard" className="flex items-center space-x-3 group">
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
                <h1 className="font-bold text-black text-lg group-hover:text-blue-500  transition-colors">
                  Job Master
                </h1>
                <p className="text-xs text-black group-hover:text-blue-500  transition-colors">
                  A career gateway
                </p>
              </div>
            </Link>
          </div>

          {/* Center Section - Navigation Tabs */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center space-x-8">
              <Link
                to="/dashboard"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  isActive('/dashboard') 
                    ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200' 
                    : 'text-black hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
              >
                <Search className="w-5 h-5 text-black" />
                <span>Browse Jobs</span>
              </Link>
              <Link
                to="/saved-jobs"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  isActive('/saved-jobs') 
                    ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200' 
                    : 'text-black hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
              >
                <BookmarkIcon className="w-5 h-5 text-black" />
                <span>Saved Jobs</span>
              </Link>
              <Link
                to="/applied-jobs"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  isActive('/applied-jobs') 
                    ? 'bg-green-100 text-green-700 shadow-lg border border-green-200' 
                    : 'text-black hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
              >
                <CheckCircle className="w-5 h-5 text-black" />
                <span>Applied Jobs</span>
              </Link>
              <Link
                to="/ats-analyzer"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  isActive('/ats-analyzer') 
                    ? 'bg-indigo-100 text-indigo-700 shadow-lg border border-indigo-200' 
                    : 'text-black hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
              >
                <FileSearch className="w-5 h-5 text-black" />
                <span>ATS Analyzer</span>
              </Link>
              <Link
                to="/job-scanner"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  isActive('/job-scanner') 
                    ? 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200' 
                    : 'text-black hover:bg-[#fffff9] hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
              >
                <Scan className="w-5 h-5 text-black" />
                <span>Job Scanner</span>
              </Link>
            </div>
          </div>

          {/* Right Section - Theme Toggle & User Actions */}
          <div className="hidden md:flex items-center space-x-4">

            {/* Notifications */}
            <div 
              className="relative"
              onMouseEnter={handleNotificationMouseEnter}
              onMouseLeave={handleNotificationMouseLeave}
            >
              <motion.button
                
                whileTap={{ scale: 0.95 }}
                className="p-2.5 rounded-xl bg-[#fffff9] text-gray-700 hover:bg-gray-50 transition-all duration-300 border border-gray-200 relative"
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
                    className="absolute right-0 mt-2 w-80 bg-[#fffff9] rounded-xl border border-gray-200 shadow-2xl max-h-96 overflow-y-auto"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-gray-900 font-semibold">Notifications</h3>
                        <div className="flex items-center space-x-2">
                          {unreadNotifications.length > 0 && (
                            <button
                              onClick={handleMarkAllAsRead}
                              className="text-xs text-blue-600 hover:text-blue-700 transition-colors"
                            >
                              Mark all as read
                            </button>
                          )}
                          {unreadNotifications.length > 0 && (
                            <button
                              onClick={clearAllNotifications}
                              className="text-xs text-red-600 hover:text-red-700 transition-colors flex items-center space-x-1"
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
                          <p className="text-gray-500 text-sm">No new notifications</p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                          {unreadNotifications.map((notification) => (
                            <div
                              key={notification.id}
                              onClick={() => handleNotificationClick(notification)}
                              className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-start space-x-3">
                                {getNotificationIcon(notification.type)}
                                <div className="flex-1 min-w-0">
                                  <p className="text-gray-900 text-sm font-medium truncate">
                                    {notification.title}
                                  </p>
                                  <p className="text-gray-600 text-xs mt-1 line-clamp-2">
                                    {notification.message}
                                  </p>
                                  <div className="flex items-center space-x-2 mt-2">
                                    <Clock className="w-3 h-3 text-black" />
                                    <span className="text-gray-500 text-xs">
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

            {/* User Menu */}
            <div 
              className="relative"
              onMouseEnter={handleUserMenuMouseEnter}
              onMouseLeave={handleUserMenuMouseLeave}
            >
              <motion.button
                
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[#fffff9] text-gray-700 hover:bg-gray-50 transition-all duration-300 border border-gray-200"
              >
                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden">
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
                        className="flex items-center space-x-2 px-4 py-2 text-red-600  hover:bg-red-50 hover:bg-red-900/20 transition-colors w-full"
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

        {/* Mobile Notification Popup */}
        <AnimatePresence>
          {isNotificationMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setIsNotificationMenuOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="w-full max-w-md bg-[#fffff9] rounded-xl border border-gray-200 shadow-2xl max-h-[80vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                        <h3 className="text-gray-900 font-semibold text-lg">Notifications</h3>
                    <div className="flex items-center space-x-2">
                      {unreadNotifications.length > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          Mark all as read
                        </button>
                      )}
                      {unreadNotifications.length > 0 && (
                        <button
                          onClick={clearAllNotifications}
                          className="text-xs text-red-600 hover:text-red-700 transition-colors flex items-center space-x-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear all</span>
                        </button>
                      )}
                      <button
                        onClick={() => setIsNotificationMenuOpen(false)}
                        className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <X className="w-5 h-5 text-black" />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 max-h-96 overflow-y-auto">
                  {unreadNotifications.length === 0 ? (
                    <div className="text-center py-8">
                      <Bell className="w-12 h-12 text-black mx-auto mb-4" />
                      <p className="text-gray-500">No new notifications</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {unreadNotifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-start space-x-3">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1 min-w-0">
                              <p className="text-gray-900 text-sm font-medium">
                                {notification.title}
                              </p>
                              <p className="text-gray-600 text-xs mt-1 line-clamp-2">
                                {notification.message}
                              </p>
                              <div className="flex items-center space-x-2 mt-2">
                                <Clock className="w-3 h-3 text-black" />
                                <span className="text-gray-500 text-xs">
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
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-200 py-4"
            >
              {/* Mobile Navigation Links */}
              <div className="space-y-2 mb-6">
                <Link
                  to="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${
                    isActive('/dashboard') 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Search className="w-5 h-5 text-black" />
                    <span>Browse Jobs</span>
                  </div>
                </Link>
                <Link
                  to="/saved-jobs"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${
                    isActive('/saved-jobs') 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <BookmarkIcon className="w-5 h-5 text-black" />
                    <span>Saved Jobs</span>
                  </div>
                </Link>
                <Link
                  to="/applied-jobs"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${
                    isActive('/applied-jobs') 
                      ? 'bg-green-100 text-green-700 border border-green-200' 
                      : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-black" />
                    <span>Applied Jobs</span>
                  </div>
                </Link>
                <Link
                  to="/ats-analyzer"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${
                    isActive('/ats-analyzer') 
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                      : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <FileSearch className="w-5 h-5 text-black" />
                    <span>ATS Analyzer</span>
                  </div>
                </Link>
                <Link
                  to="/job-scanner"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl transition-all ${
                    isActive('/job-scanner') 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'text-gray-700 hover:bg-[#fffff9] border border-transparent hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Scan className="w-5 h-5 text-black" />
                    <span>Job Scanner</span>
                  </div>
                </Link>
              </div>

              {/* Mobile User Profile */}
              <div className="flex items-center space-x-3 p-4 bg-[#fffff9] rounded-xl mb-4 border border-gray-200">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden">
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
                </div>
              </div>

              {/* Mobile User Actions */}
              <div className="mt-4 pt-4 border-t border-gray-200">

                {/* Notifications Button */}
                <div className="mb-4">
                  <button
                    onClick={() => {
                      setIsNotificationMenuOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-3 bg-[#fffff9] rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Bell className="w-5 h-5 text-black" />
                        {unreadNotifications.length > 0 && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                            {unreadNotifications.length}
                          </span>
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-gray-900 font-medium text-sm">Notifications</p>
                        <p className="text-gray-600 text-xs">
                          {unreadNotifications.length > 0 
                            ? `${unreadNotifications.length} unread notification${unreadNotifications.length === 1 ? '' : 's'}`
                            : 'No new notifications'
                          }
                        </p>
                      </div>
                    </div>
                    <ChevronDown className="w-4 h-4 text-black" />
                  </button>
                </div>

                <div className="flex items-center justify-center">
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/settings"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-1.5 bg-[#fffff9] text-gray-700 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-1.5 bg-red-100 text-red-700 rounded-xl border border-red-200 hover:bg-red-200 transition-colors"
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

export default StudentNavbar;
