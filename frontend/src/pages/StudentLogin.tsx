import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { API_CONFIG } from '../config/api';

export default function StudentLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [isForgotPasswordLoading, setIsForgotPasswordLoading] = useState(false);

  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (showForgotPassword) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
   
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showForgotPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const result = await login(email, password, 'student');
      if (result.success) {
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        toast.error(result.error || 'Login failed');
      }
    } catch {
      toast.error('An error occurred during login');
    }
  };

  const handleOpenForgotPassword = () => {
    // Pre-fill email from login form if available
    if (email) {
      setForgotPasswordEmail(email);
    } else {
      setForgotPasswordEmail('');
    }
    setShowForgotPassword(true);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotPasswordEmail) {
      toast.error('Please enter your email address');
      return;
    }

    setIsForgotPasswordLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: forgotPasswordEmail }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message || 'Password reset link sent!');
        setShowForgotPassword(false);
        setForgotPasswordEmail('');
      } else {
        toast.error(data.error || 'Failed to send reset link');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      toast.error('Failed to send reset link. Please try again.');
    } finally {
      setIsForgotPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] pt-20 pb-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white rounded-2xl p-8 border border-[#EAECF0] shadow-sm"
      >
        {/* Logo / Branding */}
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 p-3 bg-[#5E5CE6] rounded-2xl flex items-center justify-center mb-4 shadow-sm">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#181D27] tracking-tight">Job Master</h1>
          <p className="text-[#6B7280] text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Login form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-10 pr-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] hover:text-gray-200"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="mt-2 text-right">
              <button
                type="button"
                onClick={handleOpenForgotPassword}
                className="text-sm text-blue-500 hover:underline flex items-center justify-end space-x-1"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Forgot Password?</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#5E5CE6] text-white font-semibold py-2.5 rounded-xl hover:bg-[#4F4DD8] shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Signing In...' : 'Log In'}
          </button>
        </form>

        {/* Extra links */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-[#6B7280] text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-[#5E5CE6] font-semibold hover:underline">
              Sign up
            </Link>
          </p>
          <p className="text-gray-500 text-sm">
            Faculty member?{' '}
            <Link to="/admin-login" className="text-purple-400 hover:underline">
              Login as Admin
            </Link>
          </p>
        </div>

        {/* Forgot Password Modal */}
        <AnimatePresence>
          {showForgotPassword && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
              onClick={() => setShowForgotPassword(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-gray-900 rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-[#181D27]">Reset Password</h3>
                  <button onClick={() => setShowForgotPassword(false)} className="text-[#6B7280] hover:text-gray-200">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm text-[#6B7280] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                      placeholder="Enter your email address"
                      required
                      className="w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                    />
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(false)}
                      className="flex-1 px-4 py-2 border border-gray-700 text-[#4B5563] rounded-lg font-medium hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isForgotPasswordLoading}
                      className="flex-1 bg-[#5E5CE6] text-white font-semibold py-2.5 rounded-xl hover:bg-[#4F4DD8] disabled:opacity-50"
                    >
                      {isForgotPasswordLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                  </div>
                </form>

                <p className="mt-4 text-sm text-[#6B7280] text-center">
                  We'll send you a link to reset your password. Check your email inbox.
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
