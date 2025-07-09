// src/pages/EmployerDashboard.js - ENHANCED UI/UX VERSION
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../components/common/ColorPalette';

import { 
  useAuth, 
  useEmployerJobs, 
  useEmployerDashboard,
  useCompanyProfile,
  analyticsAPI,
  companyAPI,
  apiUtils
} from '../services/api';

import { 
  Briefcase, 
  Users, 
  TrendingUp, 
  Clock,
  Plus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
  Building,
  Building2,
  ChevronRight,
  Sparkles,
  Star,
  CheckCircle,
  ArrowRight,
  Settings,
  Target,
  Shield,
  Mail,
  Globe,
  Edit3,
  UserCheck,
  ExternalLink,
  MousePointer
} from 'lucide-react';

const EmployerDashboard = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  
  const { user, isAuthenticated, isEmployer, loading: authLoading, logout } = useAuth();
  const { jobs, loading: jobsLoading, fetchJobs, createJob, updateJob, deleteJob } = useEmployerJobs();
  const { stats, loading: statsLoading, fetchDashboardStats } = useEmployerDashboard();
  const { profile: companyProfile, loading: profileLoading, fetchProfile: loadCompanyProfile } = useCompanyProfile();

  // Local state
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedJobs, setSelectedJobs] = useState([]);
  const [error, setError] = useState(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [showProfilePreview, setShowProfilePreview] = useState(false);

  useEffect(() => {
    console.log('=== DASHBOARD DEBUG ===');
    console.log('authLoading:', authLoading);
    console.log('user:', user);
    console.log('isAuthenticated:', isAuthenticated);
    console.log('isEmployer:', isEmployer);
    console.log('companyProfile:', companyProfile);
    console.log('========================');
  }, [authLoading, user, isAuthenticated, isEmployer, companyProfile]);

  // Calculate profile completion percentage
  const calculateProfileCompletion = (profile) => {
    if (!profile) return 0;
    
    const requiredFields = [
      profile.companyName,
      profile.industry,
      profile.companySize,
      profile.website,
      profile.headquarters || profile.location,
      profile.description,
      profile.contactEmail
    ];
    
    const filledFields = requiredFields.filter(field => 
      field && field.toString().trim().length > 0
    ).length;
    
    return Math.round((filledFields / requiredFields.length) * 100);
  };

  useEffect(() => {
    if (companyProfile) {
      setProfileCompletion(calculateProfileCompletion(companyProfile));
    } else {
      setProfileCompletion(0);
    }
  }, [companyProfile]);

  // 🎨 ENHANCED: UI-Focused Navigation Functions
  const handleViewProfile = () => {
    console.log('🔄 Viewing company profile...');
    navigate('/company-profile?mode=view');
  };

  const handleEditProfile = () => {
    console.log('🔄 Editing company profile...');
    navigate('/company-profile?mode=edit');
  };

  const handleDeleteProfile = () => {
    console.log('🔄 Deleting company profile...');
    navigate('/company-profile?mode=delete');
  };

  const handleCreateProfile = () => {
    console.log('🔄 Creating company profile...');
    navigate('/company-profile?mode=create');
  };

  // Navigation helpers
  const navigateToPostJob = () => {
    if (!companyProfile) {
      setError('Please create your company profile before posting jobs.');
      handleCreateProfile();
      return;
    }
    sessionStorage.setItem('fromEmployerDashboard', 'true');
    navigate('/post-job');
  };

  // Authentication and data loading
  useEffect(() => {
    if (authLoading) {
      console.log('Auth still loading, waiting...');
      return;
    }

    if (!isAuthenticated) {
      console.log('Not authenticated, redirecting to login');
      navigate('/login');
      return;
    }
    
    if (!isEmployer) {
      console.log('Not employer, redirecting to job seeker dashboard');
      navigate('/jobseeker');
      return;
    }

    console.log('✅ Auth verified, fetching data');
    
    const fetchData = async () => {
      try {
        setError(null);
        
        try {
          await fetchJobs();
        } catch (err) {
          console.error('Failed to fetch jobs:', err);
        }

        try {
          await fetchDashboardStats();
        } catch (err) {
          console.error('Failed to fetch stats:', err);
        }

        try {
          await loadCompanyProfile();
        } catch (err) {
          console.error('Failed to load company profile:', err);
        }

      } catch (err) {
        console.error('General data fetch error:', err);
        setError('Failed to load some dashboard data. Please refresh the page.');
      }
    };

    fetchData();
  }, [authLoading, isAuthenticated, isEmployer, navigate, fetchJobs, fetchDashboardStats, loadCompanyProfile]);

  // Show loading while auth is loading
  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: theme.background }}>
        <div className="text-center">
          <div 
            className="animate-spin h-8 w-8 border-2 border-t-transparent rounded-full mx-auto mb-4"
            style={{ borderColor: theme.primary, borderTopColor: 'transparent' }}
          ></div>
          <p style={{ color: theme.text }}>
            {authLoading ? 'Loading authentication...' : 'Loading dashboard...'}
          </p>
        </div>
      </div>
    );
  }

  // Additional check after loading is complete
  if (!isEmployer) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: theme.background }}>
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4" style={{ color: theme.error }} />
          <h2 className="text-xl font-semibold mb-2" style={{ color: theme.text }}>
            Access Denied
          </h2>
          <p className="mb-4" style={{ color: theme.gray600 }}>
            You need employer access to view this page.
          </p>
          <button 
            onClick={() => navigate('/jobseeker')}
            className="px-4 py-2 rounded-lg text-white hover:shadow-lg transition-all"
            style={{ backgroundColor: theme.primary }}
          >
            Go to Job Seeker Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Get user display info
  const companyName = companyProfile?.companyName || user?.companyName || user?.organization || 'Your Company';
  const employerName = user?.firstName && user?.lastName 
    ? `${user.firstName} ${user.lastName}`
    : user?.name || 'Employer';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/login');
    }
  };

  // Dashboard stats with proper fallbacks
  const dashboardStats = [
    {
      title: 'Active Jobs',
      value: stats?.activeJobs || jobs?.filter(j => j.status === 'active')?.length || 0,
      icon: Briefcase,
      color: theme.primary,
      trend: stats?.jobsTrend || '+12%'
    },
    {
      title: 'Total Applications',
      value: stats?.totalApplications || 0,
      icon: Users,
      color: theme.success || '#10B981',
      trend: stats?.applicationsTrend || '+8%'
    },
    {
      title: 'Response Rate',
      value: `${stats?.responseRate || 0}%`,
      icon: TrendingUp,
      color: theme.warning || '#F59E0B',
      trend: stats?.responseTrend || '+5%'
    },
    {
      title: 'Avg. Time to Hire',
      value: `${stats?.averageTimeToHire || 0}d`,
      icon: Clock,
      color: theme.error || '#EF4444',
      trend: stats?.timeTrend || '-2d'
    }
  ];

  // 🎨 ENHANCED: Improved Quick Actions with better UX
  const getQuickActions = () => {
    const actions = [
      {
        title: 'Post New Job',
        description: companyProfile 
          ? 'Create and publish a new job posting with AI assistance'
          : 'Complete your company profile first to post jobs',
        icon: Plus,
        color: companyProfile ? theme.primary : theme.gray400,
        action: navigateToPostJob,
        featured: !!companyProfile,
        disabled: !companyProfile,
        badge: companyProfile ? null : 'Profile Required'
      },
      // 🎨 ENHANCED: Update Company Profile becomes the action center
      {
        title: companyProfile ? 'Manage Company Profile' : 'Create Company Profile',
        description: companyProfile 
          ? `${profileCompletion}% complete - Edit your company information or manage profile` 
          : 'Set up your company profile to attract top talent',
        icon: companyProfile ? Edit3 : Building2,
        color: companyProfile ? theme.success || '#10B981' : theme.warning || '#F59E0B',
        action: () => {}, // Will be handled by custom rendering
        featured: !companyProfile || profileCompletion < 80,
        badge: companyProfile ? (profileCompletion < 80 ? 'Incomplete' : null) : 'Setup Required',
        isProfileAction: true // Custom flag for special handling
      },
      {
        title: 'View All Jobs',
        description: 'Manage your active and draft job postings',
        icon: Briefcase,
        color: '#6366F1',
        action: () => navigate('/employer/jobs'),
        disabled: !companyProfile
      },
      {
        title: 'Review Applications',
        description: 'Check new applications and manage candidates',
        icon: Users,
        color: '#8B5CF6',
        action: () => navigate('/employer/applications'),
        badge: stats?.newApplications > 0 ? stats.newApplications : null,
        disabled: !companyProfile
      }
    ];

    return actions;
  };

  // Company verification status
  const getVerificationStatus = () => {
    if (!companyProfile) return null;

    const verificationStatus = companyProfile.verificationStatus || 'pending';
    
    const statusConfig = {
      verified: {
        icon: CheckCircle,
        color: theme.success || '#10B981',
        text: 'Verified Company',
        description: 'Your company has been verified'
      },
      pending: {
        icon: Clock,
        color: theme.warning || '#F59E0B',
        text: 'Verification Pending',
        description: 'Please submit verification documents'
      },
      rejected: {
        icon: AlertCircle,
        color: theme.error || '#EF4444',
        text: 'Verification Required',
        description: 'Additional information needed'
      }
    };

    return statusConfig[verificationStatus] || statusConfig.pending;
  };

  const verificationStatus = getVerificationStatus();

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme.background }}>
      {/* Header */}
      <div className="border-b" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: theme.text }}>
                Welcome back, {employerName}! 👋
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-lg" style={{ color: theme.gray600 }}>
                  {companyName}
                </p>
                {verificationStatus && (
                  <div className="flex items-center gap-1">
                    <verificationStatus.icon 
                      className="h-4 w-4" 
                      style={{ color: verificationStatus.color }} 
                    />
                    <span 
                      className="text-xs font-medium"
                      style={{ color: verificationStatus.color }}
                    >
                      {verificationStatus.text}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={navigateToPostJob}
                disabled={!companyProfile}
                className={`flex items-center px-4 py-2 rounded-lg text-white font-medium transition-all duration-200 ${
                  companyProfile 
                    ? 'hover:shadow-lg transform hover:scale-105' 
                    : 'opacity-50 cursor-not-allowed'
                }`}
                style={{ backgroundColor: companyProfile ? theme.primary : theme.gray400 }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Post Job
              </button>

              <div className="flex items-center space-x-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary || '#8B5CF6'})` }}
                >
                  <span className="text-white font-semibold">
                    {user?.firstName?.[0] || user?.name?.[0] || 'E'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium" style={{ color: theme.text }}>
                    {employerName}
                  </p>
                  <p className="text-xs" style={{ color: theme.gray500 }}>
                    {user?.email}
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg border hover:shadow-md transition-all duration-200"
                style={{ 
                  borderColor: theme.border,
                  color: theme.gray700,
                  backgroundColor: theme.background 
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-lg border"
            style={{
              backgroundColor: `${theme.error || '#EF4444'}10`,
              borderColor: `${theme.error || '#EF4444'}30`
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5" style={{ color: theme.error || '#EF4444' }} />
              <p style={{ color: theme.text }}>{error}</p>
              <button 
                onClick={() => setError(null)}
                className="ml-auto text-sm underline"
                style={{ color: theme.error || '#EF4444' }}
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}

        {/* Company Profile Setup Alert */}
        {!companyProfile && !profileLoading && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 rounded-xl shadow-sm border"
            style={{
              backgroundColor: `${theme.warning || '#F59E0B'}10`,
              borderColor: `${theme.warning || '#F59E0B'}30`
            }}
          >
            <div className="flex items-start gap-4">
              <AlertCircle className="h-6 w-6 mt-1" style={{ color: theme.warning || '#F59E0B' }} />
              <div className="flex-1">
                <h3 className="font-semibold mb-2" style={{ color: theme.text }}>
                  Complete Your Company Setup
                </h3>
                <p className="mb-4" style={{ color: theme.gray600 }}>
                  Create your company profile to start posting jobs and attract top talent. This is required before you can post any job listings.
                </p>
                <button
                  onClick={handleCreateProfile}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium hover:shadow-md transition-all text-white"
                  style={{ backgroundColor: theme.warning || '#F59E0B' }}
                >
                  <Building2 className="h-4 w-4" />
                  Create Company Profile
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {dashboardStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: theme.gray600 }}>
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold mt-1" style={{ color: theme.text }}>
                    {stat.value}
                  </p>
                  <p className="text-xs mt-1" style={{ color: stat.color }}>
                    {stat.trend} from last month
                  </p>
                </div>
                <div 
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 🎨 ENHANCED: Improved Quick Actions Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-6" style={{ color: theme.text }}>
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getQuickActions().map((action, index) => {
              const Icon = action.icon;
              
              // 🎨 SPECIAL: Handle Profile Management Card
              if (action.isProfileAction) {
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative p-6 rounded-xl transition-all ${action.featured ? 'ring-2' : ''}`}
                    style={{ 
                      backgroundColor: theme.card,
                      ...(action.featured && { 
                        borderColor: action.color, 
                        borderWidth: '2px', 
                        borderStyle: 'solid' 
                      })
                    }}
                  >
                    {action.badge && (
                      <div 
                        className="absolute -top-2 -right-2 px-2 py-1 rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: theme.error || '#EF4444' }}
                      >
                        {action.badge}
                      </div>
                    )}
                    
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Icon className="h-6 w-6" style={{ color: action.color }} />
                          <h3 className="font-semibold" style={{ color: theme.text }}>
                            {action.title}
                          </h3>
                        </div>
                        <p className="text-sm mb-4" style={{ color: theme.gray600 }}>
                          {action.description}
                        </p>
                      </div>
                    </div>
                    
                    {/* 🎨 ACTION BUTTONS for Profile Management */}
                    {companyProfile ? (
                      <div className="flex gap-2">
                        <button
                          onClick={handleEditProfile}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          <Edit3 className="h-4 w-4" />
                          Edit Profile
                        </button>
                        <button
                          onClick={handleDeleteProfile}
                          className="flex items-center justify-center gap-2 px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleCreateProfile}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 text-white rounded-lg hover:shadow-lg transition-all font-medium"
                        style={{ backgroundColor: action.color }}
                      >
                        <Icon className="h-4 w-4" />
                        Create Company Profile
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    
                    {action.featured && (
                      <div className="flex items-center gap-2 text-sm font-medium mt-3" style={{ color: action.color }}>
                        <Sparkles className="h-4 w-4" />
                        {action.badge || 'Recommended'}
                      </div>
                    )}
                  </motion.div>
                );
              }
              
              // Regular action cards
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={!action.disabled ? action.action : undefined}
                  className={`relative p-6 rounded-xl transition-all ${
                    action.disabled 
                      ? 'opacity-60 cursor-not-allowed' 
                      : 'cursor-pointer hover:shadow-lg hover:scale-105'
                  } ${action.featured ? 'ring-2' : ''}`}
                  style={{ 
                    backgroundColor: theme.card,
                    ...(action.featured && { 
                      borderColor: action.color, 
                      borderWidth: '2px', 
                      borderStyle: 'solid' 
                    })
                  }}
                >
                  {action.badge && (
                    <div 
                      className="absolute -top-2 -right-2 px-2 py-1 rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: theme.error || '#EF4444' }}
                    >
                      {action.badge}
                    </div>
                  )}
                  
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Icon className="h-6 w-6" style={{ color: action.color }} />
                        <h3 className="font-semibold" style={{ color: theme.text }}>
                          {action.title}
                        </h3>
                      </div>
                      <p className="text-sm mb-4" style={{ color: theme.gray600 }}>
                        {action.description}
                      </p>
                    </div>
                    {!action.disabled && (
                      <ChevronRight className="h-5 w-5 ml-2" style={{ color: theme.gray400 }} />
                    )}
                  </div>
                  
                  {action.featured && (
                    <div className="flex items-center gap-2 text-sm font-medium" style={{ color: action.color }}>
                      <Sparkles className="h-4 w-4" />
                      {action.badge || 'Recommended'}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 🎨 ENHANCED: Clickable Company Profile Card */}
        {companyProfile && (
          <div className="mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleViewProfile}
              className="rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-lg hover:scale-105 transition-all duration-200 group"
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: theme.text }}>
                  <Building className="h-5 w-5 text-blue-600" />
                  Company Profile
                </h3>
                
                {/* 🎨 CLICK INDICATOR */}
              {/*   <div className="flex items-center gap-2 text-sm" style={{ color: theme.gray500 }}>
                  <span className="group-hover:text-blue-600 transition-colors">Click to view</span>
                  <ExternalLink className="h-4 w-4 group-hover:text-blue-600 transition-colors" />
                </div> */}
              </div>
              
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: theme.text }}>
                  Profile Completion: {profileCompletion}%
                </span>
                {verificationStatus && (
                  <div className="flex items-center gap-2">
                    <verificationStatus.icon 
                      className="h-4 w-4" 
                      style={{ color: verificationStatus.color }} 
                    />
                    <span 
                      className="text-sm font-medium"
                      style={{ color: verificationStatus.color }}
                    >
                      {verificationStatus.text}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="w-full rounded-full h-3 mb-4" style={{ backgroundColor: theme.gray200 }}>
                <div 
                  className="h-3 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${profileCompletion}%`,
                    backgroundColor: profileCompletion >= 80 
                      ? theme.success || '#10B981' 
                      : profileCompletion >= 50 
                        ? theme.warning || '#F59E0B' 
                        : theme.error || '#EF4444'
                  }}
                />
              </div>
              
              {/* Company Profile Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4" style={{ color: theme.gray400 }} />
                  <span className="text-sm" style={{ color: theme.gray600 }}>
                    {companyProfile.companyName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" style={{ color: theme.gray400 }} />
                  <span className="text-sm" style={{ color: theme.gray600 }}>
                    {companyProfile.companySize}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" style={{ color: theme.gray400 }} />
                  <span className="text-sm" style={{ color: theme.gray600 }}>
                    {companyProfile.industry}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle 
                    className="h-4 w-4" 
                    style={{ color: theme.success || '#10B981' }} 
                  />
                  <span className="text-sm" style={{ color: theme.gray600 }}>
                    Company profile active
                  </span>
                </div>
                
                {/* HOVER EFFECT */}
               {/* <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MousePointer className="h-4 w-4" style={{ color: theme.primary }} />
                  <span className="text-sm font-medium" style={{ color: theme.primary }}>
                    View Details
                  </span> 
                </div> */}
              </div>
            </motion.div>
          </div>
        )}

        {/* Jobs Section - Keep existing */}
        <div className="rounded-xl shadow-sm" style={{ backgroundColor: theme.card }}>
          <div className="p-6 border-b" style={{ borderColor: theme.border }}>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold" style={{ color: theme.text }}>
                Your Job Postings
              </h2>
              <button
                onClick={navigateToPostJob}
                disabled={!companyProfile}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  companyProfile 
                    ? 'text-white hover:shadow-lg transform hover:scale-105' 
                    : 'opacity-50 cursor-not-allowed text-white'
                }`}
                style={{ backgroundColor: companyProfile ? theme.primary : theme.gray400 }}
              >
                <Plus className="h-5 w-5 mr-2" />
                Post New Job
              </button>
            </div>
          </div>

          <div className="p-6">
            {jobsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div 
                  className="animate-spin h-6 w-6 border-2 border-t-transparent rounded-full"
                  style={{ borderColor: theme.primary, borderTopColor: 'transparent' }}
                ></div>
                <span className="ml-2" style={{ color: theme.gray600 }}>
                  Loading jobs...
                </span>
              </div>
            ) : jobs?.length > 0 ? (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:shadow-md transition-shadow duration-200"
                    style={{ 
                      borderColor: theme.border, 
                      backgroundColor: theme.background 
                    }}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold" style={{ color: theme.text }}>
                        {job.title}
                      </h3>
                      <p className="text-sm mt-1" style={{ color: theme.gray600 }}>
                        {job.location} • {job.jobType} • Posted {job.daysAgo || 0} days ago
                      </p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span 
                          className="text-xs px-2 py-1 rounded-full" 
                          style={{ 
                            backgroundColor: job.status === 'active' 
                              ? `${theme.success || '#10B981'}20`
                              : `${theme.error || '#EF4444'}20`,
                            color: job.status === 'active' 
                              ? theme.success || '#10B981'
                              : theme.error || '#EF4444'
                          }}
                        >
                          {job.status}
                        </span>
                        <span className="text-xs" style={{ color: theme.gray500 }}>
                          {job.applicationsCount || 0} applications
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button 
                        className="p-2 rounded-lg transition-colors"
                        style={{ 
                          backgroundColor: `${theme.gray600}10`,
                          ':hover': { backgroundColor: `${theme.gray600}20` }
                        }}
                        onClick={() => navigate(`/jobs/${job.id}`)}
                      >
                        <Eye className="h-4 w-4" style={{ color: theme.gray600 }} />
                      </button>
                      <button 
                        className="p-2 rounded-lg transition-colors"
                        style={{ 
                          backgroundColor: `${theme.gray600}10`,
                          ':hover': { backgroundColor: `${theme.gray600}20` }
                        }}
                        onClick={() => navigate(`/edit-job/${job.id}`)}
                      >
                        <Edit className="h-4 w-4" style={{ color: theme.gray600 }} />
                      </button>
                      <button 
                        className="p-2 rounded-lg transition-colors"
                        style={{ 
                          backgroundColor: `${theme.error || '#EF4444'}10`,
                          ':hover': { backgroundColor: `${theme.error || '#EF4444'}20` }
                        }}
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this job?')) {
                            deleteJob(job.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" style={{ color: theme.error || '#EF4444' }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 mx-auto mb-4" style={{ color: theme.gray400 }} />
                <h3 className="text-lg font-medium mb-2" style={{ color: theme.text }}>
                  {companyProfile ? 'No jobs posted yet' : 'Complete your profile to post jobs'}
                </h3>
                <p className="mb-4" style={{ color: theme.gray600 }}>
                  {companyProfile 
                    ? 'Get started by posting your first job listing.'
                    : 'Create your company profile to start posting job opportunities.'
                  }
                </p>
                <button
                  onClick={companyProfile ? navigateToPostJob : handleCreateProfile}
                  className="px-6 py-3 rounded-lg font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-white"
                  style={{ backgroundColor: theme.primary }}
                >
                  {companyProfile ? 'Post Your First Job' : 'Create Company Profile'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;