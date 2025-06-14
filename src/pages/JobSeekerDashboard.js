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
  DollarSign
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
  ENDPOINTS: {
    JOBS: '/jobs',
    APPLICATIONS: '/applications',
    PROFILE: '/profile',
    RECOMMENDATIONS: '/recommendations'
  }
};

const JobseekerHomePage = () => {
  // State management
  const [user, setUser] = useState({
    name: 'John Doe',
    email: 'john.doe@email.com',
    profileCompletion: 75,
    memberSince: '2024-01-15'
  });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [jobStats, setJobStats] = useState({
    totalApplications: 0,
    interviewsScheduled: 0,
    jobsViewed: 0,
    profileViews: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Simulated API data - replace with actual API calls
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Simulate API calls
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setRecentApplications([
          {
            id: 1,
            jobTitle: 'Senior Frontend Developer',
            company: 'TechCorp Inc.',
            status: 'interview_scheduled',
            appliedDate: '2024-06-10',
            location: 'Toronto, ON'
          },
          {
            id: 2,
            jobTitle: 'React Developer',
            company: 'StartupXYZ',
            status: 'under_review',
            appliedDate: '2024-06-08',
            location: 'Remote'
          },
          {
            id: 3,
            jobTitle: 'Full Stack Engineer',
            company: 'DataFlow Solutions',
            status: 'applied',
            appliedDate: '2024-06-05',
            location: 'Vancouver, BC'
          }
        ]);

        setRecommendedJobs([
          {
            id: 1,
            title: 'Senior React Developer',
            company: 'InnovateTech',
            location: 'Toronto, ON',
            salary: '$90,000 - $120,000',
            type: 'Full-time',
            postedDate: '2024-06-12',
            matchScore: 95,
            description: 'Looking for an experienced React developer to join our growing team...'
          },
          {
            id: 2,
            title: 'Frontend Engineering Lead',
            company: 'GrowthCorp',
            location: 'Remote',
            salary: '$110,000 - $150,000',
            type: 'Full-time',
            postedDate: '2024-06-11',
            matchScore: 88,
            description: 'Lead a team of frontend developers building next-gen applications...'
          },
          {
            id: 3,
            title: 'JavaScript Developer',
            company: 'WebSolutions',
            location: 'Montreal, QC',
            salary: '$70,000 - $95,000',
            type: 'Full-time',
            postedDate: '2024-06-10',
            matchScore: 82,
            description: 'Join our team to build modern web applications using latest technologies...'
          }
        ]);

        setJobStats({
          totalApplications: 12,
          interviewsScheduled: 3,
          jobsViewed: 45,
          profileViews: 28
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

  const handleSearch = () => {
    // Implement job search functionality
    console.log('Searching for:', searchQuery, 'in', location);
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
        padding: `${theme.spacing.md} 0`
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
                {user.name}
              </span>
            </div>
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
              Ready to find your next opportunity? Let's get started.
            </p>
            
            {/* Profile Completion */}
            <div style={{
              backgroundColor: theme.colors.primaryLight,
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.lg,
              marginBottom: theme.spacing.lg
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: theme.spacing.sm
              }}>
                <span style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.primary,
                  fontWeight: '500'
                }}>
                  Profile Completion
                </span>
                <span style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.primary,
                  fontWeight: '600'
                }}>
                  {user.profileCompletion}%
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                backgroundColor: theme.colors.surface,
                borderRadius: theme.borderRadius.sm,
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${user.profileCompletion}%`,
                  height: '100%',
                  backgroundColor: theme.colors.primary,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>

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
                    placeholder="Search for jobs, skills, or companies..."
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
                    placeholder="Location"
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

        {/* Stats Cards */}
        <section style={{ marginBottom: theme.spacing.xxl }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: theme.spacing.lg
          }}>
            {[
              { icon: Briefcase, label: 'Applications', value: jobStats.totalApplications, color: theme.colors.primary },
              { icon: Calendar, label: 'Interviews', value: jobStats.interviewsScheduled, color: theme.colors.success },
              { icon: TrendingUp, label: 'Jobs Viewed', value: jobStats.jobsViewed, color: theme.colors.warning },
              { icon: Users, label: 'Profile Views', value: jobStats.profileViews, color: theme.colors.secondary }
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
                <p style={{
                  fontSize: theme.typography.fontSize.base,
                  color: theme.colors.text.secondary,
                  margin: 0,
                  fontWeight: '500'
                }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: theme.spacing.xl
        }}>
          {/* Recent Applications */}
          <section>
            <h3 style={{
              fontSize: theme.typography.fontSize.xl,
              fontWeight: '600',
              color: theme.colors.text.primary,
              marginBottom: theme.spacing.lg
            }}>
              Recent Applications
            </h3>
            <div style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              boxShadow: theme.shadows.md,
              overflow: 'hidden'
            }}>
              {recentApplications.map((application) => (
                <div key={application.id} style={{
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
                        {application.jobTitle}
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
                      Applied {new Date(application.appliedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recommended Jobs */}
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
              overflow: 'hidden'
            }}>
              {recommendedJobs.map((job) => (
                <div key={job.id} style={{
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
                        <span style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs }}>
                          <DollarSign size={14} />
                          {job.salary}
                        </span>
                      </div>
                    </div>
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
                      Posted {new Date(job.postedDate).toLocaleDateString()}
                    </span>
                    <div style={{ display: 'flex', gap: theme.spacing.sm }}>
                      <button style={{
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
                      }}>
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
              ))}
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

export default JobseekerHomePage;