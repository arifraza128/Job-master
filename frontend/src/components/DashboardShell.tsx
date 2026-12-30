import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutGrid,
  Briefcase,
  Trophy,
  Award,
  Calendar,
  FileText,
  Users,
  Scan,
  FileSearch,
  Settings,
  Bookmark,
  CheckCircle2,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  Menu,
  X,
  HelpCircle,
  PlusCircle,
  User as UserIcon,
  ExternalLink,
  Clock,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';

interface NavItem {
  label: string;
  to?: string;
  externalUrl?: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  isActive: boolean;
}

interface DashboardShellProps {
  children: React.ReactNode;
}

const DashboardShell: React.FC<DashboardShellProps> = ({ children }) => {
  const {
    user,
    logout,
    jobs,
    competitions,
    certifications,
    events,
    savedJobs,
    appliedJobs,
    unreadNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearAllNotifications,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  if (!user) return <>{children}</>;

  const isAdmin = user.role === 'admin';
  const params = new URLSearchParams(location.search);
  const currentTab = params.get('tab');
  const pathname = location.pathname;

  const adminNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      to: '/admin?tab=overview',
      icon: LayoutGrid,
      isActive: pathname === '/admin' && (!currentTab || currentTab === 'overview'),
    },
    {
      label: 'Manage Posts',
      to: '/admin?tab=manage-posts',
      icon: Briefcase,
      badge: jobs.length + competitions.length + certifications.length + events.length,
      isActive: pathname === '/admin' && currentTab === 'manage-posts',
    },
    {
      label: 'Create Job',
      to: '/admin?tab=jobs',
      icon: PlusCircle,
      isActive: (pathname === '/admin' && currentTab === 'jobs') || pathname === '/create-job',
    },
    {
      label: 'Competitions',
      to: '/admin?tab=competitions',
      icon: Trophy,
      badge: competitions.length,
      isActive: pathname === '/admin' && currentTab === 'competitions',
    },
    {
      label: 'Certifications',
      to: '/admin?tab=certifications',
      icon: Award,
      badge: certifications.length,
      isActive: pathname === '/admin' && currentTab === 'certifications',
    },
    {
      label: 'Events',
      to: '/admin?tab=events',
      icon: Calendar,
      badge: events.length,
      isActive: pathname === '/admin' && currentTab === 'events',
    },
    {
      label: 'Applicants',
      to: '/admin?tab=applicants',
      icon: Users,
      isActive: pathname === '/admin' && currentTab === 'applicants',
    },
    {
      label: 'Problem Statements',
      to: '/admin?tab=problem-statements',
      icon: FileText,
      isActive: pathname === '/admin' && currentTab === 'problem-statements',
    },
    {
      label: 'Job Scanner',
      to: '/job-scanner',
      icon: Scan,
      isActive: pathname === '/job-scanner',
    },
    {
      label: 'ATS Analyzer',
      to: '/ats-analyzer',
      icon: FileSearch,
      isActive: pathname === '/ats-analyzer',
    },
    {
      label: 'Settings',
      to: '/settings',
      icon: Settings,
      isActive: pathname === '/settings',
    },
  ];

  const studentNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      to: '/dashboard?tab=overview',
      icon: LayoutGrid,
      isActive: pathname === '/dashboard' && (!currentTab || currentTab === 'overview'),
    },
    {
      label: 'Browse Jobs',
      to: '/dashboard?tab=jobs',
      icon: Briefcase,
      badge: jobs.length,
      isActive: pathname === '/dashboard' && currentTab === 'jobs',
    },
    {
      label: 'Competitions',
      to: '/dashboard?tab=competitions',
      icon: Trophy,
      badge: competitions.length,
      isActive: pathname === '/dashboard' && currentTab === 'competitions',
    },
    {
      label: 'Certifications',
      to: '/dashboard?tab=certifications',
      icon: Award,
      badge: certifications.length,
      isActive: pathname === '/dashboard' && currentTab === 'certifications',
    },
    {
      label: 'Events',
      to: '/dashboard?tab=events',
      icon: Calendar,
      badge: events.length,
      isActive: pathname === '/dashboard' && currentTab === 'events',
    },
    {
      label: 'Problem Statements',
      to: '/dashboard?tab=problem-statements',
      icon: FileText,
      isActive: pathname === '/dashboard' && currentTab === 'problem-statements',
    },
    {
      label: 'Saved Jobs',
      to: '/saved-jobs',
      icon: Bookmark,
      badge: savedJobs.length,
      isActive: pathname === '/saved-jobs',
    },
    {
      label: 'Applied Jobs',
      to: '/applied-jobs',
      icon: CheckCircle2,
      badge: appliedJobs.length,
      isActive: pathname === '/applied-jobs',
    },
    {
      label: 'ATS Analyzer',
      to: '/ats-analyzer',
      icon: FileSearch,
      isActive: pathname === '/ats-analyzer',
    },
    {
      label: 'Resume Builder',
      externalUrl: 'https://jm-resume-builder.netlify.app/',
      icon: ExternalLink,
      isActive: false,
    },
    {
      label: 'Settings',
      to: '/settings',
      icon: Settings,
      isActive: pathname === '/settings',
    },
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    if (isAdmin) {
      navigate(`/admin?tab=manage-posts`);
    } else {
      navigate(`/dashboard?tab=jobs`);
    }
    toast.success(`Showing results for "${quickSearch.trim()}"`);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-[#EAECF0] dark:border-gray-800 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between shrink-0">
        <Link
          to={isAdmin ? '/admin?tab=overview' : '/dashboard'}
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-full bg-[#5E5CE6] flex items-center justify-center text-white font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
            J
          </div>
          <div className="leading-tight">
            <span className="font-bold text-[15px] text-[#181D27] dark:text-white tracking-tight block">
              Job Master
            </span>
            <span className="text-[11px] text-[#8E95A2] block">
              {isAdmin ? 'Admin Portal' : 'Student Portal'}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Section Label */}
      <div className="px-5 pt-2 pb-1.5">
        <p className="text-[11px] font-medium text-[#8E95A2] tracking-wide">
          {isAdmin ? 'Manage listings' : 'Explore portal'}
        </p>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const classes = `w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-[13px] transition-colors ${
            item.isActive
              ? 'bg-[#F4F5F7] dark:bg-gray-800 text-[#181D27] dark:text-white font-semibold'
              : 'text-[#4B5563] dark:text-gray-400 hover:bg-[#F7F8FA] dark:hover:bg-gray-800/60 hover:text-[#181D27] dark:hover:text-white font-medium'
          }`;

          if (item.externalUrl) {
            return (
              <a
                key={item.label}
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className={classes}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-[17px] h-[17px] text-[#8E95A2] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
              </a>
            );
          }

          return (
            <Link
              key={item.label}
              to={item.to || '/'}
              onClick={() => setMobileOpen(false)}
              className={classes}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    item.isActive ? 'text-[#5E5CE6]' : 'text-[#8E95A2]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                    item.isActive
                      ? 'bg-white dark:bg-gray-700 text-[#5E5CE6] shadow-xs'
                      : 'bg-[#F4F5F7] dark:bg-gray-800 text-[#6B7280]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Periwinkle Help Center Card (Exact Dribbble style) */}
      <div className="p-4 pt-6 shrink-0">
        <div className="relative bg-[#8E82F6] rounded-2xl p-4 pt-7 text-center text-white shadow-sm">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#7A6DF0] border-[3px] border-white dark:border-gray-900 flex items-center justify-center shadow-sm">
            <HelpCircle className="w-4 h-4 text-white" />
          </div>
          <h4 className="font-semibold text-[13px] mb-1">Help Center</h4>
          <p className="text-[11px] text-white/85 leading-relaxed mb-3">
            Having trouble in App? Please contact us for more questions.
          </p>
          <button
            type="button"
            onClick={() => {
              navigate('/settings');
              setMobileOpen(false);
            }}
            className="w-full py-2 px-3 rounded-xl bg-white text-[#181D27] text-[12px] font-semibold hover:bg-gray-50 transition shadow-xs"
          >
            Go to Help Center
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] dark:bg-gray-950 text-[#181D27] dark:text-gray-100">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative z-10 w-[250px] h-full"
            >
              {renderSidebarContent()}
            </motion.div>
            <div
              className="flex-1 bg-black/30 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Right Main Column (Topbar + Canvas) */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white dark:bg-gray-900 border-b border-[#EAECF0] dark:border-gray-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#4B5563] hover:bg-[#F5F6F8] transition"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="lg:hidden font-bold text-sm text-[#181D27] dark:text-white">
              Job Master
            </span>
          </div>

          {/* Center: Soft-Filled Search Input */}
          <form onSubmit={handleQuickSearch} className="hidden sm:flex flex-1 max-w-md mx-auto">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#8E95A2] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search opportunities, skills, or tools..."
                className="w-full bg-[#F5F6F8] dark:bg-gray-800 text-[13px] text-[#181D27] dark:text-white placeholder-[#8E95A2] pl-10 pr-4 py-2 rounded-xl border border-transparent focus:border-[#5E5CE6]/40 focus:bg-white dark:focus:bg-gray-800 focus:outline-none transition"
              />
            </div>
          </form>

          {/* Right: Notification Bell + Theme Pill Switch + Avatar */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setUserMenuOpen(false);
                }}
                className="relative p-2 rounded-xl text-[#6B7280] hover:bg-[#F5F6F8] dark:hover:bg-gray-800 transition"
                aria-label="Notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E05252] ring-2 ring-white dark:ring-gray-900" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 rounded-2xl border border-[#EAECF0] dark:border-gray-800 shadow-lg p-4 z-50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#181D27] dark:text-white">
                        Notifications
                      </h3>
                      {unreadNotifications.length > 0 && (
                        <div className="flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={markAllNotificationsAsRead}
                            className="text-[#5E5CE6] hover:underline font-medium"
                          >
                            Mark read
                          </button>
                          <button
                            type="button"
                            onClick={clearAllNotifications}
                            className="text-[#E05252] hover:underline inline-flex items-center gap-0.5"
                          >
                            <Trash2 className="w-3 h-3" /> Clear
                          </button>
                        </div>
                      )}
                    </div>
                    {unreadNotifications.length === 0 ? (
                      <p className="text-xs text-[#8E95A2] text-center py-6">
                        You're all caught up!
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {unreadNotifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => {
                              markNotificationAsRead(n.id);
                              setNotifOpen(false);
                            }}
                            className="p-2.5 rounded-xl bg-[#F7F8FA] dark:bg-gray-800 hover:bg-[#F4F5F7] cursor-pointer transition"
                          >
                            <p className="text-xs font-semibold text-[#181D27] dark:text-white truncate">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-[#6B7280] line-clamp-2 mt-0.5">
                              {n.message}
                            </p>
                            <span className="text-[10px] text-[#8E95A2] inline-flex items-center gap-1 mt-1">
                              <Clock className="w-3 h-3" />
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dribbble-style Light/Dark Pill Toggle */}
            <div className="hidden sm:flex items-center gap-1.5 text-[#8E95A2]">
              <Sun className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-[#F5A623]' : ''}`} />
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="w-9 h-5 rounded-full bg-[#E5E7EB] dark:bg-[#5E5CE6] p-0.5 transition-colors flex items-center"
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                    theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
              <Moon className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-[#5E5CE6]' : ''}`} />
            </div>

            {/* User Avatar Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-[#F5F6F8] dark:hover:bg-gray-800 transition"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5E5CE6] to-[#4DC2E2] flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      className="w-8 h-8 object-cover"
                    />
                  ) : (
                    user.name?.charAt(0)?.toUpperCase() || <UserIcon className="w-4 h-4" />
                  )}
                </div>
                <span className="hidden md:block text-[13px] font-medium text-[#181D27] dark:text-white max-w-[120px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#8E95A2]" />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 rounded-2xl border border-[#EAECF0] dark:border-gray-800 shadow-lg py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-[#EAECF0] dark:border-gray-800">
                      <p className="text-xs font-semibold text-[#181D27] dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#8E95A2] truncate">{user.email}</p>
                      <span
                        className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                          isAdmin
                            ? 'bg-[#EEF2FF] text-[#5E5CE6]'
                            : 'bg-[#E7F8EF] text-[#22A06B]'
                        }`}
                      >
                        {isAdmin ? 'Admin' : 'Student'}
                      </span>
                    </div>
                    <Link
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#374151] dark:text-gray-300 hover:bg-[#F7F8FA] dark:hover:bg-gray-800"
                    >
                      <Settings className="w-4 h-4 text-[#8E95A2]" />
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#E05252] hover:bg-[#FDECEC]/60"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 bg-[#F7F8FA] dark:bg-gray-950">{children}</main>
      </div>
    </div>
  );
};

export default DashboardShell;
