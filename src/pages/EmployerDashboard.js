import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  Users, 
  Briefcase, 
  Eye,
  MessageSquare,
  Calendar,
  MapPin,
  DollarSign,
  TrendingUp,
  Search,
  Filter,
  Plus,
  Settings,
  Bell,
  User,
  Clock,
  CheckCircle,
  Edit3,
  Pause,
  Play,
  Copy,
  Trash2,
  MoreVertical,
  ArrowRight,
  Star,
  AlertCircle,
  Loader
} from 'lucide-react';

// Color scheme definition (same as your ColorPalette.js)
const hyreColorScheme = {
  name: "Hyre-Inspired Blue",
  description: "Professional blue scheme similar to the Hyre template",
  colors: {
    primary: "#0283c6",
    secondary: "#101828",
    accent: "#FF5722",
    background: "#FFFFFF",
    surface: "#F7F9FC",
    text: "#1A1D1F",
    success: "#10B981",
    warning: "#F59E0B",
    error: "#EF4444",
    // Derived colors
    primaryLight: "#E6F0FF",
    primaryDark: "#1D41B8",
    gray50: "#F9FAFB",
    gray100: "#F3F4F6",
    gray200: "#E5E7EB",
    gray300: "#D1D5DB",
    gray400: "#9CA3AF",
    gray500: "#6B7280",
    gray600: "#4B5563",
    gray700: "#374151",
    gray800: "#1F2937",
    gray900: "#111827",
  }
};

// Theme Context
const ThemeContext = createContext();

// Custom hook to use theme
const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme Provider Component
const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(hyreColorScheme);

  useEffect(() => {
    applyColorScheme(theme);
  }, [theme]);

  const applyColorScheme = (scheme) => {
    const root = document.documentElement;
    
    // Apply CSS custom properties
    Object.entries(scheme.colors).forEach(([key, value]) => {
      const cssVar = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      root.style.setProperty(cssVar, value);
    });

    // Create dynamic gradients
    root.style.setProperty(
      '--gradient-primary', 
      `linear-gradient(135deg, ${scheme.colors.primary} 0%, ${scheme.colors.primaryDark} 100%)`
    );
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors: theme.colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Themed Button Component
const ThemedButton = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  loading = false,
  onClick,
  className = '',
  ...props 
}) => {
  const { colors } = useTheme();
  
  const getButtonStyles = () => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const sizeStyles = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3 text-sm',
      lg: 'px-6 py-4 text-base'
    };
    
    return `${baseStyles} ${sizeStyles[size]} ${className}`;
  };

  const getButtonColors = () => {
    if (disabled) {
      return {
        backgroundColor: colors.gray300,
        color: colors.gray500,
        cursor: 'not-allowed'
      };
    }

    switch (variant) {
      case 'primary':
        return {
          backgroundColor: colors.primary,
          color: colors.background,
          border: 'none'
        };
      case 'secondary':
        return {
          backgroundColor: colors.background,
          color: colors.gray700,
          border: `2px solid ${colors.gray300}`
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: colors.primary,
          border: `2px solid ${colors.primary}`
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: colors.gray700,
          border: 'none'
        };
      default:
        return {
          backgroundColor: colors.primary,
          color: colors.background,
          border: 'none'
        };
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={getButtonStyles()}
      style={getButtonColors()}
      {...props}
    >
      {loading ? (
        <div className="flex items-center">
          <div 
            className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"
            style={{ borderColor: `${colors.background} transparent transparent transparent` }}
          ></div>
          {children}
        </div>
      ) : (
        children
      )}
    </button>
  );
};

const EmployerDashboard = () => {
  const { colors } = useTheme();
  const [activeView, setActiveView] = useState('overview');
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    activeJobs: 0,
    responseRate: 0
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Mock data for demonstration
  useEffect(() => {
    // Simulate loading user data
    setUser({
      firstName: 'John',
      companyName: 'TechCorp Inc.'
    });

    // Simulate loading dashboard data
    setTimeout(() => {
      const mockJobs = [
        {
          job_id: 1,
          title: 'Senior Frontend Developer',
          company_name: 'TechCorp Inc.',
          location: 'San Francisco, CA',
          min_salary: 120000,
          max_salary: 160000,
          work_type: 'Full Time',
          remote_allowed: true,
          status: 'Active',
          applications: 24,
          views: 156,
          posted_time: Date.now() - 86400000 * 5 // 5 days ago
        },
        {
          job_id: 2,
          title: 'UI/UX Designer',
          company_name: 'TechCorp Inc.',
          location: 'Remote',
          min_salary: 90000,
          max_salary: 120000,
          work_type: 'Full Time',
          remote_allowed: true,
          status: 'Active',
          applications: 18,
          views: 98,
          posted_time: Date.now() - 86400000 * 3 // 3 days ago
        },
        {
          job_id: 3,
          title: 'Backend Engineer',
          company_name: 'TechCorp Inc.',
          location: 'New York, NY',
          min_salary: 110000,
          max_salary: 140000,
          work_type: 'Full Time',
          remote_allowed: false,
          status: 'Paused',
          applications: 12,
          views: 76,
          posted_time: Date.now() - 86400000 * 7 // 7 days ago
        }
      ];

      setJobs(mockJobs);
      
      const totalJobs = mockJobs.length;
      const activeJobs = mockJobs.filter(job => job.status === 'Active').length;
      const totalApplications = mockJobs.reduce((sum, job) => sum + job.applications, 0);
      const totalViews = mockJobs.reduce((sum, job) => sum + job.views, 0);
      const responseRate = Math.round((totalApplications / totalViews) * 100);

      setStats({
        totalJobs,
        totalApplications,
        activeJobs,
        responseRate
      });

      setLoading(false);
    }, 1500);
  }, []);

  // Filter jobs based on search and filters
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = searchTerm === '' || 
      job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || 
      job.status?.toLowerCase() === statusFilter.toLowerCase();

    const matchesType = typeFilter === 'all' || 
      job.work_type?.toLowerCase().replace(' ', '_') === typeFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesType;
  });

  // Handle job actions
  const handleJobAction = async (jobId, action) => {
    try {
      let updateData = {};
      
      switch (action) {
        case 'pause':
          updateData = { status: 'Paused' };
          break;
        case 'resume':
          updateData = { status: 'Active' };
          break;
        case 'delete':
          if (window.confirm('Are you sure you want to delete this job?')) {
            setJobs(prev => prev.filter(job => job.job_id !== jobId));
            return;
          }
          return;
        default:
          return;
      }

      // Update job status in the local state
      setJobs(prev => prev.map(job => 
        job.job_id === jobId ? { ...job, ...updateData } : job
      ));

    } catch (err) {
      console.error('Error updating job:', err);
      alert('Failed to update job. Please try again.');
    }
  };

  const formatSalary = (job) => {
    if (job.salary_display) return job.salary_display;
    if (job.min_salary && job.max_salary) {
      return `$${parseInt(job.min_salary).toLocaleString()} - $${parseInt(job.max_salary).toLocaleString()}`;
    }
    if (job.max_salary) {
      return `Up to $${parseInt(job.max_salary).toLocaleString()}`;
    }
    if (job.min_salary) {
      return `$${parseInt(job.min_salary).toLocaleString()}+`;
    }
    return 'Competitive salary';
  };

  const getTimeAgo = (timestamp) => {
    if (!timestamp) return 'Recently';
    
    const now = Date.now();
    const posted = typeof timestamp === 'string' ? new Date(timestamp).getTime() : timestamp;
    const diffMs = now - posted;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const StatCard = ({ title, value, icon: Icon, bgColor, change, subtitle }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg shadow-sm border hover:shadow-md transition-all duration-300 p-6"
      style={{ backgroundColor: colors.background }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: bgColor }}
            >
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: colors.gray600 }}>{title}</p>
              {subtitle && <p className="text-xs" style={{ color: colors.gray500 }}>{subtitle}</p>}
            </div>
          </div>
          <p className="text-2xl font-bold mb-1" style={{ color: colors.text }}>{value}</p>
          {change && (
            <p className={`text-sm flex items-center gap-1`} style={{ 
              color: change > 0 ? colors.success : colors.error 
            }}>
              <TrendingUp className={`h-3 w-3 ${change < 0 ? 'rotate-180' : ''}`} />
              {change > 0 ? '+' : ''}{change}% from last month
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );

  const JobCard = ({ job }) => {
    const [showActions, setShowActions] = useState(false);
    const applications = job.applications || 0;
    const views = job.views || 0;
    const applicationRate = views > 0 ? Math.round((applications / views) * 100) : 0;

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -2 }}
        className="rounded-lg shadow-sm border hover:shadow-lg transition-all duration-300"
        style={{ backgroundColor: colors.background }}
      >
        {/* Header */}
        <div className="p-6 border-b" style={{ borderColor: colors.gray100 }}>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-lg font-semibold" style={{ color: colors.text }}>{job.title}</h3>
                {job.remote_allowed && (
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-medium"
                    style={{ 
                      backgroundColor: `${colors.primary}20`,
                      color: colors.primary 
                    }}
                  >
                    Remote OK
                  </span>
                )}
              </div>
              <p className="mb-3" style={{ color: colors.gray600 }}>{job.company_name}</p>
              
              <div className="flex items-center gap-4 text-sm" style={{ color: colors.gray500 }}>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  {formatSalary(job)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {job.work_type || 'Full Time'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span 
                className={`px-3 py-1 rounded-full text-sm font-medium`}
                style={{
                  backgroundColor: job.status === 'Active' 
                    ? `${colors.success}20`
                    : job.status === 'Paused'
                    ? `${colors.warning}20`
                    : `${colors.gray400}20`,
                  color: job.status === 'Active' 
                    ? colors.success
                    : job.status === 'Paused'
                    ? colors.warning
                    : colors.gray600
                }}
              >
                {job.status}
              </span>
              
              <div className="relative">
                <button
                  onClick={() => setShowActions(!showActions)}
                  className="p-2 rounded-lg transition-colors"
                  style={{ 
                    color: colors.gray400,
                    backgroundColor: showActions ? colors.gray100 : 'transparent'
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
                
                <AnimatePresence>
                  {showActions && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 top-10 w-48 rounded-lg shadow-lg border z-10"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="py-2">
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors" style={{ color: colors.gray700 }}>
                          <Edit3 className="h-4 w-4" />
                          Edit Job
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors" style={{ color: colors.gray700 }}>
                          <Copy className="h-4 w-4" />
                          Duplicate
                        </button>
                        <button 
                          onClick={() => handleJobAction(job.job_id, job.status === 'Active' ? 'pause' : 'resume')}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors"
                          style={{ color: colors.gray700 }}
                        >
                          {job.status === 'Active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          {job.status === 'Active' ? 'Pause' : 'Resume'}
                        </button>
                        <hr className="my-1" />
                        <button 
                          onClick={() => handleJobAction(job.job_id, 'delete')}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 flex items-center gap-2 transition-colors"
                          style={{ color: colors.error }}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="p-6">
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users className="h-4 w-4" style={{ color: colors.primary }} />
                <p className="text-2xl font-bold" style={{ color: colors.primary }}>{applications}</p>
              </div>
              <p className="text-sm" style={{ color: colors.gray500 }}>Applications</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Eye className="h-4 w-4" style={{ color: colors.success }} />
                <p className="text-2xl font-bold" style={{ color: colors.success }}>{views}</p>
              </div>
              <p className="text-sm" style={{ color: colors.gray500 }}>Views</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Calendar className="h-4 w-4" style={{ color: colors.accent }} />
                <p className="text-sm font-medium" style={{ color: colors.text }}>{getTimeAgo(job.posted_time)}</p>
              </div>
              <p className="text-sm" style={{ color: colors.gray500 }}>Posted</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span style={{ color: colors.gray600 }}>Application Rate</span>
              <span className="font-medium">{applicationRate}%</span>
            </div>
            <div className="w-full rounded-full h-2" style={{ backgroundColor: colors.gray200 }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(applicationRate, 100)}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-2 rounded-full"
                style={{ backgroundColor: colors.primary }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <ThemedButton variant="secondary" className="flex-1">
              <Users className="h-4 w-4 mr-2" />
              View Applications
            </ThemedButton>
            <ThemedButton variant="primary" className="flex-1">
              <Edit3 className="h-4 w-4 mr-2" />
              Edit Job
            </ThemedButton>
          </div>
        </div>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.gray50 }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Loader className="h-8 w-8 mx-auto mb-4" style={{ color: colors.primary }} />
          </motion.div>
          <p style={{ color: colors.gray600 }}>Loading dashboard...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.gray50 }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <AlertCircle className="h-8 w-8 mx-auto mb-4" style={{ color: colors.error }} />
          <p className="font-medium mb-2" style={{ color: colors.text }}>Failed to load dashboard</p>
          <p className="mb-4" style={{ color: colors.gray600 }}>{error}</p>
          <ThemedButton onClick={() => window.location.reload()}>
            Retry
          </ThemedButton>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.gray50 }}>
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'overview' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* Welcome Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg p-8 text-white"
              style={{ background: `var(--gradient-primary)` }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Welcome back, {user?.firstName || 'Employer'}! 👋
                  </h2>
                  <p className="opacity-90 mb-4">Here's what's happening with your job postings today.</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      {stats.activeJobs} Active Jobs
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {stats.totalApplications} Total Applications
                    </span>
                  </div>
                </div>
                <div className="hidden lg:block">
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.1, 1],
                      opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-32 h-32 bg-white rounded-full opacity-20"
                  />
                </div>
              </div>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Jobs Posted"
                subtitle="All time"
                value={stats.totalJobs}
                icon={Briefcase}
                bgColor={colors.primary}
              />
              <StatCard
                title="Total Applications"
                subtitle="All jobs"
                value={stats.totalApplications}
                icon={Users}
                bgColor={colors.success}
              />
              <StatCard
                title="Active Jobs"
                subtitle="Currently hiring"
                value={stats.activeJobs}
                icon={Eye}
                bgColor={colors.accent}
              />
              <StatCard
                title="Response Rate"
                subtitle="Application to view"
                value={`${stats.responseRate}%`}
                icon={MessageSquare}
                bgColor={colors.warning}
              />
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Jobs */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:col-span-2 rounded-lg shadow-sm border"
                style={{ backgroundColor: colors.background }}
              >
                <div className="p-6 border-b" style={{ borderColor: colors.gray100 }}>
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold" style={{ color: colors.text }}>Recent Job Postings</h3>
                    <motion.button 
                      whileHover={{ x: 5 }}
                      onClick={() => setActiveView('jobs')}
                      className="text-sm font-medium flex items-center gap-1 transition-colors"
                      style={{ color: colors.primary }}
                    >
                      View All
                      <ArrowRight className="h-4 w-4" />
                    </motion.button>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {jobs.slice(0, 3).length > 0 ? (
                    jobs.slice(0, 3).map((job, index) => (
                      <motion.div 
                        key={job.job_id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-100 transition-colors"
                        style={{ backgroundColor: colors.gray50 }}
                      >
                        <div className="flex items-center gap-4">
                          <div 
                            className="h-10 w-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${colors.primary}20` }}
                          >
                            <Briefcase className="h-5 w-5" style={{ color: colors.primary }} />
                          </div>
                          <div>
                            <h4 className="font-medium" style={{ color: colors.text }}>{job.title}</h4>
                            <div className="flex items-center gap-3 text-sm" style={{ color: colors.gray500 }}>
                              <span>{job.applications || 0} applications</span>
                              <span>•</span>
                              <span 
                                className={`px-2 py-0.5 rounded-full text-xs`}
                                style={{
                                  backgroundColor: job.status === 'Active' ? `${colors.success}20` : `${colors.warning}20`,
                                  color: job.status === 'Active' ? colors.success : colors.warning
                                }}
                              >
                                {job.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="text-sm" style={{ color: colors.gray500 }}>{getTimeAgo(job.posted_time)}</span>
                      </motion.div>
                    ))
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-8"
                    >
                      <Briefcase className="h-12 w-12 mx-auto mb-4" style={{ color: colors.gray400 }} />
                      <p style={{ color: colors.gray600 }}>No jobs posted yet</p>
                      <ThemedButton className="mt-2">
                        Post Your First Job
                      </ThemedButton>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* Quick Actions */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-lg shadow-sm border"
                style={{ backgroundColor: colors.background }}
              >
                <div className="p-6 border-b" style={{ borderColor: colors.gray100 }}>
                  <h3 className="text-lg font-semibold" style={{ color: colors.text }}>Quick Actions</h3>
                </div>
                <div className="p-6 space-y-3">
                  <motion.button 
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 rounded-lg transition-colors group"
                  >
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center group-hover:opacity-80 transition-opacity"
                      style={{ backgroundColor: `${colors.primary}20` }}
                    >
                      <Plus className="h-5 w-5" style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: colors.text }}>Post a New Job</p>
                      <p className="text-sm" style={{ color: colors.gray600 }}>Create and publish a job posting</p>
                    </div>
                  </motion.button>

                  <motion.button 
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 rounded-lg transition-colors group"
                  >
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center group-hover:opacity-80 transition-opacity"
                      style={{ backgroundColor: `${colors.success}20` }}
                    >
                      <Users className="h-5 w-5" style={{ color: colors.success }} />
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: colors.text }}>Review Applications</p>
                      <p className="text-sm" style={{ color: colors.gray600 }}>Check new candidate applications</p>
                    </div>
                  </motion.button>

                  <motion.button 
                    whileHover={{ scale: 1.02, x: 5 }}
                    onClick={() => setActiveView('analytics')}
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 rounded-lg transition-colors group"
                  >
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center group-hover:opacity-80 transition-opacity"
                      style={{ backgroundColor: `${colors.accent}20` }}
                    >
                      <BarChart3 className="h-5 w-5" style={{ color: colors.accent }} />
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: colors.text }}>View Analytics</p>
                      <p className="text-sm" style={{ color: colors.gray600 }}>Track job performance metrics</p>
                    </div>
                  </motion.button>

                  <motion.button 
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 rounded-lg transition-colors group"
                  >
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center group-hover:opacity-80 transition-opacity"
                      style={{ backgroundColor: `${colors.warning}20` }}
                    >
                      <Settings className="h-5 w-5" style={{ color: colors.warning }} />
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: colors.text }}>Company Profile</p>
                      <p className="text-sm" style={{ color: colors.gray600 }}>Update your company information</p>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {activeView === 'jobs' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Header */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center"
            >
              <div>
                <h2 className="text-2xl font-bold" style={{ color: colors.text }}>My Job Postings</h2>
                <p style={{ color: colors.gray600 }}>Manage and track your active job listings</p>
              </div>
              <ThemedButton>
                <Plus className="h-4 w-4 mr-2" />
                Post New Job
              </ThemedButton>
            </motion.div>

            {/* Filters */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-lg shadow-sm border p-6"
              style={{ backgroundColor: colors.background }}
            >
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
                    <input
                      type="text"
                      placeholder="Search jobs by title, location, or company..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ 
                        borderColor: colors.gray300,
                        focusRingColor: colors.primary 
                      }}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                    style={{ 
                      borderColor: colors.gray300,
                      focusRingColor: colors.primary 
                    }}
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="closed">Closed</option>
                  </select>
                  <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                    style={{ 
                      borderColor: colors.gray300,
                      focusRingColor: colors.primary 
                    }}
                  >
                    <option value="all">All Types</option>
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                  </select>
                  <ThemedButton variant="secondary">
                    <Filter className="h-4 w-4 mr-2" />
                    More Filters
                  </ThemedButton>
                </div>
              </div>
            </motion.div>

            {/* Jobs Summary */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <div className="border p-4 text-center rounded-lg" style={{ backgroundColor: colors.background }}>
                <p className="text-2xl font-bold" style={{ color: colors.primary }}>{stats.totalJobs}</p>
                <p className="text-sm" style={{ color: colors.gray600 }}>Total Jobs</p>
              </div>
              <div className="border p-4 text-center rounded-lg" style={{ backgroundColor: colors.background }}>
                <p className="text-2xl font-bold" style={{ color: colors.success }}>{stats.activeJobs}</p>
                <p className="text-sm" style={{ color: colors.gray600 }}>Active</p>
              </div>
              <div className="border p-4 text-center rounded-lg" style={{ backgroundColor: colors.background }}>
                <p className="text-2xl font-bold" style={{ color: colors.warning }}>
                  {jobs.filter(job => job.status === 'Paused').length}
                </p>
                <p className="text-sm" style={{ color: colors.gray600 }}>Paused</p>
              </div>
              <div className="border p-4 text-center rounded-lg" style={{ backgroundColor: colors.background }}>
                <p className="text-2xl font-bold" style={{ color: colors.gray600 }}>
                  {jobs.filter(job => job.status === 'Closed').length}
                </p>
                <p className="text-sm" style={{ color: colors.gray600 }}>Closed</p>
              </div>
            </motion.div>

            {/* Jobs Grid */}
            <AnimatePresence>
              {filteredJobs.length > 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                >
                  {filteredJobs.map((job, index) => (
                    <motion.div
                      key={job.job_id || job.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                    >
                      <JobCard job={job} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-lg shadow-sm border p-12 text-center"
                  style={{ backgroundColor: colors.background }}
                >
                  <Briefcase className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray400 }} />
                  <h3 className="text-xl font-semibold mb-2" style={{ color: colors.text }}>
                    {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' 
                      ? 'No jobs match your filters' 
                      : 'No jobs posted yet'
                    }
                  </h3>
                  <p className="mb-6" style={{ color: colors.gray600 }}>
                    {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                      ? 'Try adjusting your search criteria or filters'
                      : 'Get started by posting your first job listing'
                    }
                  </p>
                  {(!searchTerm && statusFilter === 'all' && typeFilter === 'all') ? (
                    <ThemedButton>
                      Post Your First Job
                    </ThemedButton>
                  ) : (
                    <ThemedButton 
                      variant="secondary"
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                        setTypeFilter('all');
                      }}
                    >
                      Clear Filters
                    </ThemedButton>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeView === 'applications' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl font-bold" style={{ color: colors.text }}>Applications</h2>
              <p style={{ color: colors.gray600 }}>Review and manage candidate applications</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="rounded-lg shadow-sm border p-8 text-center"
              style={{ backgroundColor: colors.background }}
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Users className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray400 }} />
              </motion.div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: colors.text }}>Applications Management</h3>
              <p className="mb-6 max-w-md mx-auto" style={{ color: colors.gray600 }}>
                This feature is coming soon! You'll be able to review, filter, and manage all candidate applications here. 
                Track application status, schedule interviews, and communicate with candidates.
              </p>
              <div className="flex justify-center gap-3">
                <ThemedButton>
                  Coming Soon
                </ThemedButton>
                <ThemedButton variant="secondary">
                  Get Notified
                </ThemedButton>
              </div>
              
              {/* Preview of what's coming */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 p-6 rounded-lg"
                style={{ backgroundColor: colors.gray50 }}
              >
                <h4 className="font-semibold mb-4" style={{ color: colors.text }}>What's Coming:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  {[
                    'Application tracking',
                    'Interview scheduling', 
                    'Candidate messaging',
                    'Resume parsing',
                    'Status management',
                    'Bulk actions'
                  ].map((feature, index) => (
                    <motion.div 
                      key={feature}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + (index * 0.1) }}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
                      <span>{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {activeView === 'analytics' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl font-bold" style={{ color: colors.text }}>Analytics & Insights</h2>
              <p style={{ color: colors.gray600 }}>Track your job posting performance and get actionable insights</p>
            </motion.div>

            {/* Basic Analytics Based on Current Data */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Job Performance Overview */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-lg shadow-sm border p-6"
                style={{ backgroundColor: colors.background }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>Job Performance Overview</h3>
                {jobs.length > 0 ? (
                  <div className="space-y-4">
                    {jobs.slice(0, 5).map((job, index) => {
                      const applications = job.applications || 0;
                      const views = job.views || 0;
                      const rate = views > 0 ? Math.round((applications / views) * 100) : 0;
                      
                      return (
                        <motion.div 
                          key={job.job_id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 + (index * 0.1) }}
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: colors.gray50 }}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-sm" style={{ color: colors.text }}>{job.title}</h4>
                            <span className="text-sm font-medium" style={{ color: colors.primary }}>{rate}%</span>
                          </div>
                          <div className="flex justify-between text-xs mb-2" style={{ color: colors.gray600 }}>
                            <span>{applications} applications</span>
                            <span>{views} views</span>
                          </div>
                          <div className="w-full rounded-full h-2" style={{ backgroundColor: colors.gray200 }}>
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(rate, 100)}%` }}
                              transition={{ duration: 1, delay: 0.3 + (index * 0.1) }}
                              className="h-2 rounded-full"
                              style={{ backgroundColor: colors.primary }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-8"
                  >
                    <BarChart3 className="h-12 w-12 mx-auto mb-4" style={{ color: colors.gray400 }} />
                    <p style={{ color: colors.gray600 }}>No job data available</p>
                  </motion.div>
                )}
              </motion.div>

              {/* Summary Statistics */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-lg shadow-sm border p-6"
                style={{ backgroundColor: colors.background }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>Summary Statistics</h3>
                <div className="space-y-4">
                  {[
                    {
                      label: 'Average Applications per Job',
                      value: stats.totalJobs > 0 ? Math.round(stats.totalApplications / stats.totalJobs) : 0,
                      bgColor: `${colors.primary}20`,
                      textColor: colors.primary
                    },
                    {
                      label: 'Most Popular Work Type',
                      value: (() => {
                        const workTypes = jobs.reduce((acc, job) => {
                          const type = job.work_type || 'Full Time';
                          acc[type] = (acc[type] || 0) + 1;
                          return acc;
                        }, {});
                        return Object.keys(workTypes).reduce((a, b) => 
                          workTypes[a] > workTypes[b] ? a : b, 'Full Time'
                        );
                      })(),
                      bgColor: `${colors.success}20`,
                      textColor: colors.success
                    },
                    {
                      label: 'Active Job Ratio',
                      value: `${stats.totalJobs > 0 ? Math.round((stats.activeJobs / stats.totalJobs) * 100) : 0}%`,
                      bgColor: `${colors.accent}20`,
                      textColor: colors.accent
                    },
                    {
                      label: 'Overall Response Rate',
                      value: `${stats.responseRate}%`,
                      bgColor: `${colors.warning}20`,
                      textColor: colors.warning
                    }
                  ].map((stat, index) => (
                    <motion.div 
                      key={stat.label}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + (index * 0.1) }}
                      className="flex justify-between items-center p-3 rounded-lg"
                      style={{ backgroundColor: stat.bgColor }}
                    >
                      <span className="text-sm font-medium" style={{ color: colors.gray700 }}>{stat.label}</span>
                      <span className="text-lg font-bold" style={{ color: stat.textColor }}>
                        {stat.value}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Advanced Analytics Coming Soon */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-lg shadow-sm border p-8 text-center"
              style={{ backgroundColor: colors.background }}
            >
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <BarChart3 className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray400 }} />
              </motion.div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: colors.text }}>Advanced Analytics</h3>
              <p className="mb-6" style={{ color: colors.gray600 }}>
                Detailed analytics and insights about your job postings performance will be available here soon.
              </p>
              <ThemedButton>
                Coming Soon
              </ThemedButton>
            </motion.div>
          </motion.div>
        )}
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t" style={{ 
        backgroundColor: colors.background,
        borderColor: colors.gray200 
      }}>
        <div className="grid grid-cols-4 gap-1">
          {[
            { view: 'overview', icon: BarChart3, label: 'Overview' },
            { view: 'jobs', icon: Briefcase, label: 'Jobs' },
            { view: 'applications', icon: Users, label: 'Applications' },
            { view: 'analytics', icon: TrendingUp, label: 'Analytics' }
          ].map((item) => (
            <motion.button
              key={item.view}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveView(item.view)}
              className="p-4 text-center"
              style={{
                color: activeView === item.view ? colors.primary : colors.gray500
              }}
            >
              <item.icon className="h-5 w-5 mx-auto mb-1" />
              <span className="text-xs">{item.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main App with Theme Provider
const App = () => {
  return (
    <ThemeProvider>
      <EmployerDashboard />
    </ThemeProvider>
  );
};

export default App;