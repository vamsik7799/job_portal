//src/pages/JobList.js

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, ThemeProvider } from '../components/common/ColorPalette';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, Search, Filter, Plus, Edit3, Pause, Play, Copy, Trash2,
  MoreVertical, Eye, Users, MapPin, DollarSign, Clock, Calendar,
  TrendingUp, AlertCircle, CheckCircle, RefreshCw, FileText,
  BarChart3, Settings, Download, Share2, Star, ArrowUpDown
} from 'lucide-react';

const JobList = () => {
  const { colors } = useTheme();
  const navigate = useNavigate();

  // State management
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    jobType: 'all',
    location: 'all',
    dateRange: 'all'
  });
  const [sortBy, setSortBy] = useState('newest');
  const [selectedJobs, setSelectedJobs] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockJobs = [
      {
        job_id: 1,
        title: 'Senior Frontend Developer',
        location: 'Toronto, ON',
        salary: { min: 120000, max: 160000, currency: 'CAD' },
        jobType: 'Full-time',
        status: 'Active',
        applications: 24,
        views: 156,
        posted_date: '2024-01-15',
        expires_date: '2024-02-15',
        description: 'Join our team to build amazing user experiences...',
        requirements: 'React, TypeScript, 5+ years experience',
        remote_allowed: true,
        department: 'Engineering',
        experience_level: 'Senior'
      },
      {
        job_id: 2,
        title: 'UI/UX Designer',
        location: 'Vancouver, BC',
        salary: { min: 90000, max: 120000, currency: 'CAD' },
        jobType: 'Full-time',
        status: 'Paused',
        applications: 18,
        views: 98,
        posted_date: '2024-01-10',
        expires_date: '2024-02-10',
        description: 'Design beautiful and intuitive interfaces...',
        requirements: 'Figma, Adobe Creative Suite, 3+ years',
        remote_allowed: true,
        department: 'Design',
        experience_level: 'Mid'
      },
      {
        job_id: 3,
        title: 'Backend Engineer',
        location: 'Calgary, AB',
        salary: { min: 110000, max: 140000, currency: 'CAD' },
        jobType: 'Full-time',
        status: 'Draft',
        applications: 0,
        views: 12,
        posted_date: '2024-01-20',
        expires_date: '2024-02-20',
        description: 'Build scalable backend systems...',
        requirements: 'Node.js, Python, AWS, 4+ years',
        remote_allowed: false,
        department: 'Engineering',
        experience_level: 'Senior'
      },
      {
        job_id: 4,
        title: 'Product Manager',
        location: 'Remote',
        salary: { min: 130000, max: 170000, currency: 'CAD' },
        jobType: 'Full-time',
        status: 'Expired',
        applications: 45,
        views: 234,
        posted_date: '2023-12-01',
        expires_date: '2024-01-01',
        description: 'Lead product strategy and development...',
        requirements: 'Product management, 6+ years, MBA preferred',
        remote_allowed: true,
        department: 'Product',
        experience_level: 'Senior'
      }
    ];

    setTimeout(() => {
      setJobs(mockJobs);
      setFilteredJobs(mockJobs);
      setLoading(false);
    }, 1000);
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = jobs;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.department?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(job => job.status.toLowerCase() === filters.status.toLowerCase());
    }

    // Job type filter
    if (filters.jobType !== 'all') {
      filtered = filtered.filter(job => job.jobType.toLowerCase() === filters.jobType.toLowerCase());
    }

    // Location filter
    if (filters.location !== 'all') {
      if (filters.location === 'remote') {
        filtered = filtered.filter(job => job.remote_allowed);
      } else {
        filtered = filtered.filter(job => job.location.includes(filters.location));
      }
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filters.dateRange) {
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3);
          break;
      }
      
      filtered = filtered.filter(job => new Date(job.posted_date) >= filterDate);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.posted_date) - new Date(a.posted_date);
        case 'oldest':
          return new Date(a.posted_date) - new Date(b.posted_date);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'applications':
          return b.applications - a.applications;
        case 'views':
          return b.views - a.views;
        case 'salary':
          return (b.salary.max || 0) - (a.salary.max || 0);
        default:
          return 0;
      }
    });

    setFilteredJobs(filtered);
  }, [jobs, searchTerm, filters, sortBy]);

  // Job actions
  const handleJobAction = async (jobId, action) => {
    try {
      switch (action) {
        case 'edit':
          navigate(`/post-job?edit=${jobId}`);
          break;
        case 'pause':
          setJobs(prev => prev.map(job => 
            job.job_id === jobId ? { ...job, status: 'Paused' } : job
          ));
          break;
        case 'resume':
          setJobs(prev => prev.map(job => 
            job.job_id === jobId ? { ...job, status: 'Active' } : job
          ));
          break;
        case 'duplicate':
          const jobToDuplicate = jobs.find(job => job.job_id === jobId);
          if (jobToDuplicate) {
            const newJob = {
              ...jobToDuplicate,
              job_id: Date.now(),
              title: `${jobToDuplicate.title} (Copy)`,
              status: 'Draft',
              applications: 0,
              views: 0,
              posted_date: new Date().toISOString().split('T')[0]
            };
            setJobs(prev => [newJob, ...prev]);
          }
          break;
        case 'delete':
          if (window.confirm('Are you sure you want to delete this job posting?')) {
            setJobs(prev => prev.filter(job => job.job_id !== jobId));
          }
          break;
        case 'view-applications':
          navigate(`/view-applicants/${jobId}`);
          break;
        case 'view-analytics':
          navigate(`/job-analytics/${jobId}`);
          break;
      }
      setActionMenu(null);
    } catch (error) {
      console.error('Error performing job action:', error);
    }
  };

  // Bulk actions
  const handleBulkAction = (action) => {
    switch (action) {
      case 'pause':
        setJobs(prev => prev.map(job => 
          selectedJobs.includes(job.job_id) ? { ...job, status: 'Paused' } : job
        ));
        break;
      case 'resume':
        setJobs(prev => prev.map(job => 
          selectedJobs.includes(job.job_id) ? { ...job, status: 'Active' } : job
        ));
        break;
      case 'delete':
        if (window.confirm(`Delete ${selectedJobs.length} selected jobs?`)) {
          setJobs(prev => prev.filter(job => !selectedJobs.includes(job.job_id)));
        }
        break;
    }
    setSelectedJobs([]);
    setShowBulkActions(false);
  };

  const toggleJobSelection = (jobId) => {
    setSelectedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  const selectAllJobs = () => {
    if (selectedJobs.length === filteredJobs.length) {
      setSelectedJobs([]);
    } else {
      setSelectedJobs(filteredJobs.map(job => job.job_id));
    }
  };

  // Helper functions
  const formatSalary = (salary) => {
    if (!salary) return 'Salary not specified';
    if (salary.min && salary.max) {
      return `${salary.currency} ${salary.min.toLocaleString()} - ${salary.max.toLocaleString()}`;
    }
    return `${salary.currency} ${(salary.max || salary.min).toLocaleString()}`;
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return colors.success;
      case 'paused': return colors.warning;
      case 'draft': return colors.info;
      case 'expired': return colors.error;
      default: return colors.gray500;
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return CheckCircle;
      case 'paused': return Pause;
      case 'draft': return FileText;
      case 'expired': return AlertCircle;
      default: return Clock;
    }
  };

  // Statistics
  const stats = {
    total: jobs.length,
    active: jobs.filter(job => job.status === 'Active').length,
    paused: jobs.filter(job => job.status === 'Paused').length,
    draft: jobs.filter(job => job.status === 'Draft').length,
    expired: jobs.filter(job => job.status === 'Expired').length,
    totalApplications: jobs.reduce((sum, job) => sum + job.applications, 0),
    totalViews: jobs.reduce((sum, job) => sum + job.views, 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.gray50 }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <RefreshCw className="h-8 w-8 mx-auto mb-4 animate-spin" style={{ color: colors.primary }} />
          <p style={{ color: colors.gray600 }}>Loading job listings...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.gray50 }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold" style={{ color: colors.text }}>
              Job Management
            </h1>
            <p style={{ color: colors.gray600 }}>
              Manage and track your job postings
            </p>
          </div>
          <div className="flex gap-3 mt-4 sm:mt-0">
            <button
              onClick={() => navigate('/post-job')}
              className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors"
              style={{ backgroundColor: colors.primary, color: colors.background }}
            >
              <Plus className="h-5 w-5" />
              Post New Job
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8"
        >
          {[
            { label: 'Total Jobs', value: stats.total, icon: Briefcase, color: colors.primary },
            { label: 'Active', value: stats.active, icon: CheckCircle, color: colors.success },
            { label: 'Paused', value: stats.paused, icon: Pause, color: colors.warning },
            { label: 'Draft', value: stats.draft, icon: FileText, color: colors.info },
            { label: 'Expired', value: stats.expired, icon: AlertCircle, color: colors.error },
            { label: 'Applications', value: stats.totalApplications, icon: Users, color: colors.accent },
            { label: 'Views', value: stats.totalViews, icon: Eye, color: colors.primary }
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="p-4 rounded-lg border text-center"
                style={{ backgroundColor: colors.background }}
              >
                <Icon className="h-5 w-5 mx-auto mb-2" style={{ color: stat.color }} />
                <div className="text-xl font-bold" style={{ color: colors.text }}>
                  {stat.value}
                </div>
                <div className="text-xs" style={{ color: colors.gray600 }}>
                  {stat.label}
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-lg border p-6 mb-6"
          style={{ backgroundColor: colors.background }}
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
                <input
                  type="text"
                  placeholder="Search jobs by title, location, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                  style={{ 
                    borderColor: colors.gray300,
                    backgroundColor: colors.background,
                    color: colors.text
                  }}
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.gray300 }}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="draft">Draft</option>
                <option value="expired">Expired</option>
              </select>

              <select
                value={filters.jobType}
                onChange={(e) => setFilters(prev => ({ ...prev, jobType: e.target.value }))}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.gray300 }}
              >
                <option value="all">All Types</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.gray300 }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title A-Z</option>
                <option value="applications">Most Applications</option>
                <option value="views">Most Views</option>
                <option value="salary">Highest Salary</option>
              </select>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedJobs.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 pt-4 border-t"
              style={{ borderColor: colors.gray200 }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: colors.text }}>
                  {selectedJobs.length} job{selectedJobs.length !== 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleBulkAction('pause')}
                    className="px-3 py-2 text-sm border rounded-lg"
                    style={{ borderColor: colors.warning, color: colors.warning }}
                  >
                    <Pause className="h-4 w-4 inline mr-1" />
                    Pause
                  </button>
                  <button
                    onClick={() => handleBulkAction('resume')}
                    className="px-3 py-2 text-sm border rounded-lg"
                    style={{ borderColor: colors.success, color: colors.success }}
                  >
                    <Play className="h-4 w-4 inline mr-1" />
                    Resume
                  </button>
                  <button
                    onClick={() => handleBulkAction('delete')}
                    className="px-3 py-2 text-sm border rounded-lg"
                    style={{ borderColor: colors.error, color: colors.error }}
                  >
                    <Trash2 className="h-4 w-4 inline mr-1" />
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Job List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {filteredJobs.length > 0 ? (
            <div className="space-y-4">
              {/* Select All Header */}
              <div className="flex items-center gap-3 mb-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedJobs.length === filteredJobs.length && filteredJobs.length > 0}
                    onChange={selectAllJobs}
                    className="w-4 h-4 rounded"
                    style={{ accentColor: colors.primary }}
                  />
                  <span className="text-sm" style={{ color: colors.gray600 }}>
                    Select all ({filteredJobs.length})
                  </span>
                </label>
              </div>

              {/* Job Cards */}
              <AnimatePresence>
                {filteredJobs.map((job, index) => {
                  const StatusIcon = getStatusIcon(job.status);
                  const isSelected = selectedJobs.includes(job.job_id);
                  
                  return (
                    <motion.div
                      key={job.job_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className={`rounded-lg border hover:shadow-md transition-all duration-300 ${
                        isSelected ? 'ring-2' : ''
                      }`}
                      style={{ 
                        backgroundColor: colors.background,
                        borderColor: isSelected ? colors.primary : colors.gray200,
                        ringColor: isSelected ? colors.primary : 'transparent'
                      }}
                    >
                      <div className="p-6">
                        <div className="flex items-start justify-between">
                          {/* Job Info */}
                          <div className="flex items-start gap-4 flex-1">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleJobSelection(job.job_id)}
                              className="mt-1 w-4 h-4 rounded"
                              style={{ accentColor: colors.primary }}
                            />
                            
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-semibold" style={{ color: colors.text }}>
                                  {job.title}
                                </h3>
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                                     style={{
                                       backgroundColor: `${getStatusColor(job.status)}20`,
                                       color: getStatusColor(job.status)
                                     }}>
                                  <StatusIcon className="h-3 w-3" />
                                  {job.status}
                                </div>
                                {job.remote_allowed && (
                                  <span className="px-2 py-1 rounded-full text-xs"
                                        style={{
                                          backgroundColor: `${colors.success}20`,
                                          color: colors.success
                                        }}>
                                    Remote OK
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-sm mb-3" style={{ color: colors.gray600 }}>
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {job.location}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Briefcase className="h-4 w-4" />
                                  {job.jobType}
                                </span>
                                <span className="flex items-center gap-1">
                                  <DollarSign className="h-4 w-4" />
                                  {formatSalary(job.salary)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  Posted {new Date(job.posted_date).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="text-center p-3 rounded-lg" style={{ backgroundColor: colors.gray50 }}>
                                  <div className="flex items-center justify-center gap-1 mb-1">
                                    <Users className="h-4 w-4" style={{ color: colors.primary }} />
                                    <span className="text-lg font-bold" style={{ color: colors.primary }}>
                                      {job.applications}
                                    </span>
                                  </div>
                                  <p className="text-xs" style={{ color: colors.gray600 }}>Applications</p>
                                </div>
                                
                                <div className="text-center p-3 rounded-lg" style={{ backgroundColor: colors.gray50 }}>
                                  <div className="flex items-center justify-center gap-1 mb-1">
                                    <Eye className="h-4 w-4" style={{ color: colors.success }} />
                                    <span className="text-lg font-bold" style={{ color: colors.success }}>
                                      {job.views}
                                    </span>
                                  </div>
                                  <p className="text-xs" style={{ color: colors.gray600 }}>Views</p>
                                </div>
                                
                                <div className="text-center p-3 rounded-lg" style={{ backgroundColor: colors.gray50 }}>
                                  <div className="flex items-center justify-center gap-1 mb-1">
                                    <TrendingUp className="h-4 w-4" style={{ color: colors.accent }} />
                                    <span className="text-lg font-bold" style={{ color: colors.accent }}>
                                      {job.views > 0 ? Math.round((job.applications / job.views) * 100) : 0}%
                                    </span>
                                  </div>
                                  <p className="text-xs" style={{ color: colors.gray600 }}>Conversion</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="relative">
                            <button
                              onClick={() => setActionMenu(actionMenu === job.job_id ? null : job.job_id)}
                              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                              style={{ color: colors.gray400 }}
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>

                            <AnimatePresence>
                              {actionMenu === job.job_id && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                  className="absolute right-0 top-10 w-48 rounded-lg shadow-lg border z-10"
                                  style={{ backgroundColor: colors.background }}
                                >
                                  <div className="py-2">
                                    <button 
                                      onClick={() => handleJobAction(job.job_id, 'edit')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                      Edit Job
                                    </button>
                                    <button 
                                      onClick={() => handleJobAction(job.job_id, 'view-applications')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <Users className="h-4 w-4" />
                                      View Applications ({job.applications})
                                    </button>
                                    <button 
                                      onClick={() => handleJobAction(job.job_id, 'view-analytics')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <BarChart3 className="h-4 w-4" />
                                      View Analytics
                                    </button>
                                    <button 
                                      onClick={() => handleJobAction(job.job_id, 'duplicate')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <Copy className="h-4 w-4" />
                                      Duplicate
                                    </button>
                                    <hr className="my-1" />
                                    <button 
                                      onClick={() => handleJobAction(job.job_id, job.status === 'Active' ? 'pause' : 'resume')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      {job.status === 'Active' ? 
                                        <><Pause className="h-4 w-4" />Pause Job</> :
                                        <><Play className="h-4 w-4" />Resume Job</>
                                      }
                                    </button>
                                    <button 
                                      onClick={() => handleJobAction(job.job_id, 'delete')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 flex items-center gap-2"
                                      style={{ color: colors.error }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete Job
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16 rounded-lg border"
              style={{ backgroundColor: colors.background }}
            >
              <Briefcase className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray400 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: colors.text }}>
                {searchTerm || Object.values(filters).some(f => f !== 'all') 
                  ? 'No jobs match your filters' 
                  : 'No jobs posted yet'
                }
              </h3>
              <p className="mb-6" style={{ color: colors.gray600 }}>
                {searchTerm || Object.values(filters).some(f => f !== 'all')
                  ? 'Try adjusting your search criteria or filters'
                  : 'Get started by posting your first job listing'
                }
              </p>
              <button
                onClick={() => navigate('/post-job')}
                className="px-6 py-3 rounded-lg font-medium"
                style={{ backgroundColor: colors.primary, color: colors.background }}
              >
                <Plus className="h-5 w-5 inline mr-2" />
                Post Your First Job
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default JobList;