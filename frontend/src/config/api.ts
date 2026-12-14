// API Configuration
export const API_CONFIG = {
  // Base URL for the API
  // BASE_URL: 'https://dp-1-1.onrender.com/api',
  // Local development URL (uncomment for local development)
  BASE_URL: 'http://localhost:5000/api',
  // BASE_URL: '/api',

  // API Endpoints
  ENDPOINTS: {
    // Auth endpoints
    AUTH: {
      STUDENT_LOGIN: '/auth/student/login',
      ADMIN_LOGIN: '/auth/admin/login',
      STUDENT_REGISTER: '/auth/student/register',
      ADMIN_REGISTER: '/auth/admin/register',
      VERIFY_OTP: '/auth/verify-otp',
      RESEND_OTP: '/auth/resend-otp',
      FORGOT_PASSWORD: '/auth/forgot-password',
      VERIFY_RESET_TOKEN: '/auth/verify-reset-token',
      RESET_PASSWORD: '/auth/reset-password',
    },
    // Other endpoints can be added here as needed
  }
};

// Helper function to build full API URLs
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to get auth endpoints
export const getAuthEndpoint = (endpoint: keyof typeof API_CONFIG.ENDPOINTS.AUTH): string => {
  return buildApiUrl(API_CONFIG.ENDPOINTS.AUTH[endpoint]);
};
