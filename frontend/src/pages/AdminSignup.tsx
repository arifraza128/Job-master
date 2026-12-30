import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, Shield, GraduationCap, Hash, Key } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { getAuthEndpoint } from '../config/api';

const AdminSignup: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    facultyId: '',
    adminCode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAdminCode, setShowAdminCode] = useState(false);

  const { isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      const response = await fetch(getAuthEndpoint('ADMIN_REGISTER'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          department: formData.department,
          facultyId: formData.facultyId,
          adminCode: formData.adminCode,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Admin account created! Please check your email for verification code.');
        // Navigate to OTP verification page with email
        navigate('/verify-otp', { 
          state: { 
            email: formData.email, 
            name: formData.name,
            role: 'admin' 
          } 
        });
      } else {
        toast.error(data.error || 'Failed to create admin account');
      }
    } catch (error) {
      console.error('Admin signup error:', error);
      toast.error('An error occurred during signup');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
        className="w-full max-w-md my-10 bg-white rounded-2xl p-8 border border-[#EAECF0] shadow-sm"
      >
        {/* Logo / Branding */}
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 p-3 bg-[#5E5CE6] rounded-2xl flex items-center justify-center mb-4 shadow-sm">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#181D27] tracking-tight">Job Master</h1>
          <p className="text-[#6B7280] text-sm mt-1">Faculty registration portal</p>
        </div>

        {/* Signup form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="pl-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                placeholder="Enter your full name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Faculty Email</label>
            <div className="relative">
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
            <label className="block text-sm text-[#6B7280] mb-1">Department</label>
            <div className="relative">
              <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <select
                id="department"
                name="department"
                required
                value={formData.department}
                onChange={handleChange}
                className="pl-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
              >
                <option value="">Select your department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Business Administration">Business Administration</option>
                <option value="Economics">Economics</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="Psychology">Psychology</option>
                <option value="English">English</option>
                <option value="History">History</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Faculty ID</label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="facultyId"
                name="facultyId"
                type="text"
                required
                value={formData.facultyId}
                onChange={handleChange}
                className="pl-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                placeholder="Enter your faculty ID"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Admin Authorization Code</label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="adminCode"
                name="adminCode"
                type={showAdminCode ? 'text' : 'password'}
                required
                value={formData.adminCode}
                onChange={handleChange}
                className="pl-10 pr-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                placeholder="Enter admin authorization code"
              />
              <button
                type="button"
                onClick={() => setShowAdminCode(!showAdminCode)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] hover:text-gray-200"
              >
                {showAdminCode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Contact the system administrator for the authorization code
            </p>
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
                placeholder="Create a strong password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] hover:text-gray-200"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Must contain at least 6 characters, one uppercase, one lowercase, and one number
            </p>
          </div>

          <div>
            <label className="block text-sm text-[#6B7280] mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] w-5 h-5" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="pl-10 pr-10 w-full px-4 py-2 rounded-md bg-[#F5F6F8] border border-transparent text-[#181D27] placeholder-[#8E95A2] rounded-xl focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] focus:bg-white transition"
                placeholder="Confirm your password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6B7280] hover:text-gray-200"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#5E5CE6] text-white font-semibold py-2.5 rounded-xl hover:bg-[#4F4DD8] shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Admin Account...' : 'Create Admin Account'}
          </button>
        </form>

        {/* Extra links */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-[#6B7280] text-sm">
            Already have an account?{' '}
            <Link to="/admin-login" className="text-[#5E5CE6] font-semibold hover:underline">
              Login here
            </Link>
          </p>
          <p className="text-gray-500 text-sm">
            Student?{' '}
            <Link to="/signup" className="text-blue-400 hover:underline">
              Register as Student
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminSignup;
