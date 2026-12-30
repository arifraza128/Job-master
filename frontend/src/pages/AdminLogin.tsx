/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Shield, X, HelpCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { getAuthEndpoint } from '../config/api';

const AdminLogin: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [isForgotPasswordLoading, setIsForgotPasswordLoading] = useState(false);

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

  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const result = await login(formData.email, formData.password, 'admin');
      if (result.success) {
        toast.success('Admin login successful!');
        navigate('/admin');
      } else {
        toast.error(result.error || 'Invalid admin credentials');
      }
    } catch (error) {
      toast.error('An error occurred during login');
    }
  };

  const handleOpenForgotPassword = () => {
    // Pre-fill email from login form if available
    if (formData.email) {
      setForgotPasswordEmail(formData.email);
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
      const response = await fetch(getAuthEndpoint('FORGOT_PASSWORD'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: forgotPasswordEmail }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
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
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#181D27] tracking-tight">Job Master</h1>
          <p className="text-[#6B7280] text-sm mt-1">Faculty login portal</p>
        </div>

        {/* Login form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Faculty Email</label>
            <div className="relative ">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="pl-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                placeholder="Enter your faculty email"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={handleChange}
                className="pl-10 pr-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                placeholder="Enter your password"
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
            {isLoading ? 'Signing In...' : 'Access Admin Panel'}
          </button>
        </form>

        {/* Extra links */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-[#6B7280] text-sm">
            Student?{' '}
            <Link to="/login" className="text-[#5E5CE6] font-semibold hover:underline">
              Login here
            </Link>
          </p>
          <p className="text-gray-500 text-sm">
            Need admin access?{' '}
            <Link to="/admin-signup" className="text-purple-400 hover:underline">
              Register as Admin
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
                    <label className="block text-sm text-[#6B7280] mb-1">Faculty Email Address</label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                      placeholder="Enter your faculty email address"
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
};

export default AdminLogin;
