// src/services/api.js  
import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// ================================================================
// TOKEN MANAGEMENT - Enhanced for dual auth system
// ================================================================

// Get auth token from localStorage (job seekers)
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Get employer token from localStorage (employers)
const getEmployerToken = () => {
  return localStorage.getItem('employerToken');
};

// Set auth token in localStorage
const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Set employer token in localStorage
const setEmployerToken = (token) => {
  localStorage.setItem('employerToken', token);
};

// Remove auth token from localStorage
const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

// Remove employer token from localStorage
const removeEmployerToken = () => {
  localStorage.removeItem('employerToken');
};

// Create headers with appropriate auth token
const getAuthHeaders = (isEmployer = false) => {
  const token = isEmployer ? getEmployerToken() : getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

// Generic API call function - Enhanced
const apiCall = async (endpoint, options = {}, isEmployer = false) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: getAuthHeaders(isEmployer),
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
// AUTH API CALLS - Enhanced with employer auth
// ================================================================

export const authAPI = {
  // Register new user (job seeker)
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

  // Login user (job seeker)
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

  // Get current user profile (job seeker)
  getProfile: async () => {
    return await apiCall('/auth/me');
  },

  // Logout user (job seeker)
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
// EMPLOYER API CALLS - NEW SECTION
// ================================================================

export const employerAPI = {
  // Register new employer
  register: async (employerData) => {
    const response = await apiCall('/employer/auth/register', {
      method: 'POST',
      body: JSON.stringify(employerData)
    }, true);
    
    if (response.success && response.token) {
      setEmployerToken(response.token);
    }
    
    return response;
  },

  // Login employer
  login: async (credentials) => {
    const response = await apiCall('/employer/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }, true);
    
    if (response.success && response.token) {
      setEmployerToken(response.token);
    }
    
    return response;
  },

  // Get employer profile
  getProfile: async () => {
    return await apiCall('/employer/profile', {}, true);
  },

  // Update employer profile
  updateProfile: async (profileData) => {
    return await apiCall('/employer/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    }, true);
  },

  // Verify domain
  verifyDomain: async (domain) => {
    return await apiCall('/employer/verify-domain', {
      method: 'POST',
      body: JSON.stringify({ domain })
    }, true);
  },

  // Logout employer
  logout: async () => {
    try {
      await apiCall('/employer/auth/logout', { method: 'POST' }, true);
    } catch (error) {
      console.log('Employer logout error:', error);
    } finally {
      removeEmployerToken();
    }
  },

  // ===== JOB MANAGEMENT =====
  
  // Get employer's jobs
  getJobs: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    return await apiCall(`/employer/jobs?${queryParams}`, {}, true);
  },

  // Create new job
  createJob: async (jobData) => {
    return await apiCall('/employer/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData)
    }, true);
  },

  // Update job
  updateJob: async (jobId, jobData) => {
    return await apiCall(`/employer/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(jobData)
    }, true);
  },

  // Delete job
  deleteJob: async (jobId) => {
    return await apiCall(`/employer/jobs/${jobId}`, {
      method: 'DELETE'
    }, true);
  },

  // Bulk update jobs
  bulkUpdateJobs: async (jobIds, updates) => {
    return await apiCall('/employer/jobs/bulk-update', {
      method: 'PUT',
      body: JSON.stringify({ jobIds, updates })
    }, true);
  },

  // ===== APPLICATION MANAGEMENT =====
  
  // Get applications for employer
  getApplications: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    return await apiCall(`/employer/applications?${queryParams}`, {}, true);
  },

  // Update application status
  updateApplicationStatus: async (applicationId, status) => {
    return await apiCall(`/employer/applications/${applicationId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }, true);
  },

  // Bulk update applications
  bulkUpdateApplications: async (applicationIds, status) => {
    return await apiCall('/employer/applications/bulk-update', {
      method: 'PUT',
      body: JSON.stringify({ applicationIds, status })
    }, true);
  },

  // ===== ANALYTICS =====
  
  // Get dashboard stats
  getDashboardStats: async () => {
    return await apiCall('/employer/analytics/dashboard', {}, true);
  },

  // Get company analytics
  getCompanyAnalytics: async (timeframe = '30d') => {
    return await apiCall(`/employer/analytics/company?timeframe=${timeframe}`, {}, true);
  },

  // Get job analytics
  getJobAnalytics: async (jobId) => {
    return await apiCall(`/employer/analytics/jobs/${jobId}`, {}, true);
  },

  // ===== AI TOOLS =====
  
  // Generate job description
  generateJobDescription: async (jobTitle, requirements) => {
    return await apiCall('/employer/ai/generate-description', {
      method: 'POST',
      body: JSON.stringify({ jobTitle, requirements })
    }, true);
  },

  // Calculate SEO score
  calculateSEOScore: async (jobData) => {
    return await apiCall('/employer/ai/seo/score', {
      method: 'POST',
      body: JSON.stringify(jobData)
    }, true);
  },

  // Get job templates
  getJobTemplates: async () => {
    return await apiCall('/employer/ai/templates', {}, true);
  }
};

// ================================================================
// JOBS API CALLS - Keep your existing implementation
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
// APPLICATIONS API CALLS - Keep your existing implementation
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
// UTILITY FUNCTIONS - Enhanced
// ================================================================

export const apiUtils = {
  // Check if user is authenticated (job seeker)
  isAuthenticated: () => {
    return !!getAuthToken();
  },

  // Check if employer is authenticated
  isEmployerAuthenticated: () => {
    return !!getEmployerToken();
  },

  // Get current user from token (basic decode)
  getCurrentUser: () => {
    const token = getAuthToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  // Get current employer from token
  getCurrentEmployer: () => {
    const token = getEmployerToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error decoding employer token:', error);
      return null;
    }
  },

  // Clear all auth data
  clearAuth: () => {
    removeAuthToken();
  },

  // Clear employer auth data
  clearEmployerAuth: () => {
    removeEmployerToken();
  },

  // Clear all authentication data
  clearAllAuth: () => {
    removeAuthToken();
    removeEmployerToken();
  },

  // Handle API errors
  handleApiError: (error, isEmployer = false) => {
    console.error('API Error:', error);
    
    // Handle specific error cases
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      if (isEmployer) {
        removeEmployerToken();
        window.location.href = '/login'; // Or employer login page
      } else {
        removeAuthToken();
        window.location.href = '/login';
      }
    }
    
    return error.message || 'An error occurred';
  }
};

// Export token management functions
export {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getEmployerToken,
  setEmployerToken,
  removeEmployerToken
};

// ================================================================
// React Hooks - FIXED VERSION
// ================================================================

// Enhanced useAuth hook for job seekers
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

  const login = useCallback(async (credentials) => {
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
  }, []);

  const register = useCallback(async (userData) => {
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
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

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

// FIXED: useEmployerAuth hook
export const useEmployerAuth = () => {
  const [employer, setEmployer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (apiUtils.isEmployerAuthenticated()) {
          const response = await employerAPI.getProfile();
          if (response.success) {
            setEmployer(response.employer);
          } else {
            apiUtils.clearEmployerAuth();
          }
        }
      } catch (err) {
        console.error('Employer auth check failed:', err);
        apiUtils.clearEmployerAuth();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.login(credentials);
      if (response.success) {
        setEmployer(response.employer);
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
  }, []);

  const register = useCallback(async (employerData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.register(employerData);
      if (response.success) {
        setEmployer(response.employer);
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
  }, []);

  const logout = useCallback(async () => {
    try {
      await employerAPI.logout();
      setEmployer(null);
    } catch (err) {
      console.error('Employer logout error:', err);
    }
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.updateProfile(profileData);
      if (response.success) {
        setEmployer(response.employer);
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
  }, []);

  return {
    employer,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!employer
  };
};

// Enhanced useJobs hook
export const useJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async (params = {}) => {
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
  }, []);

  const createJob = useCallback(async (jobData) => {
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
  }, [fetchJobs]);

  return {
    jobs,
    loading,
    error,
    fetchJobs,
    createJob
  };
};

// FIXED: useEmployerJobs hook with useCallback
export const useEmployerJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.getJobs(filters);
      if (response.success) {
        setJobs(response.jobs || []);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching employer jobs:', err);
      // Fallback to empty array on error
      setJobs([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createJob = useCallback(async (jobData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.createJob(jobData);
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
  }, [fetchJobs]);

  const updateJob = useCallback(async (jobId, jobData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.updateJob(jobId, jobData);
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
  }, [fetchJobs]);

  const deleteJob = useCallback(async (jobId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.deleteJob(jobId);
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
  }, [fetchJobs]);

  return {
    jobs,
    loading,
    error,
    fetchJobs,
    createJob,
    updateJob,
    deleteJob
  };
};

// FIXED: useEmployerDashboard hook with useCallback
export const useEmployerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await employerAPI.getDashboardStats();
      if (response.success) {
        setStats(response);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching dashboard stats:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    stats,
    loading,
    error,
    fetchDashboardStats
  };
};

// Export default
export default {
  authAPI,
  employerAPI,
  jobsAPI,
  applicationsAPI,
  apiUtils
};