import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Shield, ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { getAuthEndpoint } from '../config/api';

const OTPVerification: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP } = useAuth();
  
  // Get email from navigation state
  const { email } = location.state || {};
  
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0); // 30 seconds cooldown
  const [initialCooldown, setInitialCooldown] = useState(0); // Track initial cooldown for progress

  // Redirect if no email provided
  useEffect(() => {
    if (!email) {
      toast.error('No email provided. Please sign up first.');
      navigate('/signup');
    }
  }, [email, navigate]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    if (value.length <= 6) {
      setOtp(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);

    try {
      const result = await verifyOTP(email, otp);

      if (result.success && result.user) {
        toast.success('Email verified successfully! Welcome to Job Master!');
        
        // Navigate to appropriate dashboard based on role
        if (result.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        toast.error(result.error || 'Invalid OTP code');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error('An error occurred during verification');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);

    try {
      const response = await fetch(getAuthEndpoint('RESEND_OTP'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('New verification code sent to your email');
        setResendCooldown(30); // Start 30-second cooldown
        setInitialCooldown(30); // Set initial cooldown for progress
        setOtp(''); // Clear current OTP
      } else {
        if (response.status === 429) {
          // Handle cooldown error
          const remainingTime = data.error.match(/(\d+)/)?.[1] || '30';
          setResendCooldown(parseInt(remainingTime));
          toast.error(`Please wait ${remainingTime} seconds before requesting a new OTP`);
        } else {
          toast.error(data.error || 'Failed to resend verification code');
        }
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      toast.error('An error occurred while resending code');
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToSignup = () => {
    navigate('/signup');
  };

  if (!email) {
    return null; // Will redirect in useEffect
  }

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
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#181D27] tracking-tight">Job Master</h1>
          <p className="text-[#6B7280] text-sm mt-1">
            We've sent a 6-digit code to
          </p>
          <p className="text-[#fdc42f] font-medium">{email}</p>
        </div>

        {/* OTP Verification form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Enter Verification Code</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="otp"
                name="otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                value={otp}
                onChange={handleOTPChange}
                className="pl-10 w-full px-4 py-3 text-center text-xl font-mono bg-gray-800 border border-gray-700 text-white rounded-md focus:ring-2 focus:ring-[#fdc42f] focus:border-transparent tracking-widest placeholder-gray-500"
                placeholder="000000"
                autoComplete="one-time-code"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1 text-center">
              Enter the 6-digit code sent to your email
            </p>
          </div>

          {/* Resend Cooldown */}
          {resendCooldown > 0 && (
            <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="flex items-center justify-center space-x-3">
                {/* Circular Progress */}
                <div className="relative w-8 h-8">
                  <svg className="w-8 h-8 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-gray-600"
                      stroke="currentColor"
                      strokeWidth="3"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#fdc42f]"
                      stroke="currentColor"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray={`${((initialCooldown - resendCooldown) / initialCooldown) * 100}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <RefreshCw className="w-3 h-3 text-[#fdc42f]" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-[#4B5563]">
                    Resend available in
                  </p>
                  <p className="font-mono font-bold text-[#fdc42f] text-lg">
                    {resendCooldown}s
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || otp.length !== 6}
            className="w-full bg-[#5E5CE6] text-white font-semibold py-2.5 rounded-xl hover:bg-[#4F4DD8] shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Verifying...' : 'Verify Email'}
          </button>

          <button
            type="button"
            onClick={handleResendOTP}
            disabled={isResending || resendCooldown > 0}
            className={`w-full py-2 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center ${
              resendCooldown > 0
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
                : 'bg-gray-800/50 text-[#fdc42f] hover:bg-gray-800 border border-gray-700'
            }`}
          >
            {isResending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Sending New Code...
              </>
            ) : resendCooldown > 0 ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Resend in {resendCooldown}s
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Resend Verification Code
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBackToSignup}
            className="w-full text-[#6B7280] hover:text-gray-200 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Signup
          </button>
        </form>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-gray-800/30 rounded-lg border border-gray-700">
          <p className="text-sm text-[#4B5563] text-center">
            <strong>Didn't receive the code?</strong><br />
            Check your spam folder or try resending the code. You can resend every 30 seconds.
            {resendCooldown > 0 && (
              <><br /><span className="text-[#fdc42f] font-medium">Next resend available in {resendCooldown} seconds</span></>
            )}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default OTPVerification;
