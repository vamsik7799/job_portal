import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search, MapPin, BookmarkPlus, Bookmark, ChevronDown, 
  DollarSign, Building, Users, Star, X, ExternalLink, 
  Briefcase, Calendar, Award, Clock, Filter, SortAsc,
  TrendingUp, Eye, Target, CheckCircle, AlertCircle,
  ArrowRight, RefreshCw, Settings, Info, Send, Heart,
  Share2, Bell, BellOff, Shield, Loader, ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, ThemeProvider } from '../components/common/ColorPalette';

// Enhanced Configuration
const JOB_CONFIG = {
  jobsPerPage: 12,
  maxSkillsDisplay: 8,
  maxRequirementsDisplay: 5,
  maxBenefitsDisplay: 6,
  autoSaveDelay: 1000,
  searchDebounceDelay: 300,
  apiRetryAttempts: 3,
  apiTimeout: 10000
};

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const API_ENDPOINTS = {
  jobs: '/jobs',
  savedJobs: '/jobs/saved',
  applications: '/applications',
  auth: '/auth',
  profile: '/profile'
};

const FILTER_OPTIONS = {
  jobTypes: [
    { value: '', label: 'All Types' },
    { value: 'full-time', label: 'Full Time' },
    { value: 'part-time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'freelance', label: 'Freelance' }
  ],
  experienceLevels: [
    { value: '', label: 'All Levels' },
    { value: 'entry', label: 'Entry Level (0-2 years)' },
    { value: 'mid', label: 'Mid Level (2-5 years)' },
    { value: 'senior', label: 'Senior Level (5+ years)' },
    { value: 'lead', label: 'Lead/Executive' }
  ],
  salaryRanges: [
    { value: '', label: 'Any Salary' },
    { value: '40000', label: '$40,000+' },
    { value: '60000', label: '$60,000+' },
    { value: '80000', label: '$80,000+' },
    { value: '100000', label: '$100,000+' },
    { value: '120000', label: '$120,000+' }
  ],
  timeFilters: [
    { value: '', label: 'Any Time' },
    { value: '1', label: 'Last 24 hours' },
    { value: '7', label: 'Last 7 days' },
    { value: '30', label: 'Last 30 days' }
  ],
  sortOptions: [
    { value: 'relevance', label: 'Relevance' },
    { value: 'date', label: 'Date Posted' },
    { value: 'salary', label: 'Salary (High to Low)' },
    { value: 'match', label: 'Best Match' }
  ]
};

const SKILL_KEYWORDS = [
  'JavaScript', 'Python', 'Java', 'TypeScript', 'React', 'Node.js', 'SQL', 'C++', 
  'HTML', 'CSS', 'Angular', 'Vue', 'Docker', 'AWS', 'Git', 'MongoDB', 'PostgreSQL',
  'Machine Learning', 'Data Science', 'DevOps', 'Kubernetes', 'Agile', 'Scrum',
  'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Flutter', 'React Native',
  'GraphQL', 'Redis', 'Elasticsearch', 'Firebase', 'GCP', 'Azure', 'CI/CD'
];

const BENEFIT_KEYWORDS = [
  'health insurance', 'dental', 'vision', '401k', 'retirement', 'vacation',
  'flexible', 'remote', 'work from home', 'gym', 'wellness', 'bonus',
  'stock options', 'equity', 'training', 'conference', 'education'
];

// API Service
const apiService = {
  request: async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    return data;
  }
};

// Enhanced Authentication Hook
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAuthStatus = useCallback(async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await apiService.request('/auth/verify', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('authToken');
      }
    } catch (error) {
      console.error('Auth verification failed:', error);
      localStorage.removeItem('authToken');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const login = useCallback(async (credentials) => {
    try {
      const response = await apiService.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });

      if (response.success) {
        localStorage.setItem('authToken', response.token);
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      }
      throw new Error(response.message || 'Login failed');
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  return { user, isAuthenticated, loading, login, logout, checkAuthStatus };
};

// Utility Functions
const extractSkills = (text) => {
  if (!text) return [];
  const textLower = text.toLowerCase();
  const foundSkills = SKILL_KEYWORDS.filter(skill => 
    textLower.includes(skill.toLowerCase())
  );
  return [...new Set(foundSkills)].slice(0, JOB_CONFIG.maxSkillsDisplay);
};

const extractRequirements = (text) => {
  if (!text) return [];
  const requirementKeywords = ['bachelor', 'master', 'degree', 'experience', 'years', 'required', 'must have'];
  const sentences = text.split(/[.!?]+/);
  return sentences
    .filter(sentence => 
      requirementKeywords.some(keyword => 
        sentence.toLowerCase().includes(keyword)
      )
    )
    .slice(0, JOB_CONFIG.maxRequirementsDisplay)
    .map(req => req.trim())
    .filter(req => req.length > 10);
};

const extractBenefits = (text) => {
  if (!text) return [];
  const textLower = text.toLowerCase();
  const foundBenefits = BENEFIT_KEYWORDS.filter(benefit => 
    textLower.includes(benefit)
  );
  return foundBenefits.slice(0, JOB_CONFIG.maxBenefitsDisplay);
};

const calculateMatchScore = (job, searchQuery, filters) => {
  if (!searchQuery && !Object.values(filters).some(Boolean)) {
    return Math.floor(Math.random() * 30 + 70);
  }
  
  let score = 50;
  const queryTerms = searchQuery.toLowerCase().split(' ').filter(term => term.length > 2);
  const jobText = `${job.title} ${job.description} ${job.company}`.toLowerCase();
  
  // Search query matching
  queryTerms.forEach(term => {
    if (job.title.toLowerCase().includes(term)) score += 25;
    else if (job.skills.some(skill => skill.toLowerCase().includes(term))) score += 20;
    else if (jobText.includes(term)) score += 10;
  });
  
  // Exact title match bonus
  if (job.title.toLowerCase().includes(searchQuery.toLowerCase())) score += 15;
  
  // Filter matching bonuses
  if (filters.remote && job.badges.includes('Remote')) score += 10;
  if (filters.jobType && job.badges.some(badge => 
    badge.toLowerCase().includes(filters.jobType.toLowerCase())
  )) score += 10;
  
  return Math.min(score, 99);
};

// Search Debounce Hook
const useSearchDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Enhanced Job Data Hook with CRUD Operations
const useJobData = () => {
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);
  const [totalJobs, setTotalJobs] = useState(0);
  const { isAuthenticated, user } = useAuth();

  // Fetch Jobs with Filters
  const fetchJobs = useCallback(async (filters = {}, page = 1) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: JOB_CONFIG.jobsPerPage.toString(),
        ...filters
      });

      const response = await apiService.request(`${API_ENDPOINTS.jobs}?${queryParams}`);
      
      if (response.success || response.data) {
        const jobsData = response.data || response;
        const mappedJobs = jobsData.map(job => ({
          id: job._id || job.id,
          title: job.title || 'Untitled Position',
          company: job.company_name || job.company || 'Unknown Company',
          location: job.location || 'Remote',
          salary: job.salary || job.normalized_salary 
            ? `$${Number(job.salary || job.normalized_salary).toLocaleString()}/year`
            : 'Competitive salary',
          salaryNum: Number(job.salary || job.normalized_salary) || 0,
          badges: [
            job.job_type || job.formatted_work_type,
            job.remote_allowed === true || job.remote_allowed === '1.0' ? 'Remote' : null,
            job.experience_level
          ].filter(Boolean),
          description: job.description || 'No description available',
          jobUrl: job.job_posting_url || job.external_url || null,
          skills: job.skills || extractSkills(job.description || ''),
          requirements: job.requirements || extractRequirements(job.description || ''),
          benefits: job.benefits || extractBenefits(job.description || ''),
          postedDate: job.posted_date || job.createdAt || new Date().toISOString(),
          companySize: job.company_size || null,
          department: job.department || null,
          employerId: job.employer_id || job.employerId,
          isUrgent: job.urgent || false,
          isFeatured: job.featured || false,
          applicationDeadline: job.application_deadline,
          matchScore: job.match_score || Math.floor(Math.random() * 30 + 70)
        }));

        setJobs(mappedJobs);
        setTotalJobs(response.total || response.count || mappedJobs.length);
        setLastFetch(new Date());
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError(err.message || 'Failed to load jobs. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Saved Jobs
  const fetchSavedJobs = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await apiService.request(API_ENDPOINTS.savedJobs, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });

      if (response.success || response.data) {
        const savedData = response.data || response;
        const savedJobIds = new Set(savedData.map(saved => saved.job_id || saved.jobId));
        setSavedJobs(savedJobIds);
      }
    } catch (err) {
      console.error('Error fetching saved jobs:', err);
    }
  }, [isAuthenticated]);

  // Fetch Applied Jobs
  const fetchAppliedJobs = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await apiService.request(API_ENDPOINTS.applications, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });

      if (response.success || response.data) {
        const appliedData = response.data || response;
        const appliedJobIds = new Set(appliedData.map(app => app.job_id || app.jobId));
        setAppliedJobs(appliedJobIds);
      }
    } catch (err) {
      console.error('Error fetching applied jobs:', err);
    }
  }, [isAuthenticated]);

  // Save/Unsave Job
  const toggleSaveJob = useCallback(async (jobId) => {
    if (!isAuthenticated) {
      alert('Please log in to save jobs');
      return;
    }

    try {
      const isSaved = savedJobs.has(jobId);
      
      if (isSaved) {
        await apiService.request(`${API_ENDPOINTS.savedJobs}/${jobId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
        });
        setSavedJobs(prev => {
          const updated = new Set(prev);
          updated.delete(jobId);
          return updated;
        });
      } else {
        await apiService.request(API_ENDPOINTS.savedJobs, {
          method: 'POST',
          headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
          body: JSON.stringify({ job_id: jobId })
        });
        setSavedJobs(prev => new Set([...prev, jobId]));
      }
    } catch (err) {
      console.error('Error toggling save job:', err);
      setError('Failed to save job. Please try again.');
    }
  }, [isAuthenticated, savedJobs]);

  // Apply to Job
  const applyToJob = useCallback(async (jobId, applicationData = {}) => {
    if (!isAuthenticated) {
      alert('Please log in to apply to jobs');
      return;
    }

    try {
      const response = await apiService.request(API_ENDPOINTS.applications, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
        body: JSON.stringify({
          job_id: jobId,
          cover_letter: applicationData.coverLetter || '',
          resume_url: applicationData.resumeUrl || '',
          ...applicationData
        })
      });

      if (response.success) {
        setAppliedJobs(prev => new Set([...prev, jobId]));
        return response;
      }
      throw new Error(response.message || 'Application failed');
    } catch (err) {
      console.error('Error applying to job:', err);
      throw err;
    }
  }, [isAuthenticated]);

  return {
    jobs,
    savedJobs,
    appliedJobs,
    loading,
    error,
    lastFetch,
    totalJobs,
    fetchJobs,
    fetchSavedJobs,
    fetchAppliedJobs,
    toggleSaveJob,
    applyToJob
  };
};

// Suggestion Dropdown Component
const SuggestionDropdown = ({ 
  suggestions, 
  onSelect, 
  isVisible, 
  icon: Icon, 
  placeholder,
  maxItems = 8 
}) => {
  const { colors } = useTheme();
  
  if (!isVisible || suggestions.length === 0) return null;

  return (
    <div 
      className="absolute left-0 right-0 top-full mt-1 shadow-lg rounded-lg z-50 max-h-60 overflow-y-auto border animate-in slide-in-from-top-2"
      style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}
    >
      {suggestions.slice(0, maxItems).map((suggestion, idx) => (
        <div
          key={idx}
          className="flex items-center gap-2 px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm border-b last:border-b-0 transition-colors"
          style={{ 
            borderColor: colors.gray200,
            color: colors.text
          }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSelect(suggestion)}
        >
          <Icon className="h-4 w-4 flex-shrink-0" style={{ color: colors.gray500 }} />
          <span>{suggestion}</span>
        </div>
      ))}
    </div>
  );
};

// Filter Badge Component
const FilterBadge = ({ label, onRemove, color = 'primary' }) => {
  const { colors } = useTheme();
  const badgeColor = colors[color] || colors.primary;
  
  return (
    <span 
      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium animate-in fade-in"
      style={{
        backgroundColor: `${badgeColor}20`,
        color: badgeColor
      }}
    >
      {label}
      <button
        onClick={onRemove}
        className="hover:opacity-70 transition-opacity"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
};

// Stats Card Component
const StatsCard = ({ icon: Icon, value, label, color = 'primary' }) => {
  const { colors } = useTheme();
  const cardColor = colors[color] || colors.primary;
  
  return (
    <div 
      className="text-center p-4 rounded-lg border transition-all hover:shadow-md"
      style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}
    >
      <div className="flex items-center justify-center mb-2">
        <Icon className="h-6 w-6" style={{ color: cardColor }} />
      </div>
      <div className="text-2xl font-bold" style={{ color: cardColor }}>
        {value}
      </div>
      <div className="text-sm" style={{ color: colors.gray600 }}>{label}</div>
    </div>
  );
};

// Application Modal Component
const ApplicationModal = ({ job, isOpen, onClose, onSubmit }) => {
  const { colors } = useTheme();
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    
    try {
      await onSubmit(job.id, {
        coverLetter,
        resumeFile
      });
      onClose();
    } catch (error) {
      console.error('Application failed:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold" style={{ color: colors.text }}>
              Apply to {job.title}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Cover Letter
              </label>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={6}
                className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:outline-none"
                style={{
                  borderColor: colors.gray300,
                  backgroundColor: colors.background
                }}
                placeholder="Write a compelling cover letter..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Resume
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResumeFile(e.target.files[0])}
                className="w-full p-3 border rounded-lg"
                style={{
                  borderColor: colors.gray300,
                  backgroundColor: colors.background
                }}
              />
              <p className="text-sm mt-1" style={{ color: colors.gray600 }}>
                Supported formats: PDF, DOC, DOCX (Max 5MB)
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-semibold transition-all disabled:opacity-50"
                style={{
                  backgroundColor: colors.primary,
                  color: colors.background
                }}
              >
                {submitting ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Submit Application
                  </>
                )}
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 border rounded-lg font-semibold transition-colors"
                style={{
                  borderColor: colors.gray300,
                  color: colors.gray700,
                  backgroundColor: colors.background
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main FindJobs Component
const FindJobs = () => {
  const { colors } = useTheme();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const {
    jobs,
    savedJobs,
    appliedJobs,
    loading,
    error,
    lastFetch,
    totalJobs,
    fetchJobs,
    fetchSavedJobs,
    fetchAppliedJobs,
    toggleSaveJob,
    applyToJob
  } = useJobData();

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [filters, setFilters] = useState({
    jobType: '',
    experience: '',
    salary: '',
    remote: false,
    postedWithin: ''
  });
  const [sortBy, setSortBy] = useState('relevance');

  // UI States
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedJob, setSelectedJob] = useState(null);
  const [viewedJobs, setViewedJobs] = useState(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedJobForApplication, setSelectedJobForApplication] = useState(null);

  // Suggestion States
  const [showJobSuggestions, setShowJobSuggestions] = useState(false);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);

  // Debounced search values
  const debouncedSearchQuery = useSearchDebounce(searchQuery, JOB_CONFIG.searchDebounceDelay);
  const debouncedLocationQuery = useSearchDebounce(locationQuery, JOB_CONFIG.searchDebounceDelay);

  // Extract unique values for suggestions
  const { jobTitles, skillSuggestions, locationSuggestions } = useMemo(() => {
    const titles = new Set();
    const skills = new Set();
    const locations = new Set();

    jobs.forEach(job => {
      titles.add(job.title);
      locations.add(job.location);
      job.skills.forEach(skill => skills.add(skill));
    });

    return {
      jobTitles: Array.from(titles).sort(),
      skillSuggestions: Array.from(skills).sort(),
      locationSuggestions: Array.from(locations).sort()
    };
  }, [jobs]);

  // Filtered suggestions based on user input
  const filteredJobSuggestions = useMemo(() => {
    if (!debouncedSearchQuery) return [];
    const query = debouncedSearchQuery.toLowerCase();
    
    const titleMatches = jobTitles.filter(title =>
      title.toLowerCase().includes(query)
    ).slice(0, 5);
    
    const skillMatches = skillSuggestions.filter(skill =>
      skill.toLowerCase().includes(query) && 
      !titleMatches.some(title => title.toLowerCase().includes(skill.toLowerCase()))
    ).slice(0, 3);
    
    return [...titleMatches, ...skillMatches];
  }, [debouncedSearchQuery, jobTitles, skillSuggestions]);

  const filteredLocationSuggestions = useMemo(() => {
    if (!debouncedLocationQuery) return [];
    const query = debouncedLocationQuery.toLowerCase();
    
    return locationSuggestions.filter(location =>
      location.toLowerCase().includes(query)
    ).slice(0, 8);
  }, [debouncedLocationQuery, locationSuggestions]);

  // Calculate total pages
  const totalPages = Math.ceil(totalJobs / JOB_CONFIG.jobsPerPage);

  // Build search filters
  const buildSearchFilters = useCallback(() => {
    const searchFilters = {};
    
    if (debouncedSearchQuery) searchFilters.search = debouncedSearchQuery;
    if (debouncedLocationQuery) searchFilters.location = debouncedLocationQuery;
    if (filters.jobType) searchFilters.job_type = filters.jobType;
    if (filters.experience) searchFilters.experience = filters.experience;
    if (filters.salary) searchFilters.min_salary = filters.salary;
    if (filters.remote) searchFilters.remote = 'true';
    if (filters.postedWithin) searchFilters.posted_within = filters.postedWithin;
    if (sortBy && sortBy !== 'relevance') searchFilters.sort = sortBy;

    return searchFilters;
  }, [debouncedSearchQuery, debouncedLocationQuery, filters, sortBy]);

  // Event Handlers
  const handleSearch = useCallback(async () => {
    setCurrentPage(1);
    setShowJobSuggestions(false);
    setShowLocationSuggestions(false);
    
    const searchFilters = buildSearchFilters();
    await fetchJobs(searchFilters, 1);
    
    if (jobs.length > 0 && (!selectedJob || !jobs.find(job => job.id === selectedJob.id))) {
      setSelectedJob(jobs[0]);
    }
  }, [buildSearchFilters, fetchJobs, jobs, selectedJob]);

  const handlePageChange = useCallback(async (page) => {
    setCurrentPage(page);
    const searchFilters = buildSearchFilters();
    await fetchJobs(searchFilters, page);
  }, [buildSearchFilters, fetchJobs]);

  const handleJobSelect = useCallback((job) => {
    setSelectedJob(job);
    setViewedJobs(prev => new Set([...prev, job.id]));
  }, []);

  const handleSaveJob = useCallback(async (jobId, event) => {
    event?.stopPropagation();
    await toggleSaveJob(jobId);
  }, [toggleSaveJob]);

  const handleApplyToJob = useCallback((job) => {
    if (!isAuthenticated) {
      alert('Please log in to apply to jobs');
      return;
    }
    
    setSelectedJobForApplication(job);
    setShowApplicationModal(true);
  }, [isAuthenticated]);

  const handleApplicationSubmit = useCallback(async (jobId, applicationData) => {
    try {
      await applyToJob(jobId, applicationData);
      setShowApplicationModal(false);
      setSelectedJobForApplication(null);
      alert('Application submitted successfully!');
    } catch (error) {
      alert('Failed to submit application. Please try again.');
    }
  }, [applyToJob]);

  const clearAllFilters = useCallback(() => {
    setFilters({
      jobType: '',
      experience: '',
      salary: '',
      remote: false,
      postedWithin: ''
    });
    setSearchQuery('');
    setLocationQuery('');
    setCurrentPage(1);
    setSortBy('relevance');
  }, []);

  const removeFilter = useCallback((filterKey, value = null) => {
    if (filterKey === 'search') {
      setSearchQuery('');
    } else if (filterKey === 'location') {
      setLocationQuery('');
    } else {
      setFilters(prev => ({
        ...prev,
        [filterKey]: value ?? (typeof prev[filterKey] === 'boolean' ? false : '')
      }));
    }
    setCurrentPage(1);
  }, []);

  // Get active filter badges
  const activeFilters = useMemo(() => {
    const badges = [];
    
    if (searchQuery) badges.push({ key: 'search', label: `Search: ${searchQuery}` });
    if (locationQuery) badges.push({ key: 'location', label: `Location: ${locationQuery}` });
    if (filters.jobType) badges.push({ key: 'jobType', label: `Type: ${filters.jobType}` });
    if (filters.experience) badges.push({ key: 'experience', label: `Experience: ${filters.experience}` });
    if (filters.salary) badges.push({ key: 'salary', label: `Salary: $${filters.salary}+` });
    if (filters.remote) badges.push({ key: 'remote', label: 'Remote only' });
    if (filters.postedWithin) badges.push({ key: 'postedWithin', label: `Posted within ${filters.postedWithin} days` });
    
    return badges;
  }, [searchQuery, locationQuery, filters]);

  // Effects
  useEffect(() => {
    const initialFetch = async () => {
      await fetchJobs();
      if (isAuthenticated) {
        await fetchSavedJobs();
        await fetchAppliedJobs();
      }
    };
    
    if (!authLoading) {
      initialFetch();
    }
  }, [fetchJobs, fetchSavedJobs, fetchAppliedJobs, isAuthenticated, authLoading]);

  useEffect(() => {
    if (jobs.length > 0 && !selectedJob) {
      setSelectedJob(jobs[0]);
    }
  }, [jobs, selectedJob]);

  // Auto-search when debounced values change
  useEffect(() => {
    if (debouncedSearchQuery !== searchQuery || debouncedLocationQuery !== locationQuery) {
      return; // Don't search while user is still typing
    }
    handleSearch();
  }, [debouncedSearchQuery, debouncedLocationQuery]);

  // Loading State
  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="text-center">
          <div 
            className="animate-spin h-12 w-12 border-4 border-t-transparent rounded-full mx-auto mb-4"
            style={{ borderColor: `${colors.primary} transparent transparent transparent` }}
          />
          <p className="text-lg font-medium" style={{ color: colors.text }}>
            Finding amazing opportunities for you...
          </p>
          <p className="text-sm mt-2" style={{ color: colors.gray600 }}>
            {authLoading ? 'Verifying authentication...' : 'Loading job listings from database'}
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 mx-auto mb-4" style={{ color: colors.error }} />
          <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text }}>
            Unable to Load Jobs
          </h2>
          <p className="mb-6" style={{ color: colors.gray600 }}>{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => fetchJobs()}
              className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors"
              style={{ 
                backgroundColor: colors.primary,
                color: colors.background
              }}
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 border rounded-lg font-medium transition-colors"
              style={{
                borderColor: colors.gray300,
                color: colors.gray700,
                backgroundColor: colors.background
              }}
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background, color: colors.text }}>
      {/* Enhanced Header with Search */}
      <div className="pt-12 pb-10 text-white relative overflow-hidden" style={{ 
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`
      }}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">
              Find Your Dream Job
            </h1>
            <p className="text-lg opacity-90">
              Discover {totalJobs.toLocaleString()} opportunities from top companies
            </p>
            {lastFetch && (
              <p className="text-sm opacity-75 mt-2">
                Last updated: {lastFetch.toLocaleTimeString()}
              </p>
            )}
            {isAuthenticated && (
              <p className="text-sm opacity-90 mt-2">
                Welcome back, {user?.name || user?.email}!
              </p>
            )}
          </div>

          {/* Enhanced Search Bar */}
          <div className="flex flex-col lg:flex-row items-center gap-4 max-w-4xl mx-auto">
            {/* Job Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
              <input
                type="text"
                placeholder="Job title, skills, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowJobSuggestions(true)}
                onBlur={() => setTimeout(() => setShowJobSuggestions(false), 200)}
                className="w-full pl-10 pr-10 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  color: colors.text,
                  backgroundColor: colors.background,
                  boxShadow: `0 0 0 2px ${colors.primary}40`
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 hover:opacity-70 transition-opacity"
                  style={{ color: colors.gray500 }}
                >
                  <X className="h-5 w-5" />
                </button>
              )}

              <SuggestionDropdown
                suggestions={filteredJobSuggestions}
                onSelect={(suggestion) => {
                  setSearchQuery(suggestion);
                  setShowJobSuggestions(false);
                }}
                isVisible={showJobSuggestions}
                icon={Search}
                placeholder="Search jobs and skills..."
              />
            </div>

            {/* Location Input */}
            <div className="relative flex-1 w-full">
              <MapPin className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
              <input
                type="text"
                placeholder='City, province, or "remote"'
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                onFocus={() => setShowLocationSuggestions(true)}
                onBlur={() => setTimeout(() => setShowLocationSuggestions(false), 200)}
                className="w-full pl-10 pr-10 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  color: colors.text,
                  backgroundColor: colors.background,
                  boxShadow: `0 0 0 2px ${colors.primary}40`
                }}
              />
              {locationQuery && (
                <button
                  onClick={() => setLocationQuery('')}
                  className="absolute right-3 top-3 hover:opacity-70 transition-opacity"
                  style={{ color: colors.gray500 }}
                >
                  <X className="h-5 w-5" />
                </button>
              )}

              <SuggestionDropdown
                suggestions={filteredLocationSuggestions}
                onSelect={(suggestion) => {
                  setLocationQuery(suggestion);
                  setShowLocationSuggestions(false);
                }}
                isVisible={showLocationSuggestions}
                icon={MapPin}
                placeholder="Search locations..."
              />
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              className="flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition-all hover:scale-105 whitespace-nowrap"
              style={{
                backgroundColor: colors.accent,
                color: colors.background,
                boxShadow: `0 4px 12px ${colors.accent}30`
              }}
            >
              <Search className="h-5 w-5" />
              Search Jobs
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Filters Panel */}
      <div className="border-b" style={{ backgroundColor: colors.surface, borderColor: colors.gray200 }}>
        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Quick Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
            {/* Job Type Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Job Type
              </label>
              <select
                value={filters.jobType}
                onChange={(e) => setFilters(prev => ({ ...prev, jobType: e.target.value }))}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text
                }}
              >
                {FILTER_OPTIONS.jobTypes.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Level Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Experience Level
              </label>
              <select
                value={filters.experience}
                onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text
                }}
              >
                {FILTER_OPTIONS.experienceLevels.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Salary Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Minimum Salary
              </label>
              <select
                value={filters.salary}
                onChange={(e) => setFilters(prev => ({ ...prev, salary: e.target.value }))}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text
                }}
              >
                {FILTER_OPTIONS.salaryRanges.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Posted Within Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Posted Within
              </label>
              <select
                value={filters.postedWithin}
                onChange={(e) => setFilters(prev => ({ ...prev, postedWithin: e.target.value }))}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text
                }}
              >
                {FILTER_OPTIONS.timeFilters.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Remote Work Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                Work Style
              </label>
              <div className="flex items-center h-12 px-4 border rounded-lg" style={{ 
                backgroundColor: colors.background, 
                borderColor: colors.gray300 
              }}>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.remote}
                    onChange={(e) => setFilters(prev => ({ ...prev, remote: e.target.checked }))}
                    className="mr-3 rounded"
                    style={{ accentColor: colors.primary }}
                  />
                  <span style={{ color: colors.text }}>Remote only</span>
                </label>
              </div>
            </div>
          </div>

          {/* Active Filters and Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex-1">
              {/* Active Filter Badges */}
              {activeFilters.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-sm font-medium" style={{ color: colors.text }}>
                    Active filters:
                  </span>
                  {activeFilters.map((filter, index) => (
                    <FilterBadge
                      key={index}
                      label={filter.label}
                      onRemove={() => removeFilter(filter.key)}
                      color="primary"
                    />
                  ))}
                </div>
              )}
              
              {/* Results Count and Clear Filters */}
              <div className="flex items-center gap-4">
                <div className="text-sm font-medium" style={{ color: colors.text }}>
                  {totalJobs.toLocaleString()} jobs found
                  {activeFilters.length > 0 && (
                    <span style={{ color: colors.gray600 }}>
                      {" "}with filters applied
                    </span>
                  )}
                </div>
                {activeFilters.length > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-sm underline hover:opacity-80 transition-opacity flex items-center gap-1"
                    style={{ color: colors.primary }}
                  >
                    <X className="h-3 w-3" />
                    Clear all filters
                  </button>
                )}
              </div>
            </div>

            {/* Sort and Advanced Filters */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                style={{
                  borderColor: colors.gray300,
                  color: colors.gray700,
                  backgroundColor: showAdvancedFilters ? colors.gray50 : colors.background
                }}
              >
                <Filter className="h-4 w-4" />
                <span className="hidden sm:inline">Advanced</span>
              </button>
              
              <div className="flex items-center gap-2">
                <SortAsc className="h-4 w-4" style={{ color: colors.gray600 }} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="p-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                  style={{ 
                    backgroundColor: colors.background, 
                    borderColor: colors.gray300,
                    color: colors.text
                  }}
                >
                  {FILTER_OPTIONS.sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {showAdvancedFilters && (
            <div className="mt-6 p-4 border rounded-lg animate-in slide-in-from-top-2" style={{
              backgroundColor: colors.background,
              borderColor: colors.gray200
            }}>
              <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                <Settings className="h-5 w-5" />
                Advanced Filters
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                    Company Size
                  </label>
                  <select
                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background, 
                      borderColor: colors.gray300,
                      color: colors.text
                    }}
                  >
                    <option value="">Any Size</option>
                    <option value="startup">Startup (1-50)</option>
                    <option value="small">Small (51-200)</option>
                    <option value="medium">Medium (201-1000)</option>
                    <option value="large">Large (1000+)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                    Industry
                  </label>
                  <select
                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background, 
                      borderColor: colors.gray300,
                      color: colors.text
                    }}
                  >
                    <option value="">All Industries</option>
                    <option value="technology">Technology</option>
                    <option value="finance">Finance</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="education">Education</option>
                    <option value="retail">Retail</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                    Job Features
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2 rounded" style={{ accentColor: colors.primary }} />
                      <span className="text-sm" style={{ color: colors.text }}>Urgent hiring</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2 rounded" style={{ accentColor: colors.primary }} />
                      <span className="text-sm" style={{ color: colors.text }}>Featured jobs</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Results Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: colors.text }}>
              {searchQuery || locationQuery || activeFilters.length > 0 ? 'Search Results' : 'Recommended Jobs'}
            </h2>
            <p className="mt-1" style={{ color: colors.gray600 }}>
              {jobs.length > 0 ? (
                <>
                  Showing {((currentPage - 1) * JOB_CONFIG.jobsPerPage) + 1}-{Math.min(currentPage * JOB_CONFIG.jobsPerPage, jobs.length)} of {totalJobs.toLocaleString()} jobs
                </>
              ) : (
                'No jobs match your criteria'
              )}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchJobs()}
              className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              style={{
                borderColor: colors.gray300,
                color: colors.gray700,
                backgroundColor: colors.background
              }}
            >
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            
            <button
              className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              style={{
                borderColor: colors.gray300,
                color: colors.gray700,
                backgroundColor: colors.background
              }}
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">Saved ({savedJobs.size})</span>
            </button>
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List */}
          <div className="lg:col-span-1 space-y-4">
            {jobs.length > 0 ? (
              <>
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className={`rounded-lg p-4 border cursor-pointer transition-all duration-200 hover:shadow-md relative ${
                      selectedJob?.id === job.id ? 'ring-2' : ''
                    }`}
                    style={{ 
                      backgroundColor: selectedJob?.id === job.id ? colors.surface : colors.background,
                      borderColor: selectedJob?.id === job.id ? colors.primary : colors.gray200,
                      ringColor: colors.primary
                    }}
                    onClick={() => handleJobSelect(job)}
                  >
                    {/* Job Header */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg leading-tight truncate" style={{ color: colors.text }}>
                            {job.title}
                          </h3>
                          {job.isUrgent && (
                            <span 
                              className="text-xs px-2 py-1 rounded-full font-medium"
                              style={{ 
                                backgroundColor: `${colors.error}20`,
                                color: colors.error
                              }}
                            >
                              URGENT
                            </span>
                          )}
                          {job.isFeatured && (
                            <span 
                              className="text-xs px-2 py-1 rounded-full font-medium"
                              style={{ 
                                backgroundColor: `${colors.warning}20`,
                                color: colors.warning
                              }}
                            >
                              ⭐ FEATURED
                            </span>
                          )}
                          {appliedJobs.has(job.id) && (
                            <span 
                              className="text-xs px-2 py-1 rounded-full font-medium"
                              style={{ 
                                backgroundColor: `${colors.success}20`,
                                color: colors.success
                              }}
                            >
                              Applied
                            </span>
                          )}
                        </div>
                        
                        <p className="text-sm mb-1 font-medium" style={{ color: colors.gray600 }}>
                          {job.company}
                        </p>
                        
                        <div className="flex items-center gap-2 text-sm mb-2" style={{ color: colors.gray500 }}>
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{job.location}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm mb-3" style={{ color: colors.gray600 }}>
                          <DollarSign className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{job.salary}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={(e) => handleSaveJob(job.id, e)}
                        className="p-2 rounded-full transition-colors ml-2 flex-shrink-0"
                        style={{ 
                          backgroundColor: savedJobs.has(job.id) ? `${colors.primary}20` : 'transparent'
                        }}
                      >
                        {savedJobs.has(job.id) ? 
                          <Bookmark className="h-5 w-5" style={{ color: colors.primary }} /> : 
                          <BookmarkPlus className="h-5 w-5" style={{ color: colors.gray400 }} />
                        }
                      </button>
                    </div>

                    {/* Job Badges */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.badges.slice(0, 3).map((badge, i) => (
                        <span 
                          key={i} 
                          className="text-xs px-2 py-1 rounded-full font-medium"
                          style={{
                            backgroundColor: `${colors.primary}20`,
                            color: colors.primary
                          }}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    {/* Skills Preview */}
                    {job.skills.length > 0 && (
                      <div className="mb-3">
                        <div className="flex flex-wrap gap-1">
                          {job.skills.slice(0, 3).map((skill, i) => (
                            <span 
                              key={i}
                              className="text-xs px-2 py-1 rounded-full"
                              style={{
                                backgroundColor: `${colors.success}10`,
                                color: colors.success
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                          {job.skills.length > 3 && (
                            <span 
                              className="text-xs px-2 py-1 rounded-full"
                              style={{
                                backgroundColor: colors.gray100,
                                color: colors.gray600
                              }}
                            >
                              +{job.skills.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Job Footer */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="h-4 w-4" style={{ color: colors.warning }} />
                        <span className="font-medium" style={{ color: colors.text }}>
                          {job.matchScore}% match
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs" style={{ color: colors.gray500 }}>
                        <Clock className="h-3 w-3" />
                        {new Date(job.postedDate).toLocaleDateString()}
                      </div>
                    </div>

                    {/* View Indicator */}
                    {viewedJobs.has(job.id) && (
                      <div className="absolute top-2 left-2">
                        <Eye className="h-4 w-4" style={{ color: colors.primary }} />
                      </div>
                    )}
                  </div>
                ))}

                {/* Enhanced Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 p-4 border rounded-lg" style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.gray200
                  }}>
                    <div className="text-sm" style={{ color: colors.gray600 }}>
                      Page {currentPage} of {totalPages} ({totalJobs} total jobs)
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePageChange(1)}
                        disabled={currentPage === 1}
                        className="px-3 py-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        style={{
                          backgroundColor: colors.background,
                          borderColor: colors.gray300,
                          color: colors.text
                        }}
                      >
                        First
                      </button>
                      
                      <button
                        onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        style={{
                          backgroundColor: colors.background,
                          borderColor: colors.gray300,
                          color: colors.text
                        }}
                      >
                        Previous
                      </button>
                      
                      <span className="px-4 py-2 font-medium" style={{ color: colors.text }}>
                        {currentPage}
                      </span>
                      
                      <button
                        onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        style={{
                          backgroundColor: colors.background,
                          borderColor: colors.gray300,
                          color: colors.text
                        }}
                      >
                        Next
                      </button>
                      
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        style={{
                          backgroundColor: colors.background,
                          borderColor: colors.gray300,
                          color: colors.text
                        }}
                      >
                        Last
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 border rounded-lg" style={{ borderColor: colors.gray200 }}>
                <Briefcase className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray300 }} />
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text }}>
                  No jobs found
                </h3>
                <p className="mb-6" style={{ color: colors.gray600 }}>
                  {activeFilters.length > 0 
                    ? "Try adjusting your search criteria or removing some filters"
                    : "We couldn't find any jobs matching your search"
                  }
                </p>
                <div className="flex gap-3 justify-center">
                  {activeFilters.length > 0 && (
                    <button
                      onClick={clearAllFilters}
                      className="px-6 py-3 rounded-lg font-medium transition-colors"
                      style={{
                        backgroundColor: colors.primary,
                        color: colors.background
                      }}
                    >
                      Clear All Filters
                    </button>
                  )}
                  <button
                    onClick={() => fetchJobs()}
                    className="px-6 py-3 border rounded-lg font-medium transition-colors"
                    style={{
                      borderColor: colors.gray300,
                      color: colors.gray700,
                      backgroundColor: colors.background
                    }}
                  >
                    Refresh Jobs
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Job Details Panel */}
          <div className="lg:col-span-2">
            {selectedJob ? (
              <div className="sticky top-4">
                <div className="rounded-lg border p-6 shadow-sm" style={{ 
                  backgroundColor: colors.surface, 
                  borderColor: colors.gray200 
                }}>
                  {/* Job Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
                          {selectedJob.title}
                        </h1>
                        <span 
                          className="text-sm px-3 py-1 rounded-full font-medium"
                          style={{
                            backgroundColor: `${colors.warning}20`,
                            color: colors.warning
                          }}
                        >
                          {selectedJob.matchScore}% match
                        </span>
                        {selectedJob.isUrgent && (
                          <span 
                            className="text-sm px-3 py-1 rounded-full font-medium"
                            style={{ 
                              backgroundColor: `${colors.error}20`,
                              color: colors.error
                            }}
                          >
                            🚨 URGENT
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 mb-4" style={{ color: colors.gray600 }}>
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4" />
                          <span className="font-medium">{selectedJob.company}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{selectedJob.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(selectedJob.postedDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-lg font-semibold mb-4" style={{ color: colors.primary }}>
                        <DollarSign className="h-5 w-5" />
                        {selectedJob.salary}
                      </div>

                      {/* Job Badges */}
                      <div className="flex flex-wrap gap-2 mb-6">
                        {selectedJob.badges.map((badge, i) => (
                          <span 
                            key={i} 
                            className="px-3 py-1 rounded-full text-sm font-medium"
                            style={{
                              backgroundColor: `${colors.primary}20`,
                              color: colors.primary
                            }}
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={(e) => handleSaveJob(selectedJob.id, e)}
                        className="p-3 rounded-full border transition-colors"
                        style={{
                          backgroundColor: savedJobs.has(selectedJob.id) ? `${colors.primary}10` : 'transparent',
                          borderColor: savedJobs.has(selectedJob.id) ? colors.primary : colors.gray300,
                          color: savedJobs.has(selectedJob.id) ? colors.primary : colors.gray600
                        }}
                      >
                        {savedJobs.has(selectedJob.id) ? 
                          <Bookmark className="h-5 w-5" /> : 
                          <BookmarkPlus className="h-5 w-5" />
                        }
                      </button>
                    </div>
                  </div>

                  {/* Skills Section */}
                  {selectedJob.skills.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: colors.text }}>
                        <Award className="h-5 w-5" />
                        Skills & Technologies
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedJob.skills.map((skill, i) => (
                          <span 
                            key={i}
                            className="px-3 py-1 rounded-full text-sm font-medium"
                            style={{
                              backgroundColor: `${colors.primary}10`,
                              color: colors.primary
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Job Description */}
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3" style={{ color: colors.text }}>
                      Job Description
                    </h3>
                    <div className="prose max-w-none">
                      <p className="leading-relaxed whitespace-pre-line" style={{ color: colors.gray700 }}>
                        {selectedJob.description}
                      </p>
                    </div>
                  </div>

                  {/* Requirements Section */}
                  {selectedJob.requirements.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-3" style={{ color: colors.text }}>
                        Requirements
                      </h3>
                      <ul className="space-y-2">
                        {selectedJob.requirements.map((req, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 mt-1 flex-shrink-0" style={{ color: colors.success }} />
                            <span style={{ color: colors.gray700 }}>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Benefits Section */}
                  {selectedJob.benefits.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-3" style={{ color: colors.text }}>
                        Benefits & Perks
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedJob.benefits.map((benefit, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 flex-shrink-0" style={{ color: colors.success }} />
                            <span className="text-sm capitalize" style={{ color: colors.gray700 }}>
                              {benefit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Company Info */}
                  {(selectedJob.companySize || selectedJob.department) && (
                    <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: colors.gray50 }}>
                      <h3 className="font-semibold mb-2" style={{ color: colors.text }}>
                        About the Company
                      </h3>
                      <div className="space-y-2">
                        {selectedJob.companySize && (
                          <div className="flex items-center gap-2" style={{ color: colors.gray600 }}>
                            <Users className="h-4 w-4" />
                            <span>Company size: {selectedJob.companySize}</span>
                          </div>
                        )}
                        {selectedJob.department && (
                          <div className="flex items-center gap-2" style={{ color: colors.gray600 }}>
                            <Building className="h-4 w-4" />
                            <span>Department: {selectedJob.department}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-6 border-t" style={{ borderColor: colors.gray200 }}>
                    <button
                      onClick={() => handleApplyToJob(selectedJob)}
                      disabled={appliedJobs.has(selectedJob.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-semibold transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:scale-100"
                      style={{
                        backgroundColor: appliedJobs.has(selectedJob.id) ? colors.success : colors.primary,
                        color: colors.background
                      }}
                    >
                      {appliedJobs.has(selectedJob.id) ? (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          Applied Successfully
                        </>
                      ) : (
                        <>
                          <ArrowRight className="h-5 w-5" />
                          Apply Now
                        </>
                      )}
                    </button>

                    {selectedJob.jobUrl && (
                      <button
                        onClick={() => window.open(selectedJob.jobUrl, '_blank', 'noopener,noreferrer')}
                        className="px-4 py-3 border rounded-lg font-semibold transition-all hover:scale-105"
                        style={{
                          borderColor: colors.gray300,
                          color: colors.gray700,
                          backgroundColor: colors.background
                        }}
                      >
                        <ExternalLink className="h-5 w-5" />
                      </button>
                    )}
                  </div>

                  {/* Application Tips */}
                  <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
                    <h4 className="font-semibold mb-2 flex items-center gap-2" style={{ color: colors.primary }}>
                      <Target className="h-4 w-4" />
                      💡 Application Tips
                    </h4>
                    <ul className="text-sm space-y-1" style={{ color: colors.primary }}>
                      <li>• Tailor your resume to highlight the skills mentioned above</li>
                      <li>• Research {selectedJob.company} and their recent projects</li>
                      <li>• Prepare specific examples that demonstrate your experience</li>
                      <li>• Write a compelling cover letter that shows your enthusiasm</li>
                    </ul>
                  </div>

                  {/* Similar Jobs Suggestion */}
                  <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: `${colors.success}10` }}>
                    <h4 className="font-semibold mb-2 flex items-center gap-2" style={{ color: colors.success }}>
                      <TrendingUp className="h-4 w-4" />
                      Similar Opportunities
                    </h4>
                    <p className="text-sm" style={{ color: colors.success }}>
                      Based on this job, you might also be interested in similar {selectedJob.title} positions at other companies.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery(selectedJob.title);
                        handleSearch();
                      }}
                      className="mt-2 text-sm font-medium underline hover:opacity-80 transition-opacity"
                      style={{ color: colors.success }}
                    >
                      Search similar jobs →
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-96 rounded-lg border-2 border-dashed" style={{ borderColor: colors.gray300 }}>
                <div className="text-center">
                  <Briefcase className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray300 }} />
                  <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text }}>
                    Select a job to view details
                  </h3>
                  <p style={{ color: colors.gray600 }}>
                    Click on any job from the list to see more information and apply
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Quick Stats Footer */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard
            icon={Briefcase}
            value={totalJobs.toLocaleString()}
            label="Available Jobs"
            color="primary"
          />
          <StatsCard
            icon={Bookmark}
            value={savedJobs.size}
            label="Saved Jobs"
            color="success"
          />
          <StatsCard
            icon={CheckCircle}
            value={appliedJobs.size}
            label="Applications Sent"
            color="accent"
          />
          <StatsCard
            icon={Eye}
            value={viewedJobs.size}
            label="Jobs Viewed"
            color="warning"
          />
        </div>

        {/* Quick Actions Section */}
        <div className="mt-8 p-6 rounded-lg border" style={{ 
          backgroundColor: colors.surface, 
          borderColor: colors.gray200 
        }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
            <Star className="h-5 w-5" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => {
                setFilters(prev => ({ ...prev, remote: true }));
                handleSearch();
              }}
              className="flex items-center gap-3 p-4 border rounded-lg hover:shadow-md transition-all"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.gray200,
                color: colors.text
              }}
            >
              <div className="p-2 rounded-full" style={{ backgroundColor: `${colors.primary}20` }}>
                <MapPin className="h-5 w-5" style={{ color: colors.primary }} />
              </div>
              <div className="text-left">
                <h4 className="font-medium">Remote Jobs Only</h4>
                <p className="text-sm" style={{ color: colors.gray600 }}>
                  Filter for remote opportunities
                </p>
              </div>
            </button>

            <button
              onClick={() => {
                setFilters(prev => ({ ...prev, postedWithin: '7' }));
                handleSearch();
              }}
              className="flex items-center gap-3 p-4 border rounded-lg hover:shadow-md transition-all"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.gray200,
                color: colors.text
              }}
            >
              <div className="p-2 rounded-full" style={{ backgroundColor: `${colors.success}20` }}>
                <Clock className="h-5 w-5" style={{ color: colors.success }} />
              </div>
              <div className="text-left">
                <h4 className="font-medium">Latest Jobs</h4>
                <p className="text-sm" style={{ color: colors.gray600 }}>
                  Posted in last 7 days
                </p>
              </div>
            </button>

            <button
              onClick={() => {
                setFilters(prev => ({ ...prev, salary: '100000' }));
                handleSearch();
              }}
              className="flex items-center gap-3 p-4 border rounded-lg hover:shadow-md transition-all"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.gray200,
                color: colors.text
              }}
            >
              <div className="p-2 rounded-full" style={{ backgroundColor: `${colors.warning}20` }}>
                <DollarSign className="h-5 w-5" style={{ color: colors.warning }} />
              </div>
              <div className="text-left">
                <h4 className="font-medium">High Salary</h4>
                <p className="text-sm" style={{ color: colors.gray600 }}>
                  $100,000+ positions
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Job Search Tips */}
        <div className="mt-8 p-6 rounded-lg" style={{ 
          backgroundColor: `${colors.primary}05`,
          border: `1px solid ${colors.primary}30`
        }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: colors.primary }}>
            <Info className="h-5 w-5" />
            💡 Job Search Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2" style={{ color: colors.text }}>Search Effectively</h4>
              <ul className="text-sm space-y-1" style={{ color: colors.gray700 }}>
                <li>• Use specific job titles for better matches</li>
                <li>• Try searching by skills (e.g., "React", "Python")</li>
                <li>• Include location preferences in your search</li>
                <li>• Set up filters to narrow down results</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2" style={{ color: colors.text }}>Application Best Practices</h4>
              <ul className="text-sm space-y-1" style={{ color: colors.gray700 }}>
                <li>• Save interesting jobs to apply later</li>
                <li>• Read job descriptions thoroughly</li>
                <li>• Check company websites for culture fit</li>
                <li>• Apply quickly to newly posted jobs</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-12 text-center">
          <p className="text-sm mb-4" style={{ color: colors.gray600 }}>
            Can't find what you're looking for?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={clearAllFilters}
              className="px-6 py-3 border rounded-lg font-medium transition-colors"
              style={{
                borderColor: colors.gray300,
                color: colors.gray700,
                backgroundColor: colors.background
              }}
            >
              Clear All Filters
            </button>
            <button
              onClick={() => {
                setSearchQuery('');
                setLocationQuery('');
                fetchJobs();
              }}
              className="px-6 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: colors.primary,
                color: colors.background
              }}
            >
              Browse All Jobs
            </button>
          </div>
        </div>
      </div>

      {/* Application Modal */}
      <ApplicationModal
        job={selectedJobForApplication}
        isOpen={showApplicationModal}
        onClose={() => {
          setShowApplicationModal(false);
          setSelectedJobForApplication(null);
        }}
        onSubmit={handleApplicationSubmit}
      />
    </div>
  );
};

export default FindJobs;