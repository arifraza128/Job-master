/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_CONFIG } from '../config/api';

interface User {
  emailVerified: any;
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  department?: string;
  studentId?: string;
  facultyId?: string;
  phone?: string;
  profilePicture?: string;
  createdAt: Date;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Internship' | 'Part-time';
  remote: boolean;
  skills: string[];
  deadline: string;
  applyLink: string;
  description: string;
  requirements?: string;
  benefits?: string;
  salary?: {
    currency: string;
    period: string;
  };
  experience?: string;
  category?: string;
  tags?: string[];
  postedBy?: {
    name: string;
    department: string;
  };
  postedAt?: Date;
  createdAt?: string;
  updatedAt?: string;
}

interface Competition {
  id: string;
  title: string;
  type: 'hackathon' | 'ideathon' | 'competition';
  organizingBy: string;
  deadline: string;
  maxParticipants: string;
  prizePool: string;
  description: string;
  registrationLink: string;
  postedBy?: string;
  postedAt?: Date;
}

interface Certification {
  id: string;
  title: string;
  provider: string;
  type: 'technical' | 'professional' | 'academic' | 'industry' | 'skill-based';
  duration: string;
  cost: string;
  description: string;
  applicationLink: string;
  postedBy?: string;
  postedAt?: Date;
}

interface Event {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  organizer: string;
  category: 'workshop' | 'seminar' | 'conference' | 'meetup' | 'webinar' | 'other';
  likes: number;
  likedBy: string[];
  postedBy: string;
  postedAt: Date;
}

interface Notification {
  id: string;
  type: 'job_match' | 'new_posting' | 'application_update' | 'system';
  title: string;
  message: string;
  jobId?: string;
  isRead: boolean;
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: 'student' | 'admin') => Promise<{ success: boolean; error?: string }>;
  signup: (userData: SignupData) => Promise<{ success: boolean; error?: string }>;
  adminSignup: (adminData: AdminSignupData) => Promise<{ success: boolean; error?: string }>;
  verifyOTP: (email: string, otp: string) => Promise<{ success: boolean; error?: string; user?: User; token?: string }>;
  logout: () => void;
  updateProfile: (profileData: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  savedJobs: any[];
  appliedJobs: any[];
  fetchSavedJobs: () => Promise<void>;
  fetchAppliedJobs: () => Promise<void>;
  applyToJob: (jobId: string) => Promise<{ success: boolean; error?: string }>;
  removeAppliedJob: (appliedJobId: string) => Promise<{ success: boolean; error?: string }>;
  // Loading states
  isLoading: boolean;
  isJobsLoading: boolean;
  isCompetitionsLoading: boolean;
  isCertificationsLoading: boolean;
  isNotificationsLoading: boolean;
  isSettingsLoading: boolean;
  toggleSavedJob: (jobId: string) => Promise<void>;
  removeSavedJob: (savedJobId: string) => Promise<void>;
  updateSavedJob: (savedJobId: string, data: any) => Promise<{ success: boolean; error?: string }>;
  notifications: Notification[];
  unreadNotifications: Notification[];
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  addNotification: (notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) => Promise<void>;
  removeNotification: (notificationId: string) => Promise<void>;
  fetchNotifications: () => Promise<void>;
  testNotification: () => Promise<void>;
  userSettings: any;
  fetchUserSettings: () => Promise<void>;
  updateUserSettings: (settings: any) => Promise<{ success: boolean; error?: string }>;
  updateSettingSection: (section: string, data: any) => Promise<{ success: boolean; error?: string }>;
  resetUserSettings: () => Promise<{ success: boolean; error?: string }>;
  jobPreferences: any;
  updateJobPreferences: (preferences: any) => Promise<{ success: boolean; error?: string }>;
  jobs: Job[];
  fetchJobs: () => Promise<void>;
  addJob: (job: Omit<Job, 'id' | 'postedBy' | 'postedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateJob: (jobId: string, updatedJob: Partial<Job>) => Promise<{ success: boolean; error?: string }>;
  deleteJob: (jobId: string) => Promise<{ success: boolean; error?: string }>;
  competitions: Competition[];
  fetchCompetitions: () => Promise<void>;
  addCompetition: (competition: Omit<Competition, 'id' | 'postedBy' | 'postedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateCompetition: (competitionId: string, updatedCompetition: Partial<Competition>) => Promise<{ success: boolean; error?: string }>;
  deleteCompetition: (competitionId: string) => Promise<{ success: boolean; error?: string }>;
  certifications: Certification[];
  fetchCertifications: () => Promise<void>;
  addCertification: (certification: Omit<Certification, 'id' | 'postedBy' | 'postedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateCertification: (certificationId: string, updatedCertification: Partial<Certification>) => Promise<{ success: boolean; error?: string }>;
  deleteCertification: (certificationId: string) => Promise<{ success: boolean; error?: string }>;
  events: Event[];
  fetchEvents: () => Promise<void>;
  addEvent: (event: Omit<Event, 'id' | 'likes' | 'likedBy' | 'postedBy' | 'postedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateEvent: (eventId: string, updatedEvent: Partial<Event>) => Promise<{ success: boolean; error?: string }>;
  deleteEvent: (eventId: string) => Promise<{ success: boolean; error?: string }>;
  likeEvent: (eventId: string) => Promise<{ success: boolean; error?: string }>;
  isEventsLoading: boolean;
}

interface SignupData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  department?: string;
  studentId?: string;
}

interface AdminSignupData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  department: string;
  facultyId: string;
  adminCode: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API base URL
const API_BASE_URL = API_CONFIG.BASE_URL;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    // Initialize user from localStorage immediately to prevent redirect
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && parsedUser.email) {
          console.log('🚀 Initializing user from localStorage on mount');
          return parsedUser;
        }
      }
    } catch (error) {
      console.error('❌ Error initializing user from localStorage:', error);
    }
    return null;
  });
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userSettings, setUserSettings] = useState<any>(null);
  const [jobPreferences, setJobPreferences] = useState<any>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isJobsLoading, setIsJobsLoading] = useState(false);
  const [isCompetitionsLoading, setIsCompetitionsLoading] = useState(false);
  const [isCertificationsLoading, setIsCertificationsLoading] = useState(false);
  const [isEventsLoading, setIsEventsLoading] = useState(false);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(false);
  const [isSettingsLoading, setIsSettingsLoading] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const restoreSession = async () => {
      console.log('🔄 Starting session restoration...');
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      console.log('🔍 Found token:', !!token, 'Found user:', !!savedUser);

      // Check if token is expired before making API calls
      if (token) {
        try {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          
          // Check JWT expiration
          if (tokenPayload.exp && tokenPayload.exp < currentTime) {
            console.log('❌ JWT token expired, clearing session');
            localStorage.removeItem('token');
            localStorage.removeItem('tokenData');
            localStorage.removeItem('user');
            setUser(null);
            setIsLoading(false);
            return;
          }
          
          // Check 24-hour expiry
          const tokenCreatedAt = getTokenCreationTime();
          if (tokenCreatedAt) {
            const twentyFourHoursInMs = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
            const tokenAge = Date.now() - tokenCreatedAt;
            
            if (tokenAge > twentyFourHoursInMs) {
              console.log('❌ Token expired after 24 hours, clearing session');
              localStorage.removeItem('token');
              localStorage.removeItem('tokenData');
              localStorage.removeItem('user');
              setUser(null);
              setIsLoading(false);
              return;
            }
          }
        } catch (error) {
          console.error('❌ Error parsing token:', error);
          // If token is malformed, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('tokenData');
          localStorage.removeItem('user');
          setUser(null);
          setIsLoading(false);
          return;
        }
      }

      // Helper function to safely parse and validate user data
      const parseAndValidateUser = (userData: string) => {
        try {
          const parsedUser = JSON.parse(userData);
          if (parsedUser && parsedUser.id && parsedUser.email && parsedUser.role) {
            return parsedUser;
          }
          return null;
        } catch (error) {
          console.error('❌ Error parsing user data:', error);
          return null;
        }
      };

      // Helper function to restore user from localStorage
      const restoreFromLocalStorage = (userData: string) => {
        const parsedUser = parseAndValidateUser(userData);
        if (parsedUser) {
          console.log('✅ Restoring user from localStorage');
          setUser(parsedUser);
          return true;
        }
        // If parsing fails, try to create a minimal user object to prevent logout
        try {
          const fallbackUser = JSON.parse(userData);
          if (fallbackUser && fallbackUser.email) {
            console.log('⚠️ Using fallback user data from localStorage');
            setUser(fallbackUser);
            return true;
          }
        } catch (e) {
          console.error('❌ Complete localStorage corruption');
        }
        return false;
      };

      // If we have both token and user, try to verify with backend
      if (token && savedUser) {
        try {
          console.log('🔐 Verifying token with backend...');
          // Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          console.log('📡 Auth verification response status:', response.status);

          if (response.ok) {
            const data = await response.json();
            console.log('✅ Token verified, restoring user session');
            console.log('👤 User data:', data.user);

            // Validate user data structure from backend
            if (data.user && data.user.id && data.user.email && data.user.role) {
              setUser(data.user);
              // Update localStorage with fresh user data
              localStorage.setItem('user', JSON.stringify(data.user));
              console.log('✅ User session fully restored from backend');
            } else {
              console.warn('⚠️ Invalid backend user data, falling back to localStorage');
              // Fall back to localStorage instead of clearing
              if (!restoreFromLocalStorage(savedUser)) {
                console.error('❌ Both backend and localStorage failed, but keeping user logged in to prevent unexpected logout');
                // Don't set user to null - keep them logged in
                // The user can manually logout if needed
              }
            }
          } else {
            console.log('❌ Token verification failed, status:', response.status);

            // Only clear session for token expiration (401)
            // For all other errors, use localStorage fallback
            if (response.status === 401) {
              console.log('❌ Token expired, clearing session');
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setUser(null);
            } else {
              console.log('🔄 Backend issue (not token expiration), using localStorage fallback');
              if (!restoreFromLocalStorage(savedUser)) {
                console.error('❌ localStorage also failed, but keeping user logged in to prevent unexpected logout');
                // Don't set user to null - keep them logged in
                // The user can manually logout if needed
              }
            }
          }
        } catch (error) {
          console.error('❌ Network error during token verification:', error);
          // On any network error, use localStorage fallback
          console.log('🔄 Network error, using localStorage fallback');
          if (!restoreFromLocalStorage(savedUser)) {
            console.error('❌ localStorage also failed, but keeping user logged in to prevent unexpected logout');
            // Don't set user to null - keep them logged in
            // The user can manually logout if needed
          }
        }
      } else if (savedUser) {
        // Fallback: try to restore from localStorage if no token
        console.log('🔄 No token found, trying to restore from localStorage...');
        if (!restoreFromLocalStorage(savedUser)) {
          console.error('❌ Invalid localStorage data, but keeping user logged in to prevent unexpected logout');
          // Don't set user to null - keep them logged in
          // The user can manually logout if needed
        }
      } else {
        console.log('🔍 No saved session found');
        setUser(null);
      }

      console.log('✅ Session restoration completed');

      // Ensure minimum loading time to prevent flashing
      setTimeout(() => {
        setIsLoading(false);
      }, 100);
    };

    // Add error handling to ensure loading is always set to false
    restoreSession().catch((error) => {
      console.error('❌ Session restoration failed:', error);
      setIsLoading(false);
    });
  }, []);

  // Fetch jobs from backend
  const fetchJobs = useCallback(async () => {
    try {
      console.log('🔄 Fetching jobs from backend...');
      setIsJobsLoading(true);
      const response = await fetch(`${API_BASE_URL}/jobs`);
      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('📊 Jobs data received:', data);

        if (data.success) {
          console.log(`✅ Setting ${data.data.length} jobs`);
          console.log('📊 Sample job data:', data.data[0]);
          // Transform _id to id for frontend compatibility
          const transformedJobs = data.data.map((job: any) => ({
            ...job,
            id: job._id || job.id
          }));
          setJobs(transformedJobs);
        } else {
          console.error('❌ API returned success: false');
        }
      } else {
        console.error('❌ Failed to fetch jobs:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('❌ Error fetching jobs:', error);
    } finally {
      setIsJobsLoading(false);
    }
  }, []);

  // Fetch jobs on mount and when user changes
  useEffect(() => {
    if (user && !isLoading) {
      console.log('👤 User logged in, fetching jobs, competitions, certifications, and events...');
      fetchJobs();
      fetchCompetitions();
      fetchCertifications();
      fetchEvents();
    } else if (!user && !isLoading) {
      console.log('👤 No user, clearing data...');
      setJobs([]);
      setCompetitions([]);
      setCertifications([]);
      setEvents([]);
    }
  }, [user, isLoading]);

  // Periodic token validation check
  useEffect(() => {
    if (!user || isLoading) return;

    const checkTokenValidity = () => {
      const token = localStorage.getItem('token');
      if (token) {
        // Check 24-hour expiry first
        const tokenCreatedAt = getTokenCreationTime();
        if (tokenCreatedAt) {
          const currentTime = Date.now();
          const twentyFourHoursInMs = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
          const tokenAge = currentTime - tokenCreatedAt;
          
          if (tokenAge > twentyFourHoursInMs) {
            console.log('⏰ Token expired after 24 hours during session, logging out user');
            logout();
            return;
          }
        }
        
        // Check JWT expiration
        if (isTokenExpired(token)) {
          console.log('⏰ JWT token expired during session, logging out user');
          logout();
        }
      }
    };

    // Check token validity every 5 minutes
    const interval = setInterval(checkTokenValidity, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user, isLoading]);

  // Computed property for unread notifications
  const unreadNotifications = notifications.filter(notification => !notification.isRead);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): { isValid: boolean; error?: string } => {
    if (password.length < 6) {
      return { isValid: false, error: 'Password must be at least 6 characters long' };
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return { isValid: false, error: 'Password must contain at least one lowercase letter' };
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return { isValid: false, error: 'Password must contain at least one uppercase letter' };
    }
    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, error: 'Password must contain at least one number' };
    }
    return { isValid: true };
  };

  // Helper function to check if token is expired
  const isTokenExpired = (token: string): boolean => {
    try {
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      // Check JWT expiration
      if (tokenPayload.exp && tokenPayload.exp < currentTime) {
        return true;
      }
      
      // Check 24-hour expiry from token creation time
      const tokenCreatedAt = tokenPayload.iat || tokenPayload.createdAt;
      if (tokenCreatedAt) {
        const twentyFourHoursInSeconds = 24 * 60 * 60; // 24 hours
        const tokenAge = currentTime - tokenCreatedAt;
        if (tokenAge > twentyFourHoursInSeconds) {
          console.log('⏰ Token expired after 24 hours');
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('❌ Error parsing token:', error);
      return true; // Consider malformed tokens as expired
    }
  };

  // Helper function to store token with creation time
  const storeTokenWithTimestamp = (token: string) => {
    const tokenData = {
      token,
      createdAt: Date.now()
    };
    localStorage.setItem('token', token);
    localStorage.setItem('tokenData', JSON.stringify(tokenData));
    console.log('💾 Token stored with timestamp');
  };

  // Helper function to get token creation time
  const getTokenCreationTime = (): number | null => {
    try {
      const tokenData = localStorage.getItem('tokenData');
      if (tokenData) {
        const parsed = JSON.parse(tokenData);
        return parsed.createdAt;
      }
    } catch (error) {
      console.error('❌ Error parsing token data:', error);
    }
    return null;
  };

  // Helper function to validate token before API calls
  const validateToken = (): boolean => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('❌ No token found');
      return false;
    }

    // Check if token is older than 24 hours
    const tokenCreatedAt = getTokenCreationTime();
    if (tokenCreatedAt) {
      const currentTime = Date.now();
      const twentyFourHoursInMs = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
      const tokenAge = currentTime - tokenCreatedAt;
      
      if (tokenAge > twentyFourHoursInMs) {
        console.log('⏰ Token expired after 24 hours, logging out user');
        logout();
        return false;
      }
    }

    if (isTokenExpired(token)) {
      console.log('❌ Token expired, logging out user');
      logout();
      return false;
    }

    return true;
  };

  const login = async (email: string, password: string, role: 'student' | 'admin'): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    try {
      // Validate inputs
      if (!email || !password) {
        return { success: false, error: 'Email and password are required' };
      }

      if (!validateEmail(email)) {
        return { success: false, error: 'Please enter a valid email address' };
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, expectedRole: role }),
      });

      const data = await response.json();

      if (data.success) {
        console.log('✅ Login successful, persisting session...');
        setUser(data.user);
        // Store token with timestamp and user in localStorage
        storeTokenWithTimestamp(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('💾 Session persisted to localStorage');
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }

    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: SignupData): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    try {
      // Validate inputs
      if (!userData.name || !userData.email || !userData.password || !userData.confirmPassword) {
        return { success: false, error: 'All fields are required' };
      }

      if (!validateEmail(userData.email)) {
        return { success: false, error: 'Please enter a valid email address' };
      }

      const passwordValidation = validatePassword(userData.password);
      if (!passwordValidation.isValid) {
        return { success: false, error: passwordValidation.error };
      }

      if (userData.password !== userData.confirmPassword) {
        return { success: false, error: 'Passwords do not match' };
      }

      const response = await fetch(`${API_BASE_URL}/auth/student/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          password: userData.password,
          department: userData.department,
          studentId: userData.studentId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        // Store token and user in localStorage
        storeTokenWithTimestamp(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }

    } catch {
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const adminSignup = async (adminData: AdminSignupData): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    try {
      // Validate inputs
      if (!adminData.name || !adminData.email || !adminData.password || !adminData.confirmPassword || !adminData.department || !adminData.facultyId || !adminData.adminCode) {
        return { success: false, error: 'All fields are required' };
      }

      if (!validateEmail(adminData.email)) {
        return { success: false, error: 'Please enter a valid email address' };
      }

      const passwordValidation = validatePassword(adminData.password);
      if (!passwordValidation.isValid) {
        return { success: false, error: passwordValidation.error };
      }

      if (adminData.password !== adminData.confirmPassword) {
        return { success: false, error: 'Passwords do not match' };
      }

      const response = await fetch(`${API_BASE_URL}/auth/admin/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: adminData.name,
          email: adminData.email,
          password: adminData.password,
          department: adminData.department,
          facultyId: adminData.facultyId,
          adminCode: adminData.adminCode,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        // Store token and user in localStorage
        storeTokenWithTimestamp(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }

    } catch {
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async (email: string, otp: string): Promise<{ success: boolean; error?: string; user?: User; token?: string }> => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        // const response = await fetch('https://dp-1-1.onrender.com/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (data.success) {
        console.log('✅ OTP verification successful, updating user state...');
        setUser(data.user);
        // Store token and user in localStorage
        storeTokenWithTimestamp(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return { success: true, user: data.user, token: data.token };
      } else {
        return { success: false, error: data.error };
      }

    } catch (error) {
      console.error('OTP verification error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setSavedJobs([]);
    setNotifications([]);
    setUserSettings(null);
    localStorage.removeItem('user');
    localStorage.removeItem('savedJobs');
    localStorage.removeItem('notifications');
    localStorage.removeItem('token');
    localStorage.removeItem('tokenData');
    console.log('🚪 User logged out, all data cleared');
  };

  const updateProfile = async (profileData: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (data.success) {
        // Update the user state with new profile data
        setUser(prevUser => prevUser ? { ...prevUser, ...data.user } : null);

        // Update localStorage
        localStorage.setItem('user', JSON.stringify(data.user));

        return { success: true };
      } else {
        return { success: false, error: data.error };
      }

    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  // Settings management functions
  const fetchUserSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/settings`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUserSettings(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching user settings:', error);
    }
  };

  const updateUserSettings = async (settings: any): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (data.success) {
        setUserSettings(data.data);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Job preferences management functions
  const fetchJobPreferences = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/job-preferences`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setJobPreferences(data.data.jobPreferences);
        }
      }
    } catch (error) {
      console.error('Error fetching job preferences:', error);
    }
  };

  const updateJobPreferences = async (preferences: any): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/job-preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(preferences),
      });

      const data = await response.json();

      if (data.success) {
        setJobPreferences(data.data.jobPreferences);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Saved jobs management functions
  const fetchSavedJobs = async () => {
    try {
      if (!validateToken()) return;
      const token = localStorage.getItem('token');

      console.log('🔍 fetchSavedJobs: Fetching saved jobs...');
      const response = await fetch(`${API_BASE_URL}/saved-jobs`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('🔍 fetchSavedJobs: Response data:', data);

        if (data.success) {
          // Transform the data to match frontend expectations
          const transformedSavedJobs = data.data.map((savedJob: any) => ({
            id: savedJob._id || savedJob.id,
            jobId: savedJob.job._id || savedJob.job.id,
            job: savedJob.job,
            notes: savedJob.notes,
            priority: savedJob.priority,
            applied: savedJob.applied,
            appliedAt: savedJob.appliedAt,
            applicationStatus: savedJob.applicationStatus,
            savedAt: savedJob.savedAt
          }));

          console.log('🔍 fetchSavedJobs: Transformed saved jobs:', transformedSavedJobs);
          console.log('🔍 fetchSavedJobs: Setting savedJobs state with length:', transformedSavedJobs.length);
          setSavedJobs(transformedSavedJobs);
        }
      } else {
        console.error('🔍 fetchSavedJobs: Response not ok:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  };

  const toggleSavedJob = async (jobId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      console.log('🔍 toggleSavedJob: Called with jobId:', jobId);
      console.log('🔍 toggleSavedJob: Current savedJobs:', savedJobs);

      // Check if job is already saved
      const isAlreadySaved = savedJobs.some(savedJob => savedJob.jobId === jobId);
      console.log('🔍 toggleSavedJob: Is already saved?', isAlreadySaved);

      if (isAlreadySaved) {
        // Remove from saved jobs
        console.log('🔍 toggleSavedJob: Removing job from saved jobs...');
        const savedJob = savedJobs.find(savedJob => savedJob.jobId === jobId);
        console.log('🔍 toggleSavedJob: Found saved job to remove:', savedJob);

        if (savedJob) {
          const response = await fetch(`${API_BASE_URL}/saved-jobs/${savedJob.id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          console.log('🔍 toggleSavedJob: Delete response status:', response.status);
          if (response.ok) {
            console.log('🔍 toggleSavedJob: Successfully deleted, refreshing saved jobs...');
            await fetchSavedJobs();
          } else {
            console.error('🔍 toggleSavedJob: Failed to delete saved job');
          }
        }
      } else {
        // Add to saved jobs
        console.log('🔍 toggleSavedJob: Adding job to saved jobs...');
        const response = await fetch(`${API_BASE_URL}/saved-jobs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ jobId }),
        });

        console.log('🔍 toggleSavedJob: Add response status:', response.status);
        if (response.ok) {
          console.log('🔍 toggleSavedJob: Successfully added, refreshing saved jobs...');
          await fetchSavedJobs();
        } else {
          console.error('🔍 toggleSavedJob: Failed to add saved job');
        }
      }
    } catch (error) {
      console.error('Error toggling saved job:', error);
    }
  };

  const removeSavedJob = async (savedJobId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      console.log('🔍 removeSavedJob: Removing saved job with ID:', savedJobId);
      const response = await fetch(`${API_BASE_URL}/saved-jobs/${savedJobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('🔍 removeSavedJob: Response status:', response.status);
      if (response.ok) {
        console.log('🔍 removeSavedJob: Successfully removed, refreshing saved jobs...');
        await fetchSavedJobs();
      } else {
        console.error('🔍 removeSavedJob: Failed to remove saved job');
      }
    } catch (error) {
      console.error('Error removing saved job:', error);
    }
  };

  const updateSavedJob = async (savedJobId: string, data: any): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/saved-jobs/${savedJobId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (responseData.success) {
        // Refresh saved jobs from backend
        await fetchSavedJobs();
        return { success: true };
      } else {
        return { success: false, error: responseData.error };
      }
    } catch (error) {
      console.error('Error updating saved job:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Applied jobs management functions
  const fetchAppliedJobs = async () => {
    try {
      if (!validateToken()) return;
      const token = localStorage.getItem('token');

      console.log('🔍 fetchAppliedJobs: Fetching applied jobs...');
      const response = await fetch(`${API_BASE_URL}/applied-jobs`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('🔍 fetchAppliedJobs: Response data:', data);

        if (data.success) {
          // Transform the data to match frontend expectations
          const transformedAppliedJobs = data.data.map((appliedJob: any) => ({
            id: appliedJob._id || appliedJob.id,
            jobId: appliedJob.job._id || appliedJob.job.id,
            job: appliedJob.job,
            notes: appliedJob.notes,
            priority: appliedJob.priority,
            applied: true, // Always true for applied jobs
            appliedAt: appliedJob.appliedAt,
            applicationStatus: appliedJob.applicationStatus
          }));

          console.log('🔍 fetchAppliedJobs: Transformed applied jobs:', transformedAppliedJobs);
          setAppliedJobs(transformedAppliedJobs);
        }
      } else {
        console.error('🔍 fetchAppliedJobs: Response not ok:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching applied jobs:', error);
    }
  };

  const applyToJob = async (jobId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      // Create a new applied job
      const response = await fetch(`${API_BASE_URL}/applied-jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          jobId,
          applicationStatus: 'submitted'
        }),
      });

      const responseData = await response.json();

      if (responseData.success) {
        // Refresh applied jobs from backend
        await fetchAppliedJobs();
        return { success: true };
      } else {
        return { success: false, error: responseData.error };
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const removeAppliedJob = async (appliedJobId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/applied-jobs/${appliedJobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const responseData = await response.json();

      if (responseData.success) {
        // Refresh applied jobs from backend
        await fetchAppliedJobs();
        return { success: true };
      } else {
        return { success: false, error: responseData.error };
      }
    } catch (error) {
      console.error('Error removing applied job:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      setIsNotificationsLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Transform _id to id for frontend compatibility
          const transformedNotifications = data.data.map((notification: any) => ({
            ...notification,
            id: notification._id || notification.id,
            createdAt: new Date(notification.createdAt)
          }));
          setNotifications(transformedNotifications);
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsNotificationsLoading(false);
    }
  };

  // Fetch notifications on mount and when user changes
  useEffect(() => {
    if (user && !isLoading) {
      fetchNotifications();
    } else if (!user && !isLoading) {
      setNotifications([]);
    }
  }, [user, isLoading]);

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    if (!user || isLoading) return;

    const pollNotifications = async () => {
      const previousCount = notifications.length;
      await fetchNotifications();

      // Check for new notifications and show toasts
      if (notifications.length > previousCount) {
        const newNotifications = notifications.slice(previousCount);
        newNotifications.forEach(notification => {
          if (!notification.isRead) {
            // Import toast dynamically to avoid circular dependency
            import('react-hot-toast').then(({ default: toast }) => {
              toast.success(`${notification.title}: ${notification.message}`, {
                duration: 5000,
              });
            });
          }
        });
      }
    };

    // Initial fetch
    pollNotifications();

    // Set up polling interval
    const interval = setInterval(pollNotifications, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [user, isLoading, notifications.length]);

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Update local state
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === notificationId
              ? { ...notification, isRead: true }
              : notification
          )
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Update local state
        setNotifications(prev =>
          prev.map(notification => ({ ...notification, isRead: true }))
        );
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const clearAllNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications/clear-all`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Clear local state
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error clearing all notifications:', error);
    }
  };

  const addNotification = async (notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(notification),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Refresh notifications from backend
          await fetchNotifications();
        }
      }
    } catch (error) {
      console.error('Error adding notification:', error);
    }
  };

  const removeNotification = async (notificationId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Update local state
        setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
      }
    } catch (error) {
      console.error('Error removing notification:', error);
    }
  };

  // Test notification function
  const testNotification = async () => {
    try {
      await addNotification({
        type: 'system',
        title: 'Test Notification',
        message: 'This is a test notification to verify the system is working!',
      });
    } catch (error) {
      console.error('Error creating test notification:', error);
    }
  };

  // Job matching and notification functions
  const createJobNotifications = async (newJob: any) => {
    try {
      console.log('🔔 Creating notifications for new job:', newJob);

      // Get all users to check for matches
      const response = await fetch(`${API_BASE_URL}/users/preferences`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        console.error('❌ Failed to fetch user preferences');
        return;
      }

      const data = await response.json();
      if (!data.success) {
        console.error('❌ Failed to get user preferences:', data.error);
        return;
      }

      const users = data.data;
      console.log('👥 Found users to check for matches:', users.length);

      // Check each user's preferences against the new job
      for (const user of users) {
        if (user.role === 'student' && user.jobPreferences) {
          const isMatch = checkJobMatch(newJob, user.jobPreferences);

          if (isMatch) {
            console.log('🎯 Job matches user preferences:', user.email);

            // Create notification for this user
            await createNotificationForUser(user._id, {
              type: 'job_match',
              title: 'New Job Match Found!',
              message: `A new ${newJob.title} position at ${newJob.company} matches your preferences.`,
              jobId: newJob._id || newJob.id
            });
          }
        }
      }

      // Also create general "new posting" notifications for all students
      await createGeneralJobNotification(newJob);

    } catch (error) {
      console.error('❌ Error creating job notifications:', error);
    }
  };

  const checkJobMatch = (job: any, preferences: any): boolean => {
    if (!preferences) return false;

    // Check job type preference
    if (preferences.preferredJobTypes && preferences.preferredJobTypes.length > 0) {
      if (!preferences.preferredJobTypes.includes(job.type)) {
        return false;
      }
    }

    // Check job title preference (most important)
    if (preferences.preferredJobTitles && preferences.preferredJobTitles.length > 0) {
      const jobTitle = job.title.toLowerCase();
      const hasTitleMatch = preferences.preferredJobTitles.some((prefTitle: string) =>
        jobTitle.includes(prefTitle.toLowerCase())
      );

      if (!hasTitleMatch) {
        return false;
      }
    }

    // Check location preference
    if (preferences.preferredLocations && preferences.preferredLocations.length > 0) {
      const jobLocation = job.location.toLowerCase();
      const hasLocationMatch = preferences.preferredLocations.some((prefLocation: string) =>
        jobLocation.includes(prefLocation.toLowerCase()) ||
        prefLocation.toLowerCase().includes(jobLocation)
      );

      if (!hasLocationMatch && !job.remote) {
        return false;
      }
    }

    // Check remote preference
    if (preferences.remotePreference === 'remote' && !job.remote) {
      return false;
    }
    if (preferences.remotePreference === 'onsite' && job.remote) {
      return false;
    }

    // Check skills preference
    if (preferences.skillPreferences && preferences.skillPreferences.length > 0) {
      const jobSkills = job.skills.map((skill: string) => skill.toLowerCase());
      const hasSkillMatch = preferences.skillPreferences.some((prefSkill: string) =>
        jobSkills.some((jobSkill: string) =>
          jobSkill.includes(prefSkill.toLowerCase()) ||
          prefSkill.toLowerCase().includes(jobSkill)
        )
      );

      if (!hasSkillMatch) {
        return false;
      }
    }

    return true;
  };

  const createNotificationForUser = async (userId: string, notificationData: any) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          ...notificationData,
          userId: userId
        }),
      });

      if (response.ok) {
        console.log('✅ Notification created for user:', userId);
      } else {
        console.error('❌ Failed to create notification for user:', userId);
      }
    } catch (error) {
      console.error('❌ Error creating notification for user:', error);
    }
  };

  const createGeneralJobNotification = async (newJob: any) => {
    try {
      // Get all students
      const response = await fetch(`${API_BASE_URL}/users/students`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) return;

      const data = await response.json();
      if (!data.success) return;

      const students = data.data;

      // Create general notification for all students
      for (const student of students) {
        await createNotificationForUser(student._id, {
          type: 'new_posting',
          title: 'New Job Posted',
          message: `A new ${newJob.title} position at ${newJob.company} has been posted.`,
          jobId: newJob._id || newJob.id
        });
      }
    } catch (error) {
      console.error('❌ Error creating general job notification:', error);
    }
  };

  // Job management functions
  const addJob = async (jobData: Omit<Job, 'id' | 'postedBy' | 'postedAt'>): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🔐 Adding job with data:', jobData);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('📡 Sending POST request to:', `${API_BASE_URL}/jobs`);
      const response = await fetch(`${API_BASE_URL}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(jobData),
      });

      console.log('📡 Response status:', response.status);
      const data = await response.json();
      console.log('📡 Response data:', data);
      console.log('📡 Full response:', JSON.stringify(data, null, 2));

      if (data.success) {
        console.log('✅ Job added successfully, refreshing jobs...');
        // Refresh jobs from backend
        await fetchJobs();

        // Create notifications for matching users
        await createJobNotifications(data.data);

        return { success: true };
      } else {
        console.error('❌ Failed to add job:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error adding job:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const updateJob = async (jobId: string, updatedJob: Partial<Job>): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updatedJob),
      });

      const data = await response.json();

      if (data.success) {
        // Refresh jobs from backend
        await fetchJobs();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const deleteJob = async (jobId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🗑️ deleteJob called with jobId:', jobId);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('🗑️ Sending DELETE request to:', `${API_BASE_URL}/jobs/${jobId}`);
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('🗑️ Delete response status:', response.status);
      const data = await response.json();
      console.log('🗑️ Delete response data:', data);

      if (data.success) {
        console.log('✅ Delete successful, refreshing jobs...');
        // Refresh jobs from backend
        await fetchJobs();
        return { success: true };
      } else {
        console.error('❌ Delete failed:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Delete error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Competition management functions
  const fetchCompetitions = useCallback(async () => {
    try {
      console.log('🔄 Fetching competitions from backend...');
      setIsCompetitionsLoading(true);
      console.log('🔄 API URL:', `${API_BASE_URL}/competitions`);
      const response = await fetch(`${API_BASE_URL}/competitions`);
      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('📊 Competitions data received:', data);
        console.log('📊 Full response data:', JSON.stringify(data, null, 2));

        if (data.success) {
          console.log(`✅ Setting ${data.data.length} competitions`);
          if (data.data.length > 0) {
            console.log('📊 Sample competition data:', data.data[0]);
          } else {
            console.log('📊 No competitions found in response');
          }
          // Transform _id to id for frontend compatibility
          const transformedCompetitions = data.data.map((competition: any) => ({
            ...competition,
            id: competition._id || competition.id
          }));
          setCompetitions(transformedCompetitions);
        } else {
          console.error('❌ API returned success: false');
          console.error('❌ API error details:', data);
        }
      } else {
        console.error('❌ Failed to fetch competitions:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('❌ Error response body:', errorText);
      }
    } catch (error) {
      console.error('❌ Error fetching competitions:', error);
    } finally {
      setIsCompetitionsLoading(false);
    }
  }, []);

  const addCompetition = async (competitionData: Omit<Competition, 'id' | 'postedBy' | 'postedAt'>): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🔐 Adding competition with data:', competitionData);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('📡 Sending POST request to:', `${API_BASE_URL}/competitions`);
      const response = await fetch(`${API_BASE_URL}/competitions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(competitionData),
      });

      console.log('📡 Response status:', response.status);
      const data = await response.json();
      console.log('📡 Response data:', data);

      if (data.success) {
        console.log('✅ Competition added successfully, refreshing competitions...');
        await fetchCompetitions();
        return { success: true };
      } else {
        console.error('❌ Failed to add competition:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error adding competition:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const updateCompetition = async (competitionId: string, updatedCompetition: Partial<Competition>): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/competitions/${competitionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updatedCompetition),
      });

      const data = await response.json();

      if (data.success) {
        await fetchCompetitions();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const deleteCompetition = async (competitionId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🗑️ deleteCompetition called with competitionId:', competitionId);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('🗑️ Sending DELETE request to:', `${API_BASE_URL}/competitions/${competitionId}`);
      const response = await fetch(`${API_BASE_URL}/competitions/${competitionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('🗑️ Delete response status:', response.status);
      const data = await response.json();
      console.log('🗑️ Delete response data:', data);

      if (data.success) {
        console.log('✅ Competition deleted successfully, refreshing competitions...');
        await fetchCompetitions();
        return { success: true };
      } else {
        console.error('❌ Delete failed:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error deleting competition:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Certification management functions
  const fetchCertifications = useCallback(async () => {
    try {
      console.log('🔄 Fetching certifications from backend...');
      setIsCertificationsLoading(true);
      const response = await fetch(`${API_BASE_URL}/certifications`);
      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('📊 Certifications data received:', data);

        if (data.success) {
          console.log(`✅ Setting ${data.data.length} certifications`);
          setCertifications(data.data);
        }
      } else {
        console.error('❌ Failed to fetch certifications:', response.status);
      }
    } catch (error) {
      console.error('❌ Error fetching certifications:', error);
    } finally {
      setIsCertificationsLoading(false);
    }
  }, []);

  const addCertification = async (certificationData: Omit<Certification, 'id' | 'postedBy' | 'postedAt'>): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🔐 Adding certification with data:', certificationData);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('📡 Sending POST request to:', `${API_BASE_URL}/certifications`);
      const response = await fetch(`${API_BASE_URL}/certifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(certificationData),
      });

      console.log('📡 Response status:', response.status);
      const data = await response.json();
      console.log('📡 Response data:', data);

      if (data.success) {
        console.log('✅ Certification added successfully, refreshing certifications...');
        await fetchCertifications();
        return { success: true };
      } else {
        console.error('❌ Failed to add certification:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error adding certification:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const updateCertification = async (certificationId: string, updatedCertification: Partial<Certification>): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/certifications/${certificationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updatedCertification),
      });

      const data = await response.json();

      if (data.success) {
        await fetchCertifications();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const deleteCertification = async (certificationId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🗑️ deleteCertification called with certificationId:', certificationId);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('🗑️ Sending DELETE request to:', `${API_BASE_URL}/certifications/${certificationId}`);
      const response = await fetch(`${API_BASE_URL}/certifications/${certificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('🗑️ Delete response status:', response.status);
      const data = await response.json();
      console.log('🗑️ Delete response data:', data);

      if (data.success) {
        console.log('✅ Certification deleted successfully, refreshing certifications...');
        await fetchCertifications();
        return { success: true };
      } else {
        console.error('❌ Delete failed:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error deleting certification:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Event management functions
  const fetchEvents = useCallback(async () => {
    try {
      console.log('🔄 Fetching events from backend...');
      setIsEventsLoading(true);
      const response = await fetch(`${API_BASE_URL}/events`);
      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('📊 Events data received:', data);

        if (data.success) {
          console.log(`✅ Setting ${data.data.length} events`);
          // Transform _id to id for frontend compatibility
          const transformedEvents = data.data.map((event: any) => ({
            ...event,
            id: event._id || event.id,
            postedAt: new Date(event.postedAt)
          }));
          setEvents(transformedEvents);
        } else {
          console.error('❌ API returned success: false');
        }
      } else {
        console.error('❌ Failed to fetch events:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('❌ Error fetching events:', error);
    } finally {
      setIsEventsLoading(false);
    }
  }, []);

  const addEvent = async (eventData: Omit<Event, 'id' | 'likes' | 'likedBy' | 'postedBy' | 'postedAt'>): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🔐 Adding event with data:', eventData);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('📡 Sending POST request to:', `${API_BASE_URL}/events`);
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(eventData),
      });

      console.log('📡 Response status:', response.status);
      const data = await response.json();
      console.log('📡 Response data:', data);

      if (data.success) {
        console.log('✅ Event added successfully, refreshing events...');
        await fetchEvents();
        return { success: true };
      } else {
        console.error('❌ Failed to add event:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error adding event:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const updateEvent = async (eventId: string, updatedEvent: Partial<Event>): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updatedEvent),
      });

      const data = await response.json();

      if (data.success) {
        await fetchEvents();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const deleteEvent = async (eventId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🗑️ deleteEvent called with eventId:', eventId);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        return { success: false, error: 'No authentication token found' };
      }

      console.log('🗑️ Sending DELETE request to:', `${API_BASE_URL}/events/${eventId}`);
      const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('🗑️ Delete response status:', response.status);
      const data = await response.json();
      console.log('🗑️ Delete response data:', data);

      if (data.success) {
        console.log('✅ Event deleted successfully, refreshing events...');
        await fetchEvents();
        return { success: true };
      } else {
        console.error('❌ Delete failed:', data.error);
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error deleting event:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const likeEvent = async (eventId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'No authentication token found' };
      }

      const response = await fetch(`${API_BASE_URL}/events/${eventId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setEvents(prev => prev.map(event => 
          event.id === eventId 
            ? { 
                ...event, 
                likes: data.likes, 
                likedBy: data.likedBy 
              }
            : event
        ));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('❌ Error liking event:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  // Fetch settings on mount and when user changes
  useEffect(() => {
    if (user && !isLoading) {
      fetchUserSettings();
      fetchJobPreferences();
      fetchSavedJobs();
      fetchAppliedJobs();
    } else if (!user && !isLoading) {
      setUserSettings(null);
      setJobPreferences(null);
      setSavedJobs([]);
      setAppliedJobs([]);
    }
  }, [user, isLoading]);

  return (
    <AuthContext.Provider value={{
      user,
      login,
      signup,
      adminSignup,
      verifyOTP,
      logout,
      updateProfile,
      savedJobs,
      appliedJobs,
      toggleSavedJob,
      removeSavedJob,
      fetchAppliedJobs,
      applyToJob,
      removeAppliedJob,
      updateSavedJob: async (savedJobId, data) => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            return { success: false, error: 'No authentication token found' };
          }
          const response = await fetch(`${API_BASE_URL}/saved-jobs/${savedJobId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(data),
          });
          const responseData = await response.json();
          if (responseData.success) {
            // Refresh saved jobs from backend
            await fetchSavedJobs();
            return { success: true };
          } else {
            return { success: false, error: responseData.error };
          }
        } catch (error) {
          console.error('Error updating saved job:', error);
          return { success: false, error: 'An unexpected error occurred' };
        }
      },
      fetchSavedJobs: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) return;
          const response = await fetch(`${API_BASE_URL}/saved-jobs`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              // Transform the data to match frontend expectations
              const transformedSavedJobs = data.data.map((savedJob: any) => ({
                id: savedJob._id || savedJob.id,
                jobId: savedJob.job._id || savedJob.job.id,
                job: savedJob.job,
                notes: savedJob.notes,
                priority: savedJob.priority,
                applied: savedJob.applied,
                appliedAt: savedJob.appliedAt,
                applicationStatus: savedJob.applicationStatus,
                savedAt: savedJob.savedAt
              }));
              setSavedJobs(transformedSavedJobs);
            }
          }
        } catch (error) {
          console.error('Error fetching saved jobs:', error);
        }
      },
      notifications,
      unreadNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      clearAllNotifications,
      addNotification,
      removeNotification,
      fetchNotifications,
      testNotification,
      userSettings,
      fetchUserSettings,
      updateUserSettings,
      jobPreferences,
      updateJobPreferences,
      updateSettingSection: async (section, data) => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            return { success: false, error: 'No authentication token found' };
          }
          const response = await fetch(`${API_BASE_URL}/settings/${section}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(data),
          });
          const responseData = await response.json();
          if (responseData.success) {
            await fetchUserSettings();
            return { success: true };
          } else {
            return { success: false, error: responseData.error };
          }
        } catch (error) {
          console.error('Error updating setting section:', error);
          return { success: false, error: 'An unexpected error occurred' };
        }
      },
      resetUserSettings: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            return { success: false, error: 'No authentication token found' };
          }
          const response = await fetch(`${API_BASE_URL}/settings/reset`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          const data = await response.json();
          if (data.success) {
            setUserSettings(data.data);
            return { success: true };
          } else {
            return { success: false, error: data.error };
          }
        } catch (error) {
          console.error('Error resetting user settings:', error);
          return { success: false, error: 'An unexpected error occurred' };
        }
      },
      jobs,
      fetchJobs,
      addJob,
      updateJob,
      deleteJob,
      competitions,
      fetchCompetitions,
      addCompetition,
      updateCompetition,
      deleteCompetition,
      certifications,
      fetchCertifications,
      addCertification,
      updateCertification,
      deleteCertification,
      events,
      fetchEvents,
      addEvent,
      updateEvent,
      deleteEvent,
      likeEvent,
      isLoading,
      isJobsLoading,
      isCompetitionsLoading,
      isCertificationsLoading,
      isEventsLoading,
      isNotificationsLoading,
      isSettingsLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
