// src/services/api.js
import { useState, useEffect } from 'react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Set auth token in localStorage
const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Remove auth token from localStorage
const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

// Create headers with auth token
const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

// Generic API call function
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: getAuthHeaders(),
    ...options
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ================================================================
// AUTH API CALLS
// ================================================================

export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    if (response.success && response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  // Login user
  login: async (credentials) => {
    const response = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    if (response.success && response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  // Get current user profile
  getProfile: async () => {
    return await apiCall('/auth/me');
  },

  // Logout user
  logout: async () => {
    try {
      await apiCall('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.log('Logout error:', error);
    } finally {
      removeAuthToken();
    }
  },

  // Google OAuth
  googleAuth: async (googleData) => {
    const response = await apiCall('/auth/google', {
      method: 'POST',
      body: JSON.stringify(googleData)
    });
    
    if (response.success && response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  // LinkedIn OAuth
  linkedinAuth: async (linkedinData) => {
    const response = await apiCall('/auth/linkedin', {
      method: 'POST',
      body: JSON.stringify(linkedinData)
    });
    
    if (response.success && response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  }
};

// ================================================================
// JOBS API CALLS
// ================================================================

export const jobsAPI = {
  // Get all jobs with filtering
  getJobs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/jobs${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Get single job
  getJob: async (jobId) => {
    return await apiCall(`/jobs/${jobId}`);
  },

  // Create new job (employers only)
  createJob: async (jobData) => {
    return await apiCall('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // Update job (employers only)
  updateJob: async (jobId, jobData) => {
    return await apiCall(`/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(jobData)
    });
  },

  // Delete job (employers only)
  deleteJob: async (jobId) => {
    return await apiCall(`/jobs/${jobId}`, {
      method: 'DELETE'
    });
  },

  // Get employer's jobs
  getEmployerJobs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/jobs/employer/my-jobs${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  }
};

// ================================================================
// APPLICATIONS API CALLS
// ================================================================

export const applicationsAPI = {
  // Apply for a job (job seekers only)
  applyForJob: async (applicationData) => {
    return await apiCall('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData)
    });
  },

  // Get job seeker's applications
  getMyApplications: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/applications/my-applications${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Get applications for a job (employers only)
  getJobApplications: async (jobId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/applications/job/${jobId}${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Get all employer applications
  getEmployerApplications: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/applications/employer/all${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Update application status (employers only)
  updateApplicationStatus: async (applicationId, statusData) => {
    return await apiCall(`/applications/${applicationId}/status`, {
      method: 'PUT',
      body: JSON.stringify(statusData)
    });
  },

  // Add note to application (employers only)
  addApplicationNote: async (applicationId, noteData) => {
    return await apiCall(`/applications/${applicationId}/notes`, {
      method: 'POST',
      body: JSON.stringify(noteData)
    });
  },

  // Withdraw application (job seekers only)
  withdrawApplication: async (applicationId) => {
    return await apiCall(`/applications/${applicationId}/withdraw`, {
      method: 'PUT'
    });
  }
};

// ================================================================
// UTILITY FUNCTIONS
// ================================================================

export const apiUtils = {
  // Check if user is authenticated
  isAuthenticated: () => {
    return !!getAuthToken();
  },

  // Get current user from token (basic decode)
  getCurrentUser: () => {
    const token = getAuthToken();
    if (!token) return null;

    try {
      // Basic token decode (you might want to use jwt-decode library)
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  // Clear all auth data
  clearAuth: () => {
    removeAuthToken();
  },

  // Handle API errors
  handleApiError: (error) => {
    console.error('API Error:', error);
    
    // Handle specific error cases
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      removeAuthToken();
      window.location.href = '/login';
    }
    
    return error.message || 'An error occurred';
  }
};

// Export token management functions
export {
  getAuthToken,
  setAuthToken,
  removeAuthToken
};

// ================================================================
// React Hook for API calls
// ================================================================

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (apiUtils.isAuthenticated()) {
          const response = await authAPI.getProfile();
          if (response.success) {
            setUser(response.user);
          } else {
            apiUtils.clearAuth();
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        apiUtils.clearAuth();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.login(credentials);
      if (response.success) {
        setUser(response.user);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.register(userData);
      if (response.success) {
        setUser(response.user);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };
};

// Hook for job operations
export const useJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.getJobs(params);
      if (response.success) {
        setJobs(response.data);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createJob = async (jobData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.createJob(jobData);
      if (response.success) {
        await fetchJobs(); // Refresh jobs list
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    jobs,
    loading,
    error,
    fetchJobs,
    createJob
  };
};

// Export default
export default {
  authAPI,
  jobsAPI,
  applicationsAPI,
  apiUtils
};