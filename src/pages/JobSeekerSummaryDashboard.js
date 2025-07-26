import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  User,
  Target,
  Calendar,
  DollarSign,
  ArrowRight,
  Bell,
  Settings,
  FileText,
  Award,
  Building,
  ChevronRight,
  Zap,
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
    xl: '0.75rem',
    full: '9999px'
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
  ENDPOINTS: {
    JOBS: '/jobs',
    APPLICATIONS: '/applications',
    PROFILE: '/profile',
    RECOMMENDATIONS: '/recommendations'
  }
};

const JobSeekerSummaryDashboard = () => {
  const navigate = useNavigate();
  
  // State management
  const [user, setUser] = useState({
    name: 'John Doe',
    email: 'john.doe@email.com',
    profileCompletion: 75,
    memberSince: '2024-01-15',
    lastLogin: new Date().toISOString()
  });
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  
  // Dashboard data
  const [dashboardStats, setDashboardStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    interviewsScheduled: 0,
    profileViews: 0,
    savedJobs: 0,
    newJobMatches: 0
  });
  
  const [recentActivity, setRecentActivity] = useState([]);
  const [quickInsights, setQuickInsights] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Simulate API calls - replace with actual API integration
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setDashboardStats({
          totalApplications: 12,
          pendingApplications: 8,
          interviewsScheduled: 3,
          profileViews: 28,
          savedJobs: 15,
          newJobMatches: 23
        });

        setRecentActivity([
          {
            id: 1,
            type: 'application',
            title: 'Applied to Senior Frontend Developer at TechCorp',
            timestamp: '2 hours ago',
            status: 'submitted'
          },
          {
            id: 2,
            type: 'interview',
            title: 'Interview scheduled with StartupXYZ',
            timestamp: '1 day ago',
            status: 'scheduled'
          },
          {
            id: 3,
            type: 'profile_view',
            title: 'Your profile was viewed by DataFlow Solutions',
            timestamp: '2 days ago',
            status: 'viewed'
          }
        ]);

        setQuickInsights({
          applicationSuccessRate: 25,
          averageResponseTime: '3 days',
          topSkillMatch: 'React Development',
          recommendedActions: [
            'Complete your profile to increase visibility',
            'Add 2 more skills to improve job matching',
            'Upload an updated resume'
          ]
        });

      } catch (err) {
        setError('Failed to load dashboard data. Please try again.');
        console.error('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Navigation handlers
  const handleSearchJobs = () => {
    const searchParams = new URLSearchParams();
    if (searchQuery) searchParams.append('q', searchQuery);
    if (location) searchParams.append('location', location);
    if (jobType) searchParams.append('type', jobType);
    
    navigate(`/find-jobs?${searchParams.toString()}`);
  };

  const handleNavigateToProfile = () => {
    navigate('/profile');
  };

  const handleNavigateToApplications = () => {
    navigate('/my-applications');
  };

  // Calculate completion tasks
  const getProfileCompletionTasks = () => {
    const tasks = [];
    if (user.profileCompletion < 100) {
      const remaining = 100 - user.profileCompletion;
      if (remaining > 40) tasks.push('Add professional summary');
      if (remaining > 25) tasks.push('Upload resume');
      if (remaining > 15) tasks.push('Add work experience');
      if (remaining > 5) tasks.push('Add skills and certifications');
    }
    return tasks;
  };

  if (loading) {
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
            Loading your dashboard...
          </div>
        </div>
      </div>
    );
  }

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
        padding: `${theme.spacing.md} 0`,
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{
          maxWidth: '1200px',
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
            Dashboard
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
            <Bell size={20} color={theme.colors.text.secondary} style={{ cursor: 'pointer' }} />
            <Settings size={20} color={theme.colors.text.secondary} style={{ cursor: 'pointer' }} />
            <button
              onClick={handleNavigateToProfile}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm,
                padding: theme.spacing.sm,
                backgroundColor: theme.colors.primaryLight,
                borderRadius: theme.borderRadius.lg,
                cursor: 'pointer',
                border: 'none',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = theme.colors.primaryHover;
                e.target.querySelector('span').style.color = theme.colors.text.white;
                e.target.querySelector('svg').style.color = theme.colors.text.white;
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = theme.colors.primaryLight;
                e.target.querySelector('span').style.color = theme.colors.primary;
                e.target.querySelector('svg').style.color = theme.colors.primary;
              }}
            >
              <User size={16} color={theme.colors.primary} />
              <span style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.primary,
                fontWeight: '500'
              }}>
                {user.name}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: theme.spacing.lg
      }}>
        {/* Welcome Section */}
        <section style={{ marginBottom: theme.spacing.xxl }}>
          <div style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.xl,
            padding: theme.spacing.xl,
            boxShadow: theme.shadows.md
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: theme.spacing.xl,
              alignItems: 'center'
            }}>
              <div>
                <h2 style={{
                  fontSize: theme.typography.fontSize.xxl,
                  fontWeight: '600',
                  color: theme.colors.text.primary,
                  margin: `0 0 ${theme.spacing.sm} 0`
                }}>
                  Welcome back, {user.name}! 👋
                </h2>
                <p style={{
                  fontSize: theme.typography.fontSize.lg,
                  color: theme.colors.text.secondary,
                  margin: `0 0 ${theme.spacing.lg} 0`
                }}>
                  Here's your job search summary and what's happening in your career journey.
                </p>
                
                {/* Quick Job Search */}
                <div style={{
                  backgroundColor: theme.colors.background,
                  padding: theme.spacing.lg,
                  borderRadius: theme.borderRadius.lg,
                  border: `1px solid ${theme.colors.border}`
                }}>
                  <h3 style={{
                    fontSize: theme.typography.fontSize.base,
                    fontWeight: '600',
                    color: theme.colors.text.primary,
                    margin: `0 0 ${theme.spacing.md} 0`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.sm
                  }}>
                    <Search size={18} color={theme.colors.primary} />
                    Quick Job Search
                  </h3>
                  
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr',
                    gap: theme.spacing.md,
                    marginBottom: theme.spacing.md
                  }}>
                    <div style={{ position: 'relative' }}>
                      <Search 
                        size={16} 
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
                        placeholder="Job title, skills, or keywords"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                          width: '100%',
                          padding: `${theme.spacing.sm} ${theme.spacing.sm} ${theme.spacing.sm} 2.5rem`,
                          border: `1px solid ${theme.colors.border}`,
                          borderRadius: theme.borderRadius.md,
                          fontSize: theme.typography.fontSize.sm,
                          outline: 'none'
                        }}
                      />
                    </div>
                    
                    <div style={{ position: 'relative' }}>
                      <MapPin 
                        size={16} 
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
                        placeholder="Location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        style={{
                          width: '100%',
                          padding: `${theme.spacing.sm} ${theme.spacing.sm} ${theme.spacing.sm} 2.5rem`,
                          border: `1px solid ${theme.colors.border}`,
                          borderRadius: theme.borderRadius.md,
                          fontSize: theme.typography.fontSize.sm,
                          outline: 'none'
                        }}
                      />
                    </div>
                    
                    <select
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                      style={{
                        width: '100%',
                        padding: theme.spacing.sm,
                        border: `1px solid ${theme.colors.border}`,
                        borderRadius: theme.borderRadius.md,
                        fontSize: theme.typography.fontSize.sm,
                        outline: 'none'
                      }}
                    >
                      <option value="">Job Type</option>
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="remote">Remote</option>
                    </select>
                  </div>
                  
                  <button
                    onClick={handleSearchJobs}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      backgroundColor: theme.colors.primary,
                      color: theme.colors.text.white,
                      border: 'none',
                      borderRadius: theme.borderRadius.md,
                      fontSize: theme.typography.fontSize.base,
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: theme.spacing.sm,
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = theme.colors.primaryHover}
                    onMouseLeave={(e) => e.target.style.backgroundColor = theme.colors.primary}
                  >
                    <Search size={16} />
                    Search Jobs
                  </button>
                </div>
              </div>
              
              {/* Profile Completion Card */}
              <div style={{
                backgroundColor: theme.colors.primaryLight,
                padding: theme.spacing.lg,
                borderRadius: theme.borderRadius.lg,
                textAlign: 'center'
              }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: theme.borderRadius.full,
                  backgroundColor: theme.colors.surface,
                  margin: `0 auto ${theme.spacing.md} auto`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: theme.borderRadius.full,
                    background: `conic-gradient(${theme.colors.primary} ${user.profileCompletion * 3.6}deg, ${theme.colors.border} 0deg)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <div style={{
                      width: '45px',
                      height: '45px',
                      borderRadius: theme.borderRadius.full,
                      backgroundColor: theme.colors.surface,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <span style={{
                        fontSize: theme.typography.fontSize.sm,
                        fontWeight: '700',
                        color: theme.colors.primary
                      }}>
                        {user.profileCompletion}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <h3 style={{
                  fontSize: theme.typography.fontSize.lg,
                  fontWeight: '600',
                  color: theme.colors.primary,
                  margin: `0 0 ${theme.spacing.sm} 0`
                }}>
                  Profile Completion
                </h3>
                
                <p style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.text.secondary,
                  margin: `0 0 ${theme.spacing.md} 0`
                }}>
                  {user.profileCompletion < 100 ? `${100 - user.profileCompletion}% remaining` : 'Profile Complete!'}
                </p>
                
                <button
                  onClick={handleNavigateToProfile}
                  style={{
                    width: '100%',
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    backgroundColor: theme.colors.primary,
                    color: theme.colors.text.white,
                    border: 'none',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: theme.spacing.sm
                  }}
                >
                  <User size={14} />
                  {user.profileCompletion < 100 ? 'Complete Profile' : 'View Profile'}
                </button>
                
                {/* Profile Tasks */}
                {user.profileCompletion < 100 && (
                  <div style={{
                    marginTop: theme.spacing.md,
                    textAlign: 'left'
                  }}>
                    <h4 style={{
                      fontSize: theme.typography.fontSize.xs,
                      fontWeight: '600',
                      color: theme.colors.text.secondary,
                      margin: `0 0 ${theme.spacing.sm} 0`,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Quick Tasks
                    </h4>
                    {getProfileCompletionTasks().slice(0, 2).map((task, index) => (
                      <div key={index} style={{
                        fontSize: theme.typography.fontSize.xs,
                        color: theme.colors.text.tertiary,
                        marginBottom: theme.spacing.xs,
                        display: 'flex',
                        alignItems: 'center',
                        gap: theme.spacing.xs
                      }}>
                        <div style={{
                          width: '4px',
                          height: '4px',
                          borderRadius: theme.borderRadius.full,
                          backgroundColor: theme.colors.primary
                        }}></div>
                        {task}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Key Metrics */}
        <section style={{ marginBottom: theme.spacing.xxl }}>
          <h3 style={{
            fontSize: theme.typography.fontSize.xl,
            fontWeight: '600',
            color: theme.colors.text.primary,
            marginBottom: theme.spacing.lg,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.sm
          }}>
            <BarChart3 size={24} color={theme.colors.primary} />
            Your Job Search Summary
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: theme.spacing.lg
          }}>
            {[
              { 
                icon: Briefcase, 
                label: 'Total Applications', 
                value: dashboardStats.totalApplications, 
                change: '+2 this week',
                color: theme.colors.primary,
                action: 'View All',
                onClick: handleNavigateToApplications
              },
              { 
                icon: Clock, 
                label: 'Pending Applications', 
                value: dashboardStats.pendingApplications, 
                change: 'Awaiting response',
                color: theme.colors.warning,
                action: 'Track Status',
                onClick: handleNavigateToApplications
              },
              { 
                icon: Calendar, 
                label: 'Interviews Scheduled', 
                value: dashboardStats.interviewsScheduled, 
                change: '1 this week',
                color: theme.colors.success,
                action: 'View Calendar',
                onClick: () => console.log('Navigate to calendar')
              },
              { 
                icon: Users, 
                label: 'Profile Views', 
                value: dashboardStats.profileViews, 
                change: '+5 this week',
                color: theme.colors.secondary,
                action: 'Boost Visibility',
                onClick: handleNavigateToProfile
              }
            ].map((stat, index) => (
              <div key={index} style={{
                backgroundColor: theme.colors.surface,
                padding: theme.spacing.xl,
                borderRadius: theme.borderRadius.xl,
                boxShadow: theme.shadows.md,
                border: `1px solid ${theme.colors.border}`,
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  marginBottom: theme.spacing.md
                }}>
                  <div style={{
                    padding: theme.spacing.sm,
                    backgroundColor: `${stat.color}20`,
                    borderRadius: theme.borderRadius.lg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <stat.icon size={24} color={stat.color} />
                  </div>
                  <span style={{
                    fontSize: theme.typography.fontSize.xxxl,
                    fontWeight: '700',
                    color: theme.colors.text.primary
                  }}>
                    {stat.value}
                  </span>
                </div>
                
                <h4 style={{
                  fontSize: theme.typography.fontSize.base,
                  fontWeight: '600',
                  color: theme.colors.text.primary,
                  margin: `0 0 ${theme.spacing.xs} 0`
                }}>
                  {stat.label}
                </h4>
                
                <p style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.text.tertiary,
                  margin: `0 0 ${theme.spacing.md} 0`
                }}>
                  {stat.change}
                </p>
                
                <button
                  onClick={stat.onClick}
                  style={{
                    width: '100%',
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    backgroundColor: 'transparent',
                    color: stat.color,
                    border: `1px solid ${stat.color}`,
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: theme.spacing.sm,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = stat.color;
                    e.target.style.color = theme.colors.text.white;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = stat.color;
                  }}
                >
                  {stat.action}
                  <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions & Recent Activity */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: theme.spacing.xl
        }}>
          {/* Quick Actions */}
          <section>
            <h3 style={{
              fontSize: theme.typography.fontSize.xl,
              fontWeight: '600',
              color: theme.colors.text.primary,
              marginBottom: theme.spacing.lg,
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.sm
            }}>
              <Zap size={24} color={theme.colors.primary} />
              Quick Actions
            </h3>
            
            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              boxShadow: theme.shadows.md,
              overflow: 'hidden'
            }}>
              {[
                {
                  icon: Search,
                  title: 'Browse New Jobs',
                  description: `${dashboardStats.newJobMatches} new matches available`,
                  color: theme.colors.success,
                  onClick: () => navigate('/find-jobs')
                },
                {
                  icon: User,
                  title: 'Complete Your Profile',
                  description: `${100 - user.profileCompletion}% remaining to boost visibility`,
                  color: theme.colors.primary,
                  onClick: handleNavigateToProfile
                },
                {
                  icon: FileText,
                  title: 'Update Resume',
                  description: 'Keep your resume current and competitive',
                  color: theme.colors.warning,
                  onClick: () => navigate('/profile#resume')
                },
                {
                  icon: Star,
                  title: 'Saved Jobs',
                  description: `${dashboardStats.savedJobs} jobs in your saved list`,
                  color: theme.colors.secondary,
                  onClick: () => navigate('/saved-jobs')
                }
              ].map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  style={{
                    width: '100%',
                    padding: theme.spacing.lg,
                    backgroundColor: theme.colors.surface,
                    border: 'none',
                    borderBottom: index < 3 ? `1px solid ${theme.colors.border}` : 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = theme.colors.background}
                  onMouseLeave={(e) => e.target.style.backgroundColor = theme.colors.surface}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.md
                  }}>
                    <div style={{
                      padding: theme.spacing.sm,
                      backgroundColor: `${action.color}20`,
                      borderRadius: theme.borderRadius.lg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <action.icon size={20} color={action.color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{
                        fontSize: theme.typography.fontSize.base,
                        fontWeight: '600',
                        color: theme.colors.text.primary,
                        margin: `0 0 ${theme.spacing.xs} 0`
                      }}>
                        {action.title}
                      </h4>
                      <p style={{
                        fontSize: theme.typography.fontSize.sm,
                        color: theme.colors.text.secondary,
                        margin: 0
                      }}>
                        {action.description}
                      </p>
                    </div>
                    <ChevronRight size={16} color={theme.colors.text.tertiary} />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Activity */}
          <section>
            <h3 style={{
              fontSize: theme.typography.fontSize.xl,
              fontWeight: '600',
              color: theme.colors.text.primary,
              marginBottom: theme.spacing.lg
            }}>
              Recent Activity
            </h3>
            
            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              boxShadow: theme.shadows.md,
              overflow: 'hidden'
            }}>
              {recentActivity.map((activity, index) => (
                <div 
                  key={activity.id} 
                  style={{
                    padding: theme.spacing.lg,
                    borderBottom: index < recentActivity.length - 1 ? `1px solid ${theme.colors.border}` : 'none'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: theme.spacing.md
                  }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: theme.borderRadius.full,
                      backgroundColor: activity.type === 'application' ? theme.colors.primary : 
                                     activity.type === 'interview' ? theme.colors.success : theme.colors.secondary,
                      marginTop: theme.spacing.sm
                    }}></div>
                    <div style={{ flex: 1 }}>
                      <p style={{
                        fontSize: theme.typography.fontSize.sm,
                        fontWeight: '500',
                        color: theme.colors.text.primary,
                        margin: `0 0 ${theme.spacing.xs} 0`
                      }}>
                        {activity.title}
                      </p>
                      <span style={{
                        fontSize: theme.typography.fontSize.xs,
                        color: theme.colors.text.tertiary
                      }}>
                        {activity.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              <div style={{
                padding: theme.spacing.md,
                textAlign: 'center'
              }}>
                <button
                  onClick={handleNavigateToApplications}
                  style={{
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    backgroundColor: 'transparent',
                    color: theme.colors.primary,
                    border: 'none',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.fontSize.sm,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.sm,
                    margin: '0 auto'
                  }}
                >
                  View All Activity
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default JobSeekerSummaryDashboard;