import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Clock, 
  Briefcase, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  AlertCircle,
  Star,
  Filter,
  BookmarkPlus,
  ExternalLink,
  Settings,
  Bell,
  User,
  Target,
  Calendar,
  DollarSign,
  Upload,
  Edit3,
  Eye,
  Plus,
  ChevronRight,
  FileText,
  Save,
  CalendarDays,
  BarChart3
} from 'lucide-react';

// Theme configuration following ColorPalette.js structure
const theme = {
  colors: {
    primary: '#3B82F6',
    primaryHover: '#2563EB',
    primaryLight: '#DBEAFE',
    secondary: '#64748B',
    secondaryHover: '#475569',
    secondaryLight: '#F1F5F9',
    success: '#10B981',
    successHover: '#059669',
    successLight: '#DCFCE7',
    danger: '#EF4444',
    dangerHover: '#DC2626',
    dangerLight: '#FEE2E2',
    warning: '#F59E0B',
    warningHover: '#D97706',
    warningLight: '#FEF3C7',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
      tertiary: '#94A3B8',
      white: '#FFFFFF'
    }
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem'
  },
  typography: {
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      xxl: '1.5rem',
      xxxl: '2rem'
    }
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
  }
};

// API Configuration
const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3
};

// Custom hook for profile management
const useProfile = (userId) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiCall = async (endpoint, options = {}) => {
    const url = `${API_CONFIG.BASE_URL}/profile${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    console.log('Making API call to:', url);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.warn('API call timeout for:', url);
        controller.abort();
      }, API_CONFIG.TIMEOUT || 5000);

      const response = await fetch(url, {
        ...config,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('API call successful:', url, result);
      return result;
    } catch (err) {
      console.warn('API call failed:', url, err.message);
      if (err.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw err;
    }
  };

  const fetchProfile = async () => {
    if (!userId) {
      setError('User ID is required to load profile');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await apiCall(`/me?userId=${userId}`);
      
      if (data.success && data.data) {
        console.log('Profile loaded successfully:', data.data);
        setProfile(data.data);
      } else {
        throw new Error(data.error || 'Failed to fetch profile - no data returned');
      }
    } catch (err) {
      console.error('Profile API failed:', err.message);
      setError(`Failed to load profile: ${err.message}`);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('Profile hook useEffect triggered, userId:', userId);
    if (userId) {
      fetchProfile();
    } else {
      setError('No user ID provided');
      setLoading(false);
    }
  }, [userId]);

  return { profile, loading, error, refetch: fetchProfile };
};

import { useAuth } from '../contexts/AuthContext';

const JobseekerHomePage = () => {
  const { user, isAuthenticated } = useAuth();
  
  // Get user ID from authenticated user
  const currentUserId = user?.id;
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // You could redirect to login page here
    // return <Navigate to="/login" />;
  }  
  console.log('JobseekerHomePage rendered with userId:', currentUserId);
  
  // Use the profile hook to fetch real data
  const { profile, loading: profileLoading, error: profileError, refetch } = useProfile(currentUserId);
  
  // State management
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [dateFilter, setDateFilter] = useState('24'); // 24, 48, or 'custom'
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');
  const [showAllApplications, setShowAllApplications] = useState(false);
  const [jobStats, setJobStats] = useState({
    totalApplications: 0,
    recentApplications: 0,
    savedJobs: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dashboard data when profile is loaded
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!profile) return;
      
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching dashboard data for user:', currentUserId);
        /*
        // Fetch real data from backend APIs
        const [applicationsRes, jobsRes, statsRes, savedJobsRes] = await Promise.allSettled([
          fetch(`${API_CONFIG.BASE_URL}/applications?userId=${currentUserId}`, { 
            method: 'GET',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
            }
          }),
          fetch(`${API_CONFIG.BASE_URL}/recommendations?userId=${currentUserId}`, {
            method: 'GET', 
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
            }
          }),
          fetch(`${API_CONFIG.BASE_URL}/dashboard/stats?userId=${currentUserId}`, {
            method: 'GET',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
            }
          }),
          fetch(`${API_CONFIG.BASE_URL}/saved-jobs?userId=${currentUserId}`, {
            method: 'GET',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
            }
          })
        ]);
        */
        // Process results - only use real data
        let applications = [];
        let jobs = [];
        let savedJobsData = [];
        let stats = {
          totalApplications: 0,
          recentApplications: 0,
          savedJobs: 0
        };

        let hasError = false;
        const errors = [];

        // Process applications response
        if (applicationsRes.status === 'fulfilled' && applicationsRes.value.ok) {
          try {
            const appData = await applicationsRes.value.json();
            if (appData.success && Array.isArray(appData.data)) {
              applications = appData.data;
              console.log('Applications loaded:', applications.length, 'items');
            }
          } catch (e) {
            console.error('Failed to parse applications response:', e);
            errors.push('Applications data parsing failed');
            hasError = true;
          }
        } else {
          console.error('Applications API failed:', applicationsRes.reason);
          errors.push('Failed to fetch applications');
          hasError = true;
        }

        // Process job recommendations response  
        if (jobsRes.status === 'fulfilled' && jobsRes.value.ok) {
          try {
            const jobData = await jobsRes.value.json();
            if (jobData.success && Array.isArray(jobData.data)) {
              jobs = jobData.data;
              console.log('Job recommendations loaded:', jobs.length, 'items');
            }
          } catch (e) {
            console.error('Failed to parse jobs response:', e);
            errors.push('Job recommendations data parsing failed');
            hasError = true;
          }
        } else {
          console.error('Jobs API failed:', jobsRes.reason);
          errors.push('Failed to fetch job recommendations');
          hasError = true;
        }

        // Process saved jobs response
        if (savedJobsRes.status === 'fulfilled' && savedJobsRes.value.ok) {
          try {
            const savedData = await savedJobsRes.value.json();
            if (savedData.success && Array.isArray(savedData.data)) {
              savedJobsData = savedData.data;
              console.log('Saved jobs loaded:', savedJobsData.length, 'items');
            }
          } catch (e) {
            console.error('Failed to parse saved jobs response:', e);
            errors.push('Saved jobs data parsing failed');
            hasError = true;
          }
        } else {
          console.error('Saved jobs API failed:', savedJobsRes.reason);
          errors.push('Failed to fetch saved jobs');
          hasError = true;
        }

        // Process stats response
        if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
          try {
            const statsData = await statsRes.value.json();
            if (statsData.success && statsData.data) {
              stats = { ...stats, ...statsData.data };
              console.log('Dashboard stats loaded:', stats);
            }
          } catch (e) {
            console.error('Failed to parse stats response:', e);
            errors.push('Dashboard stats parsing failed');
            hasError = true;
          }
        } else {
          console.error('Stats API failed:', statsRes.reason);
          errors.push('Failed to fetch dashboard statistics');
          hasError = true;
        }

        // Calculate recent applications based on date filter
        const filterDate = getFilterDate();
        const recentApps = applications.filter(app => 
          new Date(app.appliedDate || app.createdAt) >= filterDate
        );

        // Update state with real data only
        setRecentApplications(applications);
        setRecommendedJobs(jobs);
        setSavedJobs(savedJobsData);
        setJobStats({
          totalApplications: applications.length,
          recentApplications: recentApps.length,
          savedJobs: savedJobsData.length
        });

        // Set error if any API calls failed
        if (hasError) {
          setError(`Some data failed to load: ${errors.join(', ')}`);
        }

      } catch (err) {
        console.error('Dashboard data fetch error:', err);
        setError(`Failed to load dashboard data: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [profile, currentUserId, dateFilter]);

  // Helper function to get filter date
  const getFilterDate = () => {
    if (dateFilter === 'custom') {
      return customDateFrom ? new Date(customDateFrom) : new Date(Date.now() - 24 * 60 * 60 * 1000);
    }
    const hours = parseInt(dateFilter);
    return new Date(Date.now() - hours * 60 * 60 * 1000);
  };

  const handleSearch = () => {
    // Implement job search functionality using profile data for better matching
    const searchData = {
      query: searchQuery,
      location: location || `${profile.location?.city || ''}, ${profile.location?.province || ''}`.trim(),
      userSkills: profile.skills?.map(skill => skill.name) || [],
      desiredRoles: profile.jobPreferences?.desiredRoles || [],
      workType: profile.jobPreferences?.workType,
      workLocation: profile.jobPreferences?.workLocation,
      salaryRange: profile.jobPreferences?.salaryRange
    };
    
    console.log('Searching for jobs with data:', searchData);
  };

  const handleSaveJob = (jobId) => {
    console.log('Saving job:', jobId);
    // Implement save job functionality
  };

  const handleUnsaveJob = (jobId) => {
    console.log('Unsaving job:', jobId);
    // Implement unsave job functionality
  };

  const handleResumeUpload = () => {
    console.log('Opening resume upload');
    // Implement resume upload functionality
  };

  const handleProfileUpdate = () => {
    console.log('Opening profile update');
    // Implement profile update functionality
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'interview_scheduled':
        return theme.colors.success;
      case 'under_review':
        return theme.colors.warning;
      case 'applied':
        return theme.colors.primary;
      case 'rejected':
        return theme.colors.danger;
      default:
        return theme.colors.secondary;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'interview_scheduled':
        return 'Interview Scheduled';
      case 'under_review':
        return 'Under Review';
      case 'applied':
        return 'Applied';
      case 'rejected':
        return 'Not Selected';
      default:
        return 'Unknown';
    }
  };

  // Debug current state
  console.log('Current state:', { 
    profileLoading, 
    loading, 
    hasProfile: !!profile, 
    profileError, 
    error,
    currentUserId,
    apiBaseUrl: API_CONFIG.BASE_URL
  });

  if (profileLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: theme.colors.background,
        fontFamily: theme.typography.fontFamily
      }}>
        <div style={{
          padding: theme.spacing.xl,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: theme.spacing.md,
            color: theme.colors.text.secondary
          }}>
            <div style={{
              width: '24px',
              height: '24px',
              border: `3px solid ${theme.colors.primaryLight}`,
              borderTop: `3px solid ${theme.colors.primary}`,
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            Loading profile from backend...
          </div>
        </div>
      </div>
    );
  }

  if (loading && profile) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: theme.colors.background,
        fontFamily: theme.typography.fontFamily
      }}>
        <div style={{
          padding: theme.spacing.xl,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: theme.spacing.md,
            color: theme.colors.text.secondary
          }}>
            <div style={{
              width: '24px',
              height: '24px',
              border: `3px solid ${theme.colors.primaryLight}`,
              borderTop: `3px solid ${theme.colors.primary}`,
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            Loading dashboard data...
          </div>
        </div>
      </div>
    );
  }

  // Handle errors - show error if profile failed to load
  if (profileError && !profile) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: theme.colors.background,
        fontFamily: theme.typography.fontFamily
      }}>
        <div style={{
          padding: theme.spacing.xl,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md,
          textAlign: 'center',
          maxWidth: '500px'
        }}>
          <AlertCircle size={48} color={theme.colors.danger} style={{ marginBottom: theme.spacing.md }} />
          <h3 style={{
            fontSize: theme.typography.fontSize.lg,
            color: theme.colors.text.primary,
            margin: `0 0 ${theme.spacing.sm} 0`
          }}>
            Unable to Load Profile
          </h3>
          <p style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.text.secondary,
            margin: `0 0 ${theme.spacing.md} 0`,
            lineHeight: '1.5'
          }}>
            We couldn't connect to the backend server to load your profile data. Please check that:
          </p>
          <ul style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.text.secondary,
            textAlign: 'left',
            margin: `0 0 ${theme.spacing.lg} 0`,
            paddingLeft: theme.spacing.lg
          }}>
            <li>The backend server is running on {API_CONFIG.BASE_URL}</li>
            <li>Your user ID ({currentUserId}) exists in the database</li>
            <li>The /api/profile endpoint is properly configured</li>
          </ul>
          <div style={{ display: 'flex', gap: theme.spacing.sm, justifyContent: 'center' }}>
            <button
              onClick={() => {
                console.log('Retrying profile fetch...');
                refetch();
              }}
              style={{
                padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
                backgroundColor: theme.colors.primary,
                color: theme.colors.text.white,
                border: 'none',
                borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.fontSize.sm,
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
                backgroundColor: 'transparent',
                color: theme.colors.text.secondary,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.fontSize.sm,
                cursor: 'pointer'
              }}
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If no profile data, show message
  if (!profile) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: theme.colors.background,
        fontFamily: theme.typography.fontFamily
      }}>
        <div style={{
          padding: theme.spacing.xl,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md,
          textAlign: 'center'
        }}>
          <User size={48} color={theme.colors.secondary} style={{ marginBottom: theme.spacing.md }} />
          <h3 style={{
            fontSize: theme.typography.fontSize.lg,
            color: theme.colors.text.primary,
            margin: `0 0 ${theme.spacing.sm} 0`
          }}>
            Profile Not Found
          </h3>
          <p style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.text.secondary,
            margin: 0
          }}>
            Please complete your profile to access the dashboard.
          </p>
        </div>
      </div>
    );
  }

  // Extract profile data with fallbacks
  const fullName = profile.fullName || `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'User';
  const profileCompletion = profile.profileCompletion || 0;
  const memberSince = profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently';

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: theme.colors.background,
      fontFamily: theme.typography.fontFamily
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: theme.colors.surface,
        borderBottom: `1px solid ${theme.colors.border}`,
        padding: `${theme.spacing.md} 0`
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: `0 ${theme.spacing.lg}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{
            fontSize: theme.typography.fontSize.xxl,
            fontWeight: '600',
            color: theme.colors.text.primary,
            margin: 0
          }}>
            JobPortal
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
            <Bell size={20} color={theme.colors.text.secondary} style={{ cursor: 'pointer' }} />
            <Settings size={20} color={theme.colors.text.secondary} style={{ cursor: 'pointer' }} />
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.sm,
              padding: theme.spacing.sm,
              backgroundColor: theme.colors.primaryLight,
              borderRadius: theme.borderRadius.lg,
              cursor: 'pointer'
            }}>
              <User size={16} color={theme.colors.primary} />
              <span style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.primary,
                fontWeight: '500'
              }}>
                {fullName}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: theme.spacing.lg,
        display: 'grid',
        gridTemplateColumns: '1fr 350px',
        gap: theme.spacing.xl
      }}>
        {/* Main Content */}
        <main>
          {/* Backend Connection Error Notice */}
          {error && (
            <div style={{
              backgroundColor: theme.colors.dangerLight,
              border: `1px solid ${theme.colors.danger}40`,
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.lg,
              marginBottom: theme.spacing.lg,
              display: 'flex',
              alignItems: 'flex-start',
              gap: theme.spacing.sm
            }}>
              <AlertCircle size={16} color={theme.colors.danger} style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <span style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.danger,
                  fontWeight: '500',
                  display: 'block',
                  marginBottom: theme.spacing.xs
                }}>
                  Backend Connection Issues
                </span>
                <span style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: theme.colors.danger,
                  lineHeight: '1.4'
                }}>
                  {error}
                </span>
              </div>
            </div>
          )}

          {/* Welcome Section */}
          <section style={{ marginBottom: theme.spacing.xxl }}>
            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              padding: theme.spacing.xl,
              boxShadow: theme.shadows.md
            }}>
              <h2 style={{
                fontSize: theme.typography.fontSize.xxl,
                fontWeight: '600',
                color: theme.colors.text.primary,
                margin: `0 0 ${theme.spacing.sm} 0`
              }}>
                Welcome back, {profile.firstName || fullName}! 👋
              </h2>
              <p style={{
                fontSize: theme.typography.fontSize.lg,
                color: theme.colors.text.secondary,
                margin: `0 0 ${theme.spacing.lg} 0`
              }}>
                Ready to find your next opportunity? Let's get started.
              </p>
              
              {/* Job Search */}
              <div style={{
                display: 'flex',
                gap: theme.spacing.md,
                flexWrap: 'wrap'
              }}>
                <div style={{ flex: '2', minWidth: '250px' }}>
                  <div style={{ position: 'relative' }}>
                    <Search 
                      size={20} 
                      color={theme.colors.text.tertiary}
                      style={{
                        position: 'absolute',
                        left: theme.spacing.md,
                        top: '50%',
                        transform: 'translateY(-50%)'
                      }}
                    />
                    <input
                      type="text"
                      placeholder={
                        profile.jobPreferences?.desiredRoles?.length > 0 
                          ? `Search for ${profile.jobPreferences.desiredRoles[0].toLowerCase()} jobs...`
                          : profile.skills?.length > 0
                          ? `Search for ${profile.skills[0].name.toLowerCase()} jobs...`
                          : 'Search for jobs, skills, or companies...'
                      }
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        padding: `${theme.spacing.md} ${theme.spacing.md} ${theme.spacing.md} 2.5rem`,
                        border: `1px solid ${theme.colors.border}`,
                        borderRadius: theme.borderRadius.lg,
                        fontSize: theme.typography.fontSize.base,
                        outline: 'none',
                        transition: 'border-color 0.2s'
                      }}
                    />
                  </div>
                </div>
                <div style={{ flex: '1', minWidth: '200px' }}>
                  <div style={{ position: 'relative' }}>
                    <MapPin 
                      size={20} 
                      color={theme.colors.text.tertiary}
                      style={{
                        position: 'absolute',
                        left: theme.spacing.md,
                        top: '50%',
                        transform: 'translateY(-50%)'
                      }}
                    />
                    <input
                      type="text"
                      placeholder={profile.location?.city ? 
                        `${profile.location.city}, ${profile.location.province || profile.location.country}` : 
                        'Location'
                      }
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      style={{
                        width: '100%',
                        padding: `${theme.spacing.md} ${theme.spacing.md} ${theme.spacing.md} 2.5rem`,
                        border: `1px solid ${theme.colors.border}`,
                        borderRadius: theme.borderRadius.lg,
                        fontSize: theme.typography.fontSize.base,
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
                <button
                  onClick={handleSearch}
                  style={{
                    padding: `${theme.spacing.md} ${theme.spacing.xl}`,
                    backgroundColor: theme.colors.primary,
                    color: theme.colors.text.white,
                    border: 'none',
                    borderRadius: theme.borderRadius.lg,
                    fontSize: theme.typography.fontSize.base,
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.sm
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = theme.colors.primaryHover}
                  onMouseLeave={(e) => e.target.style.backgroundColor = theme.colors.primary}
                >
                  <Search size={16} />
                  Search Jobs
                </button>
              </div>
            </div>
          </section>

          {/* Updated Stats Cards */}
          <section style={{ marginBottom: theme.spacing.xxl }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: theme.spacing.lg
            }}>
              {[
                { 
                  icon: Briefcase, 
                  label: 'Total Applications', 
                  value: jobStats.totalApplications, 
                  color: theme.colors.primary,
                  description: 'All time applications'
                },
                { 
                  icon: CalendarDays, 
                  label: `Applications (${dateFilter === '24' ? 'Last 24h' : dateFilter === '48' ? 'Last 48h' : 'Custom'}))`, 
                  value: jobStats.recentApplications, 
                  color: theme.colors.success,
                  description: 'Recent activity'
                },
                { 
                  icon: Save, 
                  label: 'Saved Jobs', 
                  value: jobStats.savedJobs, 
                  color: theme.colors.warning,
                  description: 'Jobs for later'
                }
              ].map((stat, index) => (
                <div key={index} style={{
                  backgroundColor: theme.colors.surface,
                  padding: theme.spacing.xl,
                  borderRadius: theme.borderRadius.xl,
                  boxShadow: theme.shadows.md,
                  border: `1px solid ${theme.colors.border}`
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: theme.spacing.md
                  }}>
                    <stat.icon size={24} color={stat.color} />
                    <span style={{
                      fontSize: theme.typography.fontSize.xxxl,
                      fontWeight: '700',
                      color: theme.colors.text.primary
                    }}>
                      {stat.value}
                    </span>
                  </div>
                  <h3 style={{
                    fontSize: theme.typography.fontSize.base,
                    color: theme.colors.text.primary,
                    margin: `0 0 ${theme.spacing.xs} 0`,
                    fontWeight: '500'
                  }}>
                    {stat.label}
                  </h3>
                  <p style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.text.secondary,
                    margin: 0
                  }}>
                    {stat.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Applications Section with Date Filter */}
          <section style={{ marginBottom: theme.spacing.xxl }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: theme.spacing.lg
            }}>
              <h3 style={{
                fontSize: theme.typography.fontSize.xl,
                fontWeight: '600',
                color: theme.colors.text.primary,
                margin: 0
              }}>
                Recent Applications
              </h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
                {/* Date Filter */}
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  style={{
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    backgroundColor: theme.colors.surface,
                    color: theme.colors.text.primary,
                    cursor: 'pointer'
                  }}
                >
                  <option value="24">Last 24 hours</option>
                  <option value="48">Last 48 hours</option>
                  <option value="custom">Custom date range</option>
                </select>

                {/* Custom Date Inputs */}
                {dateFilter === 'custom' && (
                  <>
                    <input
                      type="date"
                      value={customDateFrom}
                      onChange={(e) => setCustomDateFrom(e.target.value)}
                      style={{
                        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                        border: `1px solid ${theme.colors.border}`,
                        borderRadius: theme.borderRadius.md,
                        fontSize: theme.typography.fontSize.sm
                      }}
                    />
                    <input
                      type="date"
                      value={customDateTo}
                      onChange={(e) => setCustomDateTo(e.target.value)}
                      style={{
                        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                        border: `1px solid ${theme.colors.border}`,
                        borderRadius: theme.borderRadius.md,
                        fontSize: theme.typography.fontSize.sm
                      }}
                    />
                  </>
                )}

                {/* View All Button */}
                <button
                  onClick={() => setShowAllApplications(!showAllApplications)}
                  style={{
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    backgroundColor: theme.colors.primary,
                    color: theme.colors.text.white,
                    border: 'none',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.xs
                  }}
                >
                  <Eye size={14} />
                  View All
                </button>
              </div>
            </div>

            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              boxShadow: theme.shadows.md,
              overflow: 'hidden',
              minHeight: '200px'
            }}>
              {recentApplications.length > 0 ? (
                recentApplications.slice(0, showAllApplications ? undefined : 5).map((application) => (
                  <div key={application.id || application._id} style={{
                    padding: theme.spacing.lg,
                    borderBottom: `1px solid ${theme.colors.border}`
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: theme.spacing.sm
                    }}>
                      <div>
                        <h4 style={{
                          fontSize: theme.typography.fontSize.lg,
                          fontWeight: '600',
                          color: theme.colors.text.primary,
                          margin: `0 0 ${theme.spacing.xs} 0`
                        }}>
                          {application.jobTitle || application.title}
                        </h4>
                        <p style={{
                          fontSize: theme.typography.fontSize.sm,
                          color: theme.colors.text.secondary,
                          margin: 0
                        }}>
                          {application.company}
                        </p>
                      </div>
                      <span style={{
                        padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
                        backgroundColor: `${getStatusColor(application.status)}20`,
                        color: getStatusColor(application.status),
                        borderRadius: theme.borderRadius.sm,
                        fontSize: theme.typography.fontSize.xs,
                        fontWeight: '500'
                      }}>
                        {getStatusText(application.status)}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: theme.spacing.md,
                      fontSize: theme.typography.fontSize.sm,
                      color: theme.colors.text.tertiary
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs }}>
                        <MapPin size={14} />
                        {application.location}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs }}>
                        <Clock size={14} />
                        Applied {new Date(application.appliedDate || application.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{
                  padding: theme.spacing.xxl,
                  textAlign: 'center',
                  color: theme.colors.text.secondary
                }}>
                  <Briefcase size={48} color={theme.colors.text.tertiary} style={{ marginBottom: theme.spacing.md }} />
                  <h4 style={{
                    fontSize: theme.typography.fontSize.lg,
                    color: theme.colors.text.primary,
                    margin: `0 0 ${theme.spacing.sm} 0`
                  }}>
                    No Applications Yet
                  </h4>
                  <p style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.text.secondary,
                    margin: 0
                  }}>
                    Start applying for jobs to see your application history here.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Recommended Jobs Section */}
          <section>
            <h3 style={{
              fontSize: theme.typography.fontSize.xl,
              fontWeight: '600',
              color: theme.colors.text.primary,
              marginBottom: theme.spacing.lg
            }}>
              Recommended Jobs
            </h3>
            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              boxShadow: theme.shadows.md,
              overflow: 'hidden',
              minHeight: '200px'
            }}>
              {recommendedJobs.length > 0 ? (
                recommendedJobs.map((job) => (
                  <div key={job.id || job._id} style={{
                    padding: theme.spacing.lg,
                    borderBottom: `1px solid ${theme.colors.border}`
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: theme.spacing.sm
                    }}>
                      <div style={{ flex: 1 }}>
                        <h4 style={{
                          fontSize: theme.typography.fontSize.lg,
                          fontWeight: '600',
                          color: theme.colors.text.primary,
                          margin: `0 0 ${theme.spacing.xs} 0`
                        }}>
                          {job.title}
                        </h4>
                        <p style={{
                          fontSize: theme.typography.fontSize.sm,
                          color: theme.colors.text.secondary,
                          margin: `0 0 ${theme.spacing.xs} 0`
                        }}>
                          {job.company}
                        </p>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: theme.spacing.md,
                          fontSize: theme.typography.fontSize.sm,
                          color: theme.colors.text.tertiary,
                          marginBottom: theme.spacing.sm
                        }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs }}>
                            <MapPin size={14} />
                            {job.location}
                          </span>
                          {job.salary && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs }}>
                              <DollarSign size={14} />
                              {job.salary}
                            </span>
                          )}
                        </div>
                      </div>
                      {job.matchScore && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: theme.spacing.xs,
                          marginLeft: theme.spacing.md
                        }}>
                          <Star size={16} color={theme.colors.warning} fill={theme.colors.warning} />
                          <span style={{
                            fontSize: theme.typography.fontSize.sm,
                            fontWeight: '600',
                            color: theme.colors.text.primary
                          }}>
                            {job.matchScore}%
                          </span>
                        </div>
                      )}
                    </div>
                    <p style={{
                      fontSize: theme.typography.fontSize.sm,
                      color: theme.colors.text.secondary,
                      margin: `0 0 ${theme.spacing.md} 0`,
                      lineHeight: '1.4'
                    }}>
                      {job.description}
                    </p>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{
                        fontSize: theme.typography.fontSize.xs,
                        color: theme.colors.text.tertiary,
                        display: 'flex',
                        alignItems: 'center',
                        gap: theme.spacing.xs
                      }}>
                        <Clock size={12} />
                        Posted {new Date(job.postedDate || job.createdAt).toLocaleDateString()}
                      </span>
                      <div style={{ display: 'flex', gap: theme.spacing.sm }}>
                        <button 
                          onClick={() => handleSaveJob(job.id || job._id)}
                          style={{
                            padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                            backgroundColor: 'transparent',
                            color: theme.colors.text.secondary,
                            border: `1px solid ${theme.colors.border}`,
                            borderRadius: theme.borderRadius.md,
                            fontSize: theme.typography.fontSize.sm,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: theme.spacing.xs
                          }}
                        >
                          <BookmarkPlus size={14} />
                          Save
                        </button>
                        <button style={{
                          padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                          backgroundColor: theme.colors.primary,
                          color: theme.colors.text.white,
                          border: 'none',
                          borderRadius: theme.borderRadius.md,
                          fontSize: theme.typography.fontSize.sm,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: theme.spacing.xs
                        }}>
                          <ExternalLink size={14} />
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{
                  padding: theme.spacing.xxl,
                  textAlign: 'center',
                  color: theme.colors.text.secondary
                }}>
                  <Target size={48} color={theme.colors.text.tertiary} style={{ marginBottom: theme.spacing.md }} />
                  <h4 style={{
                    fontSize: theme.typography.fontSize.lg,
                    color: theme.colors.text.primary,
                    margin: `0 0 ${theme.spacing.sm} 0`
                  }}>
                    No Recommendations Available
                  </h4>
                  <p style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.text.secondary,
                    margin: 0
                  }}>
                    Complete your profile and set job preferences to get personalized job recommendations.
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>

        {/* Right Sidebar - Quick Actions */}
        <aside>
          <div style={{
            position: 'sticky',
            top: theme.spacing.lg
          }}>
            {/* Quick Actions */}
            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              padding: theme.spacing.xl,
              boxShadow: theme.shadows.md,
              marginBottom: theme.spacing.lg
            }}>
              <h3 style={{
                fontSize: theme.typography.fontSize.lg,
                fontWeight: '600',
                color: theme.colors.text.primary,
                margin: `0 0 ${theme.spacing.lg} 0`,
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm
              }}>
                <Settings size={20} />
                Quick Actions
              </h3>

              {/* Profile Summary */}
              <div style={{
                padding: theme.spacing.md,
                backgroundColor: theme.colors.primaryLight,
                borderRadius: theme.borderRadius.lg,
                marginBottom: theme.spacing.md
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: theme.spacing.sm
                }}>
                  <div>
                    <h4 style={{
                      fontSize: theme.typography.fontSize.base,
                      fontWeight: '600',
                      color: theme.colors.text.primary,
                      margin: `0 0 ${theme.spacing.xs} 0`
                    }}>
                      Profile Summary
                    </h4>
                    <p style={{
                      fontSize: theme.typography.fontSize.sm,
                      color: theme.colors.text.secondary,
                      margin: 0
                    }}>
                      {profile.headline || 'Add your professional headline'}
                    </p>
                  </div>
                  <button
                    onClick={handleProfileUpdate}
                    style={{
                      padding: theme.spacing.xs,
                      backgroundColor: 'transparent',
                      border: 'none',
                      borderRadius: theme.borderRadius.sm,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      color: theme.colors.primary
                    }}
                  >
                    <Edit3 size={16} />
                  </button>
                </div>
                
                {/* Profile Completion */}
                <div style={{
                  marginBottom: theme.spacing.sm
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: theme.spacing.xs
                  }}>
                    <span style={{
                      fontSize: theme.typography.fontSize.xs,
                      color: theme.colors.text.secondary
                    }}>
                      Profile Completion
                    </span>
                    <span style={{
                      fontSize: theme.typography.fontSize.xs,
                      fontWeight: '600',
                      color: theme.colors.primary
                    }}>
                      {profileCompletion}%
                    </span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.borderRadius.sm,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${profileCompletion}%`,
                      height: '100%',
                      backgroundColor: theme.colors.primary,
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                </div>

                <button
                  onClick={handleProfileUpdate}
                  style={{
                    width: '100%',
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    backgroundColor: theme.colors.primary,
                    color: theme.colors.text.white,
                    border: 'none',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: theme.spacing.xs
                  }}
                >
                  <Edit3 size={14} />
                  Update Profile
                </button>
              </div>

              {/* Resume Upload */}
              <div style={{
                padding: theme.spacing.md,
                backgroundColor: theme.colors.successLight,
                borderRadius: theme.borderRadius.lg,
                marginBottom: theme.spacing.md
              }}>
                <h4 style={{
                  fontSize: theme.typography.fontSize.base,
                  fontWeight: '600',
                  color: theme.colors.text.primary,
                  margin: `0 0 ${theme.spacing.sm} 0`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: theme.spacing.xs
                }}>
                  <FileText size={16} />
                  Resume
                </h4>
                <p style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.text.secondary,
                  margin: `0 0 ${theme.spacing.md} 0`
                }}>
                  Keep your resume updated to improve your job match score.
                </p>
                <button
                  onClick={handleResumeUpload}
                  style={{
                    width: '100%',
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    backgroundColor: theme.colors.success,
                    color: theme.colors.text.white,
                    border: 'none',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: theme.spacing.xs
                  }}
                >
                  <Upload size={14} />
                  Upload Resume
                </button>
              </div>

              {/* Quick Stats */}
              <div style={{
                padding: theme.spacing.md,
                backgroundColor: theme.colors.secondaryLight,
                borderRadius: theme.borderRadius.lg
              }}>
                <h4 style={{
                  fontSize: theme.typography.fontSize.base,
                  fontWeight: '600',
                  color: theme.colors.text.primary,
                  margin: `0 0 ${theme.spacing.md} 0`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: theme.spacing.xs
                }}>
                  <BarChart3 size={16} />
                  Your Activity
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: theme.typography.fontSize.sm, color: theme.colors.text.secondary }}>
                      Applications this week
                    </span>
                    <span style={{ fontSize: theme.typography.fontSize.sm, fontWeight: '600', color: theme.colors.text.primary }}>
                      {jobStats.recentApplications}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: theme.typography.fontSize.sm, color: theme.colors.text.secondary }}>
                      Saved for later
                    </span>
                    <span style={{ fontSize: theme.typography.fontSize.sm, fontWeight: '600', color: theme.colors.text.primary }}>
                      {jobStats.savedJobs}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: theme.typography.fontSize.sm, color: theme.colors.text.secondary }}>
                      Member since
                    </span>
                    <span style={{ fontSize: theme.typography.fontSize.sm, fontWeight: '600', color: theme.colors.text.primary }}>
                      {memberSince}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default JobseekerHomePage;