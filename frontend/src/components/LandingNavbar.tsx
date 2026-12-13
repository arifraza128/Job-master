import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu, 
  X,
} from 'lucide-react';

const LandingNavbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'about', 'contact'];
      const scrollPosition = window.scrollY + 200;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // Check if we're at the bottom of the page (footer section)
      if (scrollPosition + windowHeight >= documentHeight - 100) {
        setActiveSection('contact');
        return;
      }

      // Check other sections
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          if (scrollPosition >= offsetTop) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-[#fffff9]  backdrop-blur-2xl border-b border-white/20  sticky top-0 z-50 shadow-2xl shadow-black/10"
      style={{
        // background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)'
      }}
    >
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
        {/* <div> */}
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <motion.div 
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="w-10 h-10 rounded-xl shadow-lg border border-white/30 overflow-hidden"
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
                <h1 className="font-bold text-gray-900  text-lg group-hover:text-[rgb(255,186,24)]  transition-colors">
                  Job Master
                </h1>
                <p className="text-xs text-gray-600  group-hover:text-[rgb(255,186,24)]  transition-colors">
                  Your Career Gateway
                </p>
              </div>
            </Link>
          </div>

          {/* Center Section - Navigation Tabs */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center space-x-20">
              <button
                onClick={() => {
                  if (location.pathname !== '/') {
                    navigate('/');
                  }
                  setTimeout(() => scrollToSection('hero'), 100);
                }}
                className={`relative font-medium transition-all duration-150 ${
                  activeSection === 'hero'
                    ? 'text-blue-600 ' 
                    : 'text-gray-700 /80 hover:text-gray-900 '
                }`}
              >
                Home
                <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600  transition-all duration-150 ${
                  activeSection === 'hero' ? 'w-full opacity-100' : 'w-full opacity-0'
                }`}></div>
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className={`relative font-medium transition-all duration-150 ${
                  activeSection === 'about'
                    ? 'text-blue-600 ' 
                    : 'text-gray-700 /80 hover:text-gray-900 '
                }`}
              >
                About
                <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600  transition-all duration-150 ${
                  activeSection === 'about' ? 'w-full opacity-100' : 'w-full opacity-0'
                }`}></div>
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className={`relative font-medium transition-all duration-150 ${
                  activeSection === 'contact'
                    ? 'text-blue-600 ' 
                    : 'text-gray-700 /80 hover:text-gray-900 '
                }`}
              >
                Contact
                <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600  transition-all duration-150 ${
                  activeSection === 'contact' ? 'w-full opacity-100' : 'w-full opacity-0'
                }`}></div>
              </button>
            </div>
          </div>

          {/* Right Section - Theme Toggle & Auth */}
          <div className="hidden md:flex items-center space-x-4">

            {/* Auth Buttons */}
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="px-4 py-2 text-gray-700 /80 hover:text-gray-900  font-medium transition-colors"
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
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl bg-white/15  backdrop-blur-md text-gray-900  border border-gray-300/30 "
              style={{
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)'
              }}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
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
              <div className="space-y-4 mb-6">
                <button
                  onClick={() => {
                    if (location.pathname !== '/') {
                      navigate('/');
                    }
                    setTimeout(() => scrollToSection('hero'), 100);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`relative font-medium transition-all duration-150 block w-full text-left ${
                    activeSection === 'hero'
                      ? 'text-blue-600 ' 
                      : 'text-gray-700 /80 hover:text-gray-900 '
                  }`}
                >
                  Home
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600  transition-all duration-150 ${
                    activeSection === 'hero' ? 'w-full opacity-100' : 'w-full opacity-0'
                  }`}></div>
                </button>
                <button
                  onClick={() => {
                    scrollToSection('about');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`relative font-medium transition-all duration-150 block w-full text-left ${
                    activeSection === 'about'
                      ? 'text-blue-600 ' 
                      : 'text-gray-700 /80 hover:text-gray-900 '
                  }`}
                >
                  About
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600  transition-all duration-150 ${
                    activeSection === 'about' ? 'w-full opacity-100' : 'w-full opacity-0'
                  }`}></div>
                </button>
                <button
                  onClick={() => {
                    scrollToSection('contact');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`relative font-medium transition-all duration-150 block w-full text-left ${
                    activeSection === 'contact'
                      ? 'text-blue-600 ' 
                      : 'text-gray-700 /80 hover:text-gray-900 '
                  }`}
                >
                  Contact
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600  transition-all duration-150 ${
                    activeSection === 'contact' ? 'w-full opacity-100' : 'w-full opacity-0'
                  }`}></div>
                </button>
              </div>

              {/* Mobile Theme Toggle & Auth */}
              <div className="pt-4 border-t border-white/20">

                {/* Mobile Auth */}
                <div className="flex items-center justify-center">
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-1.5 text-gray-700 /90 backdrop-blur-md border border-gray-300/20  rounded-xl"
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
                      className="px-3 py-1.5 bg-white/90 backdrop-blur-md text-blue-600 rounded-xl border border-gray-300/30"
                      style={{
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)'
                      }}
                    >
                      Sign Up
                    </Link>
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

export default LandingNavbar;
