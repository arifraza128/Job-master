/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
const API_BASE_URL = 'http://localhost:5000/api';
// const API_BASE_URL = 'https://dp-1-1.onrender.com/api';

// API Response types
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  department: string;
  studentId?: string;
  facultyId?: string;
  createdAt: string;
}

interface Job {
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
  postedBy: string;
  postedAt: string;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  jobId: string;
  isRead: boolean;
  createdAt: string;
}

// Auth API
export const authAPI = {
  // Admin Registration
  registerAdmin: async (data: {
    name: string;
    email: string;
    password: string;
    department: string;
    facultyId: string;
    adminCode: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },

  // Student Registration
  registerStudent: async (data: {
    name: string;
    email: string;
    password: string;
    department: string;
    studentId: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/student/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },

  // Login
  login: async (data: {
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },
};

// Jobs API
export const jobsAPI = {
  // Get all jobs
  getJobs: async (): Promise<ApiResponse<Job[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`);
      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },

  // Add new job
  addJob: async (data: {
    title: string;
    company: string;
    location: string;
    type: Job['type'];
    remote: boolean;
    skills: string[];
    deadline: string;
    applyLink: string;
    description: string;
  }): Promise<ApiResponse<Job>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },

  // Update job
  updateJob: async (id: string, data: Partial<Job>): Promise<ApiResponse<Job>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },

  // Delete job
  deleteJob: async (id: string): Promise<ApiResponse<void>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },
};

// Notifications API
export const notificationsAPI = {
  // Get all notifications
  getNotifications: async (): Promise<ApiResponse<Notification[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`);
      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },
};

// Health check
export const healthAPI = {
  checkHealth: async (): Promise<ApiResponse<{ timestamp: string }>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },
};

export const contactAPI = {
  sendMessage: async (formData: { name: string; email: string; message: string }): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/contact/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: result.message || 'Failed to send message',
        };
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  },
};

// Create a unified API object for easier imports
export const api = {
  auth: authAPI,
  jobs: jobsAPI,
  notifications: notificationsAPI,
  health: healthAPI,
  contact: contactAPI,
  // Direct methods for common operations
  post: async (url: string, data: any): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Request failed');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },
  get: async (url: string): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Request failed');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },
};

// Utility function to get auth token from localStorage
export const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

// Utility function to set auth token in localStorage
export const setAuthToken = (token: string): void => {
  localStorage.setItem('token', token);
};

// Utility function to remove auth token from localStorage
export const removeAuthToken = (): void => {
  localStorage.removeItem('token');
};

// Utility function to create authenticated headers
export const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Applied Jobs API
export const appliedJobsApi = {
  // Get all applicants for admin dashboard
  getAllApplicants: async (): Promise<ApiResponse<any[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/applied-jobs/admin/all`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch applicants');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Get user profiles with application counts
  getUserProfiles: async (): Promise<ApiResponse<any[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/applied-jobs/admin/user-profiles`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch user profiles');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Get applications by specific user
  getUserApplications: async (userId: string): Promise<ApiResponse<any[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/applied-jobs/admin/user/${userId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch user applications');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }
};

// Problem Statements API
export const problemStatementsApi = {
  // Get all problem statements
  getAll: async (): Promise<ApiResponse<any[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/problem-statements`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch problem statements');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Get single problem statement
  getById: async (id: string): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/problem-statements/${id}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch problem statement');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Create problem statement (Admin only)
  create: async (data: {
    title: string;
    description: string;
    objectives: string;
    requirements: string;
    deadline?: string;
  }): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/problem-statements`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to create problem statement');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Update problem statement (Admin only)
  update: async (id: string, data: {
    title?: string;
    description?: string;
    objectives?: string;
    requirements?: string;
    deadline?: string;
    status?: string;
  }): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/problem-statements/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to update problem statement');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Delete problem statement (Admin only)
  delete: async (id: string): Promise<ApiResponse<any>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/problem-statements/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete problem statement');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  },

  // Get all problem statements for admin dashboard
  getAdminAll: async (): Promise<ApiResponse<any[]>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/problem-statements/admin/all`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch problem statements');
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }
};