// src/services/api.js  
import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const getAuthToken = () => localStorage.getItem('authToken');
const setAuthToken = (token) => localStorage.setItem('authToken', token);
const removeAuthToken = () => localStorage.removeItem('authToken');

const getUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

const setUser = (userData) => localStorage.setItem('user', JSON.stringify(userData));
const removeUser = () => localStorage.removeItem('user');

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
// AUTH API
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
      setUser(response.user);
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
      setUser(response.user);
    }
    
    return response;
  },

  // Get current user profile
  getProfile: async () => {
    return await apiCall('/profile');
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await apiCall('/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    
    if (response.success && response.user) {
      setUser(response.user);
    }
    
    return response;
  },

  // Logout user
  logout: async () => {
    try {
      await apiCall('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.log('Logout error:', error);
    } finally {
      removeAuthToken();
      removeUser();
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
      setUser(response.user);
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
      setUser(response.user);
    }
    
    return response;
  }
};

// ================================================================
// JOBS API
// ================================================================

export const jobsAPI = {
  // Get all jobs (public)
  getJobs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/jobs${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Get single job
  getJob: async (jobId) => {
    return await apiCall(`/jobs/${jobId}`);
  },

  // Get employer's jobs (EMPLOYERS ONLY)
  getMyJobs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/jobs/my-jobs${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Create new job (EMPLOYERS ONLY)
  createJob: async (jobData) => {
    return await apiCall('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // Update job (EMPLOYERS ONLY)
  updateJob: async (jobId, jobData) => {
    return await apiCall(`/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(jobData)
    });
  },

  // Delete job (EMPLOYERS ONLY)
  deleteJob: async (jobId) => {
    return await apiCall(`/jobs/${jobId}`, {
      method: 'DELETE'
    });
  }
};

// ================================================================
// 🆕 ENHANCED COMPANY PROFILES API WITH COMPLETE CRUD
// ================================================================

export const companyAPI = {
  // Get company profile
  getProfile: async () => {
    return await apiCall('/companies/profile');
  },

  // Create company profile (EMPLOYERS ONLY)
  createProfile: async (profileData) => {
    return await apiCall('/companies/profile', {
      method: 'POST',
      body: JSON.stringify(profileData)
    });
  },

  // Update company profile (EMPLOYERS ONLY)
  updateProfile: async (profileData) => {
    return await apiCall('/companies/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  },

  // 🆕 NEW: Delete company profile (EMPLOYERS ONLY)
  deleteProfile: async () => {
    return await apiCall('/companies/profile', {
      method: 'DELETE'
    });
  },

  // Get public company profile
  getPublicProfile: async (companyId) => {
    return await apiCall(`/companies/${companyId}`);
  },

  // Upload company logo
  uploadLogo: async (formData) => {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/companies/logo`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Logo upload failed');
    }

    return await response.json();
  },

  // Upload company images
  uploadImages: async (formData) => {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/companies/images`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Image upload failed');
    }

    return await response.json();
  },

  // Get company verification status
  getVerificationStatus: async () => {
    return await apiCall('/companies/verification-status');
  },

  // Submit verification documents
  submitVerification: async (verificationData) => {
    return await apiCall('/companies/verify', {
      method: 'POST',
      body: JSON.stringify(verificationData)
    });
  }
};

// ================================================================
// APPLICATIONS API
// ================================================================

export const applicationsAPI = {
  // Apply for a job (JOB SEEKERS ONLY)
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

  // Get applications for a job (EMPLOYERS ONLY)
  getJobApplications: async (jobId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/applications/job/${jobId}${queryString ? `?${queryString}` : ''}`;
    return await apiCall(endpoint);
  },

  // Update application status (EMPLOYERS ONLY)
  updateApplicationStatus: async (applicationId, statusData) => {
    return await apiCall(`/applications/${applicationId}/status`, {
      method: 'PUT',
      body: JSON.stringify(statusData)
    });
  }
};

// ================================================================
// ANALYTICS API (EMPLOYERS ONLY)
// ================================================================

export const analyticsAPI = {
  // Get dashboard stats
  getDashboardStats: async () => {
    return await apiCall('/analytics/dashboard');
  },

  // Get company analytics
  getCompanyAnalytics: async (timeframe = '30d') => {
    return await apiCall(`/analytics/company?timeframe=${timeframe}`);
  },

  // Get job analytics
  getJobAnalytics: async (jobId) => {
    return await apiCall(`/analytics/jobs/${jobId}`);
  }
};

// ================================================================
// AI API (ENHANCED WITH COMPANY PROFILE FEATURES)
// ================================================================

export const aiAPI = {
  // Generate job description
  generateJobDescription: async (jobData) => {
    return await apiCall('/ai/generate-description', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // Calculate SEO score
  calculateSEOScore: async (jobData) => {
    return await apiCall('/ai/seo/score', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // NEW: Generate company description
  generateCompanyDescription: async (companyData) => {
    return await apiCall('/ai/generate-company-description', {
      method: 'POST',
      body: JSON.stringify(companyData)
    });
  },

  // NEW: Generate mission statement
  generateMissionStatement: async (companyData) => {
    return await apiCall('/ai/generate-mission', {
      method: 'POST',
      body: JSON.stringify(companyData)
    });
  },

  // NEW: Generate vision statement
  generateVisionStatement: async (companyData) => {
    return await apiCall('/ai/generate-vision', {
      method: 'POST',
      body: JSON.stringify(companyData)
    });
  },

  // NEW: Generate company values
  generateCompanyValues: async (companyData) => {
    return await apiCall('/ai/generate-values', {
      method: 'POST',
      body: JSON.stringify(companyData)
    });
  },

  // NEW: Suggest benefits based on company size and industry
  suggestBenefits: async (companyData) => {
    return await apiCall('/ai/suggest-benefits', {
      method: 'POST',
      body: JSON.stringify(companyData)
    });
  },

  // NEW: Generate job requirements
  generateJobRequirements: async (jobData) => {
    return await apiCall('/ai/generate-requirements', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // NEW: Generate job responsibilities
  generateJobResponsibilities: async (jobData) => {
    return await apiCall('/ai/generate-responsibilities', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // NEW: Suggest skills for job
  suggestJobSkills: async (jobData) => {
    return await apiCall('/ai/suggest-skills', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // NEW: Get market insights for job
  getJobMarketInsights: async (jobData) => {
    return await apiCall('/ai/market-insights', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // NEW: Get salary recommendations
  getSalaryRecommendations: async (jobData) => {
    return await apiCall('/ai/salary-recommendations', {
      method: 'POST',
      body: JSON.stringify(jobData)
    });
  },

  // NEW: Calculate company profile score
  calculateProfileScore: async (profileData) => {
    return await apiCall('/ai/profile-score', {
      method: 'POST',
      body: JSON.stringify(profileData)
    });
  }
};

// ================================================================
// UTILITY FUNCTIONS (ENHANCED)
// ================================================================

export const apiUtils = {
  // Check if user is authenticated
  isAuthenticated: () => !!getAuthToken(),

  // Get current user info
  getCurrentUser: () => getUser(),

  // Check if current user is employer
  isEmployer: () => {
    const user = getUser();
    return user?.userType === 'employer';
  },

  // Check if current user is job seeker  
  isJobSeeker: () => {
    const user = getUser();
    return user?.userType === 'jobseeker';
  },

  // Clear all auth data
  clearAuth: () => {
    removeAuthToken();
    removeUser();
  },

  // Handle API errors
  handleApiError: (error) => {
    console.error('API Error:', error);
    
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      removeAuthToken();
      removeUser();
      window.location.href = '/login';
    }
    
    return error.message || 'An error occurred';
  },

  // NEW: Format API response for components
  formatApiResponse: (response, fallbackData = null) => {
    if (response && response.success) {
      return response;
    }
    
    // Return fallback response for development/testing
    return {
      success: true,
      data: fallbackData,
      message: 'Operation completed (fallback mode)'
    };
  },

  // NEW: Validate email domain against company website
  validateEmailDomain: (email, website) => {
    try {
      if (!email || !website) return false;
      
      const emailDomain = email.split('@')[1];
      const websiteDomain = website
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .split('/')[0];
      
      return emailDomain === websiteDomain;
    } catch (error) {
      console.error('Domain validation error:', error);
      return false;
    }
  },

  // NEW: Generate mock AI response for development
  generateMockAIResponse: (type, context = {}) => {
    const mockResponses = {
      description: [
        `${context.companyName || 'Our company'} is a leading ${context.industry || 'technology'} company dedicated to transforming how businesses operate through innovative solutions.`,
        `At ${context.companyName || 'our company'}, we're revolutionizing the ${context.industry || 'industry'} space with our unique approach to innovation and customer success.`
      ],
      mission: [
        `To empower organizations with innovative ${context.industry || 'technology'} solutions that drive growth, efficiency, and positive impact.`,
        `To transform the ${context.industry || 'industry'} landscape by delivering cutting-edge solutions that help our clients succeed.`
      ],
      vision: [
        `To be the global leader in ${context.industry || 'technology'} innovation, setting new standards for excellence.`,
        `To shape the future of ${context.industry || 'technology'} by continuously pushing boundaries and empowering organizations.`
      ],
      values: [
        ['Innovation', 'Integrity', 'Collaboration', 'Excellence', 'Customer Focus'],
        ['Transparency', 'Respect', 'Accountability', 'Growth Mindset', 'Impact']
      ],
      benefits: [
        'Competitive Health Insurance', 'Dental & Vision Coverage', 'RRSP Matching',
        'Flexible Work Hours', 'Remote Work Options', 'Professional Development Budget'
      ]
    };

    return {
      success: true,
      data: { suggestions: mockResponses[type] || [] },
      message: 'AI suggestions generated successfully'
    };
  }
};

// ================================================================
// REACT HOOKS (ENHANCED)
// ================================================================

// Unified useAuth hook (works for both user types)
export const useAuth = () => {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (apiUtils.isAuthenticated()) {
          const currentUser = apiUtils.getCurrentUser();
          if (currentUser) {
            setUserState(currentUser);
          } else {
            // Try to fetch from server
            try {
              const response = await authAPI.getProfile();
              if (response.success) {
                setUserState(response.user);
                setUser(response.user);
              } else {
                apiUtils.clearAuth();
              }
            } catch (err) {
              console.error('Auth validation failed:', err);
              apiUtils.clearAuth();
            }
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
        setUserState(response.user);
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
        setUserState(response.user);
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
      setUserState(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.updateProfile(profileData);
      if (response.success) {
        setUserState(response.user);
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
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isEmployer: user?.userType === 'employer',
    isJobSeeker: user?.userType === 'jobseeker'
  };
};

// Hook for employer jobs
export const useEmployerJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.getMyJobs(filters);
      if (response.success) {
        setJobs(response.jobs || []);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching employer jobs:', err);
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

  const updateJob = useCallback(async (jobId, jobData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.updateJob(jobId, jobData);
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
      const response = await jobsAPI.deleteJob(jobId);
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

// Hook for employer dashboard
export const useEmployerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await analyticsAPI.getDashboardStats();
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

// 🆕 ENHANCED: Hook for company profile management with COMPLETE CRUD
export const useCompanyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyAPI.getProfile();
      if (response.success) {
        setProfile(response.profile || response.data);
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching company profile:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createProfile = useCallback(async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyAPI.createProfile(profileData);
      if (response.success) {
        setProfile(response.profile || response.data);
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

  const updateProfile = useCallback(async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyAPI.updateProfile(profileData);
      if (response.success) {
        setProfile(response.profile || response.data);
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

  // 🆕 NEW: Delete profile method
  const deleteProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyAPI.deleteProfile();
      if (response.success) {
        setProfile(null); // Clear profile from state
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
    profile,
    loading,
    error,
    fetchProfile,
    createProfile,
    updateProfile,
    deleteProfile // 🆕 NEW: Include delete method
  };
};

// Export token management functions
export {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getUser,
  setUser,
  removeUser
};

// Export default
export default {
  authAPI,
  jobsAPI,
  companyAPI,
  applicationsAPI,
  analyticsAPI,
  aiAPI,
  apiUtils
};