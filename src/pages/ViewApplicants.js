//src/pages/ViewApplicants.js

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, ThemeProvider } from '../components/common/ColorPalette';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Users, Search, Filter, Download, Mail, Phone, MapPin, Calendar,
  CheckCircle, XCircle, Clock, Star, Eye, MessageSquare, Briefcase,
  GraduationCap, Award, Globe, Linkedin, FileText, MoreVertical,
  ArrowLeft, RefreshCw, AlertCircle, TrendingUp, Target, Zap,
  User, Building, ChevronDown, ChevronUp, ExternalLink, Share2
} from 'lucide-react';

const ViewApplicants = () => {
  const { colors } = useTheme();
  const { jobId } = useParams();
  const navigate = useNavigate();

  // State management
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    experience: 'all',
    location: 'all',
    source: 'all'
  });
  const [sortBy, setSortBy] = useState('newest');
  const [selectedApplications, setSelectedApplications] = useState([]);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [expandedCard, setExpandedCard] = useState(null);
  const [actionMenu, setActionMenu] = useState(null);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockJob = {
      job_id: parseInt(jobId),
      title: 'Senior Frontend Developer',
      company: 'TechCorp Inc.',
      location: 'Toronto, ON',
      posted_date: '2024-01-15',
      status: 'Active',
      total_applications: 24
    };

    const mockApplications = [
      {
        application_id: 1,
        candidate_name: 'Sarah Johnson',
        candidate_email: 'sarah.johnson@email.com',
        candidate_phone: '+1 (416) 555-0123',
        location: 'Toronto, ON',
        status: 'new',
        applied_date: '2024-01-20T10:30:00Z',
        experience_years: 6,
        current_position: 'Frontend Developer',
        current_company: 'Digital Solutions Inc.',
        education: 'B.S. Computer Science - University of Toronto',
        skills: ['React', 'TypeScript', 'Node.js', 'GraphQL', 'AWS'],
        match_score: 92,
        resume_url: '/resumes/sarah_johnson.pdf',
        cover_letter: 'I am excited to apply for the Senior Frontend Developer position...',
        linkedin_url: 'https://linkedin.com/in/sarahjohnson',
        portfolio_url: 'https://sarahjohnson.dev',
        salary_expectation: 135000,
        source: 'Company Website',
        notes: '',
        availability: 'Immediate'
      },
      {
        application_id: 2,
        candidate_name: 'Michael Chen',
        candidate_email: 'michael.chen@email.com',
        candidate_phone: '+1 (647) 555-0456',
        location: 'Vancouver, BC',
        status: 'reviewing',
        applied_date: '2024-01-19T14:15:00Z',
        experience_years: 8,
        current_position: 'Senior Software Engineer',
        current_company: 'Tech Innovations Ltd.',
        education: 'M.S. Software Engineering - UBC',
        skills: ['React', 'Vue.js', 'Python', 'Docker', 'Kubernetes'],
        match_score: 88,
        resume_url: '/resumes/michael_chen.pdf',
        cover_letter: 'With over 8 years of experience in frontend development...',
        linkedin_url: 'https://linkedin.com/in/michaelchen',
        portfolio_url: 'https://michaechen.com',
        salary_expectation: 142000,
        source: 'LinkedIn',
        notes: 'Strong technical background, good culture fit',
        availability: '2 weeks notice'
      },
      {
        application_id: 3,
        candidate_name: 'Emily Rodriguez',
        candidate_email: 'emily.rodriguez@email.com',
        candidate_phone: '+1 (416) 555-0789',
        location: 'Toronto, ON',
        status: 'shortlisted',
        applied_date: '2024-01-18T09:45:00Z',
        experience_years: 4,
        current_position: 'Frontend Developer',
        current_company: 'StartupXYZ',
        education: 'B.A. Computer Science - York University',
        skills: ['React', 'JavaScript', 'CSS', 'Git', 'Figma'],
        match_score: 85,
        resume_url: '/resumes/emily_rodriguez.pdf',
        cover_letter: 'I would love to bring my passion for creating beautiful user interfaces...',
        linkedin_url: 'https://linkedin.com/in/emilyrodriguez',
        portfolio_url: 'https://emilyrodriguez.design',
        salary_expectation: 115000,
        source: 'Indeed',
        notes: 'Great portfolio, enthusiastic',
        availability: 'Immediate'
      },
      {
        application_id: 4,
        candidate_name: 'David Kim',
        candidate_email: 'david.kim@email.com',
        candidate_phone: '+1 (905) 555-0321',
        location: 'Mississauga, ON',
        status: 'rejected',
        applied_date: '2024-01-17T16:20:00Z',
        experience_years: 2,
        current_position: 'Junior Developer',
        current_company: 'WebDev Co.',
        education: 'Bootcamp Graduate - Lighthouse Labs',
        skills: ['JavaScript', 'React', 'HTML', 'CSS'],
        match_score: 65,
        resume_url: '/resumes/david_kim.pdf',
        cover_letter: 'I am a recent bootcamp graduate eager to grow my skills...',
        linkedin_url: 'https://linkedin.com/in/davidkim',
        portfolio_url: 'https://davidkim.dev',
        salary_expectation: 85000,
        source: 'Glassdoor',
        notes: 'Not enough experience for senior role',
        availability: 'Immediate'
      }
    ];

    setTimeout(() => {
      setJob(mockJob);
      setApplications(mockApplications);
      setFilteredApplications(mockApplications);
      setLoading(false);
    }, 1000);
  }, [jobId]);

  // Filter and search logic
  useEffect(() => {
    let filtered = applications;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.candidate_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.current_company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(app => app.status === filters.status);
    }

    // Experience filter
    if (filters.experience !== 'all') {
      const expRange = filters.experience.split('-');
      if (expRange.length === 2) {
        const [min, max] = expRange.map(Number);
        filtered = filtered.filter(app => 
          app.experience_years >= min && app.experience_years <= max
        );
      }
    }

    // Location filter
    if (filters.location !== 'all') {
      filtered = filtered.filter(app => 
        app.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Source filter
    if (filters.source !== 'all') {
      filtered = filtered.filter(app => app.source === filters.source);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.applied_date) - new Date(a.applied_date);
        case 'oldest':
          return new Date(a.applied_date) - new Date(b.applied_date);
        case 'name':
          return a.candidate_name.localeCompare(b.candidate_name);
        case 'match_score':
          return b.match_score - a.match_score;
        case 'experience':
          return b.experience_years - a.experience_years;
        case 'salary':
          return b.salary_expectation - a.salary_expectation;
        default:
          return 0;
      }
    });

    setFilteredApplications(filtered);
  }, [applications, searchTerm, filters, sortBy]);

  // Application actions
  const handleApplicationAction = async (applicationId, action, notes = '') => {
    try {
      switch (action) {
        case 'shortlist':
          setApplications(prev => prev.map(app =>
            app.application_id === applicationId 
              ? { ...app, status: 'shortlisted', notes } 
              : app
          ));
          break;
        case 'reject':
          setApplications(prev => prev.map(app =>
            app.application_id === applicationId 
              ? { ...app, status: 'rejected', notes } 
              : app
          ));
          break;
        case 'interview':
          setApplications(prev => prev.map(app =>
            app.application_id === applicationId 
              ? { ...app, status: 'interview', notes } 
              : app
          ));
          break;
        case 'hire':
          setApplications(prev => prev.map(app =>
            app.application_id === applicationId 
              ? { ...app, status: 'hired', notes } 
              : app
          ));
          break;
        case 'archive':
          setApplications(prev => prev.map(app =>
            app.application_id === applicationId 
              ? { ...app, status: 'archived', notes } 
              : app
          ));
          break;
      }
      setActionMenu(null);
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  // Bulk actions
  const handleBulkAction = (action) => {
    const confirmMessage = `${action} ${selectedApplications.length} selected applications?`;
    if (window.confirm(confirmMessage)) {
      setApplications(prev => prev.map(app =>
        selectedApplications.includes(app.application_id)
          ? { ...app, status: action }
          : app
      ));
      setSelectedApplications([]);
    }
  };

  // Helper functions
  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return colors.info;
      case 'reviewing': return colors.warning;
      case 'shortlisted': return colors.success;
      case 'interview': return colors.primary;
      case 'hired': return colors.success;
      case 'rejected': return colors.error;
      case 'archived': return colors.gray500;
      default: return colors.gray500;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'new': return Star;
      case 'reviewing': return Clock;
      case 'shortlisted': return CheckCircle;
      case 'interview': return MessageSquare;
      case 'hired': return Award;
      case 'rejected': return XCircle;
      case 'archived': return FileText;
      default: return Clock;
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 90) return colors.success;
    if (score >= 80) return colors.primary;
    if (score >= 70) return colors.warning;
    return colors.error;
  };

  // Statistics
  const stats = {
    total: applications.length,
    new: applications.filter(app => app.status === 'new').length,
    reviewing: applications.filter(app => app.status === 'reviewing').length,
    shortlisted: applications.filter(app => app.status === 'shortlisted').length,
    interview: applications.filter(app => app.status === 'interview').length,
    hired: applications.filter(app => app.status === 'hired').length,
    rejected: applications.filter(app => app.status === 'rejected').length,
    avgMatchScore: applications.length > 0 
      ? Math.round(applications.reduce((sum, app) => sum + app.match_score, 0) / applications.length)
      : 0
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
          <p style={{ color: colors.gray600 }}>Loading applications...</p>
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
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => navigate('/job-list')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: colors.gray600 }}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold" style={{ color: colors.text }}>
                {job?.title} - Applications
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm" style={{ color: colors.gray600 }}>
                <span className="flex items-center gap-1">
                  <Building className="h-4 w-4" />
                  {job?.company}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {job?.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Posted {job?.posted_date && new Date(job.posted_date).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => window.open(`/jobs/${jobId}`, '_blank')}
                className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-colors"
                style={{ borderColor: colors.gray300, color: colors.gray700 }}
              >
                <ExternalLink className="h-4 w-4" />
                View Job Posting
              </button>
              <button
                onClick={() => {/* Export applications */}}
                className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-colors"
                style={{ borderColor: colors.gray300, color: colors.gray700 }}
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8"
        >
          {[
            { label: 'Total', value: stats.total, icon: Users, color: colors.primary },
            { label: 'New', value: stats.new, icon: Star, color: colors.info },
            { label: 'Reviewing', value: stats.reviewing, icon: Clock, color: colors.warning },
            { label: 'Shortlisted', value: stats.shortlisted, icon: CheckCircle, color: colors.success },
            { label: 'Interview', value: stats.interview, icon: MessageSquare, color: colors.primary },
            { label: 'Hired', value: stats.hired, icon: Award, color: colors.success },
            { label: 'Rejected', value: stats.rejected, icon: XCircle, color: colors.error },
            { label: 'Avg Match', value: `${stats.avgMatchScore}%`, icon: Target, color: colors.accent }
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="p-4 rounded-lg border text-center hover:shadow-sm transition-shadow"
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
                  placeholder="Search by name, email, company, or skills..."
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
                <option value="new">New</option>
                <option value="reviewing">Reviewing</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="hired">Hired</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                value={filters.experience}
                onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.gray300 }}
              >
                <option value="all">All Experience</option>
                <option value="0-2">0-2 years</option>
                <option value="3-5">3-5 years</option>
                <option value="6-8">6-8 years</option>
                <option value="9-15">9+ years</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.gray300 }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A-Z</option>
                <option value="match_score">Highest Match</option>
                <option value="experience">Most Experience</option>
                <option value="salary">Salary Expectation</option>
              </select>

              <div className="flex border rounded-lg" style={{ borderColor: colors.gray300 }}>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-2 text-sm ${viewMode === 'cards' ? 'font-medium' : ''}`}
                  style={{
                    backgroundColor: viewMode === 'cards' ? colors.primary : 'transparent',
                    color: viewMode === 'cards' ? colors.background : colors.gray600
                  }}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-2 text-sm ${viewMode === 'table' ? 'font-medium' : ''}`}
                  style={{
                    backgroundColor: viewMode === 'table' ? colors.primary : 'transparent',
                    color: viewMode === 'table' ? colors.background : colors.gray600
                  }}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedApplications.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 pt-4 border-t"
              style={{ borderColor: colors.gray200 }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: colors.text }}>
                  {selectedApplications.length} application{selectedApplications.length !== 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleBulkAction('shortlisted')}
                    className="px-3 py-2 text-sm border rounded-lg"
                    style={{ borderColor: colors.success, color: colors.success }}
                  >
                    <CheckCircle className="h-4 w-4 inline mr-1" />
                    Shortlist
                  </button>
                  <button
                    onClick={() => handleBulkAction('rejected')}
                    className="px-3 py-2 text-sm border rounded-lg"
                    style={{ borderColor: colors.error, color: colors.error }}
                  >
                    <XCircle className="h-4 w-4 inline mr-1" />
                    Reject
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Applications List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {filteredApplications.length > 0 ? (
            <div className="space-y-4">
              <AnimatePresence>
                {filteredApplications.map((application, index) => {
                  const StatusIcon = getStatusIcon(application.status);
                  const isSelected = selectedApplications.includes(application.application_id);
                  const isExpanded = expandedCard === application.application_id;
                  
                  return (
                    <motion.div
                      key={application.application_id}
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
                          {/* Candidate Info */}
                          <div className="flex items-start gap-4 flex-1">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                setSelectedApplications(prev =>
                                  prev.includes(application.application_id)
                                    ? prev.filter(id => id !== application.application_id)
                                    : [...prev, application.application_id]
                                );
                              }}
                              className="mt-1 w-4 h-4 rounded"
                              style={{ accentColor: colors.primary }}
                            />
                            
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-semibold" style={{ color: colors.text }}>
                                  {application.candidate_name}
                                </h3>
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                                     style={{
                                       backgroundColor: `${getStatusColor(application.status)}20`,
                                       color: getStatusColor(application.status)
                                     }}>
                                  <StatusIcon className="h-3 w-3" />
                                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                </div>
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                                     style={{
                                       backgroundColor: `${getMatchScoreColor(application.match_score)}20`,
                                       color: getMatchScoreColor(application.match_score)
                                     }}>
                                  <Target className="h-3 w-3" />
                                  {application.match_score}% Match
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-sm mb-3" style={{ color: colors.gray600 }}>
                                <span className="flex items-center gap-1">
                                  <Briefcase className="h-4 w-4" />
                                  {application.current_position} at {application.current_company}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {application.location}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Award className="h-4 w-4" />
                                  {application.experience_years} years exp
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  Applied {new Date(application.applied_date).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-2 mb-4">
                                {application.skills.slice(0, 5).map((skill, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 rounded-full text-xs"
                                    style={{
                                      backgroundColor: `${colors.primary}10`,
                                      color: colors.primary
                                    }}
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {application.skills.length > 5 && (
                                  <span className="px-2 py-1 rounded-full text-xs" style={{ color: colors.gray600 }}>
                                    +{application.skills.length - 5} more
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-4 mb-4">
                                <div className="flex items-center gap-2">
                                  <Mail className="h-4 w-4" style={{ color: colors.gray500 }} />
                                  <a href={`mailto:${application.candidate_email}`} className="text-sm hover:underline" style={{ color: colors.primary }}>
                                    {application.candidate_email}
                                  </a>
                                </div>
                                {application.candidate_phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4" style={{ color: colors.gray500 }} />
                                    <a href={`tel:${application.candidate_phone}`} className="text-sm hover:underline" style={{ color: colors.primary }}>
                                      {application.candidate_phone}
                                    </a>
                                  </div>
                                )}
                                {application.linkedin_url && (
                                  <div className="flex items-center gap-2">
                                    <Linkedin className="h-4 w-4" style={{ color: colors.gray500 }} />
                                    <a href={application.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline" style={{ color: colors.primary }}>
                                      LinkedIn
                                    </a>
                                  </div>
                                )}
                              </div>

                              {/* Quick Actions */}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => window.open(application.resume_url, '_blank')}
                                  className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg hover:shadow-sm transition-colors"
                                  style={{ borderColor: colors.gray300, color: colors.gray700 }}
                                >
                                  <FileText className="h-4 w-4" />
                                  Resume
                                </button>
                                {application.portfolio_url && (
                                  <button
                                    onClick={() => window.open(application.portfolio_url, '_blank')}
                                    className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg hover:shadow-sm transition-colors"
                                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                                  >
                                    <Globe className="h-4 w-4" />
                                    Portfolio
                                  </button>
                                )}
                                <button
                                  onClick={() => setExpandedCard(isExpanded ? null : application.application_id)}
                                  className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg hover:shadow-sm transition-colors"
                                  style={{ borderColor: colors.gray300, color: colors.gray700 }}
                                >
                                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                  {isExpanded ? 'Less' : 'More'}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Actions Menu */}
                          <div className="relative">
                            <button
                              onClick={() => setActionMenu(actionMenu === application.application_id ? null : application.application_id)}
                              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                              style={{ color: colors.gray400 }}
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>

                            <AnimatePresence>
                              {actionMenu === application.application_id && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                  className="absolute right-0 top-10 w-48 rounded-lg shadow-lg border z-10"
                                  style={{ backgroundColor: colors.background }}
                                >
                                  <div className="py-2">
                                    <button 
                                      onClick={() => handleApplicationAction(application.application_id, 'shortlist')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                      style={{ color: colors.success }}
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                      Shortlist
                                    </button>
                                    <button 
                                      onClick={() => handleApplicationAction(application.application_id, 'interview')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                      style={{ color: colors.primary }}
                                    >
                                      <MessageSquare className="h-4 w-4" />
                                      Schedule Interview
                                    </button>
                                    <button 
                                      onClick={() => handleApplicationAction(application.application_id, 'hire')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                      style={{ color: colors.success }}
                                    >
                                      <Award className="h-4 w-4" />
                                      Hire
                                    </button>
                                    <hr className="my-1" />
                                    <button 
                                      onClick={() => handleApplicationAction(application.application_id, 'reject')}
                                      className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 flex items-center gap-2"
                                      style={{ color: colors.error }}
                                    >
                                      <XCircle className="h-4 w-4" />
                                      Reject
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-6 pt-6 border-t"
                              style={{ borderColor: colors.gray200 }}
                            >
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Education</h4>
                                  <p className="text-sm mb-4" style={{ color: colors.gray700 }}>{application.education}</p>
                                  
                                  <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Salary Expectation</h4>
                                  <p className="text-sm mb-4" style={{ color: colors.gray700 }}>
                                    CAD ${application.salary_expectation?.toLocaleString()} per year
                                  </p>
                                  
                                  <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Availability</h4>
                                  <p className="text-sm" style={{ color: colors.gray700 }}>{application.availability}</p>
                                </div>
                                
                                <div>
                                  <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Cover Letter</h4>
                                  <p className="text-sm mb-4" style={{ color: colors.gray700 }}>
                                    {application.cover_letter.substring(0, 200)}...
                                  </p>
                                  
                                  {application.notes && (
                                    <>
                                      <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Notes</h4>
                                      <p className="text-sm" style={{ color: colors.gray700 }}>{application.notes}</p>
                                    </>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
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
              <Users className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray400 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: colors.text }}>
                {searchTerm || Object.values(filters).some(f => f !== 'all') 
                  ? 'No applications match your filters' 
                  : 'No applications yet'
                }
              </h3>
              <p className="mb-6" style={{ color: colors.gray600 }}>
                {searchTerm || Object.values(filters).some(f => f !== 'all')
                  ? 'Try adjusting your search criteria or filters'
                  : 'Applications will appear here as candidates apply to this job'
                }
              </p>
              {(!searchTerm && Object.values(filters).every(f => f === 'all')) && (
                <button
                  onClick={() => navigator.share?.({
                    title: job?.title,
                    url: `${window.location.origin}/jobs/${jobId}`
                  })}
                  className="px-6 py-3 rounded-lg font-medium"
                  style={{ backgroundColor: colors.primary, color: colors.background }}
                >
                  <Share2 className="h-5 w-5 inline mr-2" />
                  Share Job Posting
                </button>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ViewApplicants;