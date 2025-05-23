// Updated FindJobs.js with search button, dropdowns, and persistent filters
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search, MapPin, BookmarkPlus, Bookmark, ChevronDown, 
  DollarSign, Building, Users, Star, X, ExternalLink, 
  Briefcase, Calendar, Award, Clock
} from 'lucide-react';
import { useTheme } from '../components/common/ColorPalette';
import { motion, AnimatePresence } from 'framer-motion';

const FindJobs = () => {
  // State management
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [allJobTitles, setAllJobTitles] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [allLocations, setAllLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search states with dropdowns
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [showJobSuggestions, setShowJobSuggestions] = useState(false);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [filteredJobSuggestions, setFilteredJobSuggestions] = useState([]);
  const [filteredLocationSuggestions, setFilteredLocationSuggestions] = useState([]);
  
  // Filter states (always visible)
  const [filters, setFilters] = useState({
    jobType: '',
    experience: '',
    salary: '',
    remote: false,
    postedWithin: ''
  });
  const [sortBy, setSortBy] = useState('relevance');
  
  // Job interaction states
  const [selectedJob, setSelectedJob] = useState(null);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [viewedJobs, setViewedJobs] = useState(new Set());
  
  // UI states
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage] = useState(10);

  const { theme } = useTheme();
  const colors = theme?.colors ?? {};
 

  // Extract unique values for dropdowns
  const extractDropdownData = useCallback((jobsData) => {
    const titles = new Set();
    const skills = new Set();
    const locations = new Set();

    jobsData.forEach(job => {
      // Extract job titles
      titles.add(job.title);
      
      // Extract skills
      if (job.skills) {
        job.skills.forEach(skill => skills.add(skill));
      }
      
      // Extract locations
      locations.add(job.location);
      
      // Extract skills from description
      const skillKeywords = [
        'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Java', 'C++', 'HTML', 'CSS',
        'TypeScript', 'Angular', 'Vue', 'Docker', 'AWS', 'Git', 'MongoDB', 'PostgreSQL',
        'Machine Learning', 'Data Science', 'DevOps', 'Kubernetes', 'Agile', 'Scrum'
      ];
      
      if (job.description) {
        skillKeywords.forEach(skill => {
          if (job.description.toLowerCase().includes(skill.toLowerCase())) {
            skills.add(skill);
          }
        });
      }
    });

    setAllJobTitles(Array.from(titles).sort());
    setAllSkills(Array.from(skills).sort());
    setAllLocations(Array.from(locations).sort());
  }, []);

  // Fetch jobs
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/jobs');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();

      const mappedJobs = data.map((job, index) => ({
        id: job.id || index + 1,
        title: job.title || 'Untitled Position',
        company: job.company_name || 'Unknown Company',
        location: job.location || 'Remote',
        salary: job.normalized_salary
          ? `$${Number(job.normalized_salary).toLocaleString()}/year`
          : 'Salary not disclosed',
        salaryNum: job.normalized_salary || 0,
        badges: [
          job.formatted_work_type, 
          job.remote_allowed === '1.0' ? 'Remote' : null,
          job.experience_level
        ].filter(Boolean),
        description: job.description || 'No description available',
        job_url: job.job_posting_url,
        skills: extractSkills(job.description),
        postedDate: job.posted_date || new Date().toISOString(),
        companySize: job.company_size || 'Unknown',
        requirements: extractRequirements(job.description),
        benefits: extractBenefits(job.description),
        matchScore: Math.floor(Math.random() * 30 + 70) // Default random score
      }));

      setJobs(mappedJobs);
      setFilteredJobs(mappedJobs); // Initially show all jobs
      extractDropdownData(mappedJobs);
      
      if (!selectedJob && mappedJobs.length > 0) {
        setSelectedJob(mappedJobs[0]);
      }
      
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Failed to load jobs. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [selectedJob]);

  // Enhanced skill extraction
  const extractSkills = (text) => {
    if (!text) return [];
    
    const skillKeywords = [
      'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Java', 'C++', 'HTML', 'CSS',
      'TypeScript', 'Angular', 'Vue', 'Docker', 'AWS', 'Git', 'MongoDB', 'PostgreSQL',
      'Machine Learning', 'Data Science', 'DevOps', 'Kubernetes', 'Agile', 'Scrum'
    ];
    
    const foundSkills = skillKeywords.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
    
    return [...new Set(foundSkills)].slice(0, 8);
  };

  // Extract job requirements
  const extractRequirements = (text) => {
    if (!text) return [];
    
    const requirementKeywords = [
      'bachelor', 'master', 'degree', 'experience', 'years', 'required', 'must have'
    ];
    
    const sentences = text.split(/[.!?]+/);
    return sentences
      .filter(sentence => 
        requirementKeywords.some(keyword => 
          sentence.toLowerCase().includes(keyword)
        )
      )
      .slice(0, 4)
      .map(req => req.trim());
  };

  // Extract benefits
  const extractBenefits = (text) => {
    if (!text) return [];
    
    const benefitKeywords = [
      'health insurance', 'dental', 'vision', '401k', 'retirement', 'vacation',
      'flexible', 'remote', 'work from home', 'gym', 'wellness', 'bonus'
    ];
    
    const foundBenefits = benefitKeywords.filter(benefit => 
      text.toLowerCase().includes(benefit)
    );
    
    return foundBenefits.slice(0, 5);
  };

  // Filter job/skill suggestions
  useEffect(() => {
    if (searchQuery.length > 0) {
      const jobTitleMatches = allJobTitles.filter(title =>
        title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      const skillMatches = allSkills.filter(skill =>
        skill.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      setFilteredJobSuggestions([
        ...jobTitleMatches.slice(0, 5),
        ...skillMatches.slice(0, 3)
      ]);
    } else {
      setFilteredJobSuggestions([]);
    }
  }, [searchQuery, allJobTitles, allSkills]);

  // Filter location suggestions
  useEffect(() => {
    if (locationQuery.length > 0) {
      const locationMatches = allLocations.filter(location =>
        location.toLowerCase().includes(locationQuery.toLowerCase())
      );
      setFilteredLocationSuggestions(locationMatches.slice(0, 8));
    } else {
      setFilteredLocationSuggestions([]);
    }
  }, [locationQuery, allLocations]);

  // Search function (triggered by search button)
  const handleSearch = () => {
    let filtered = [...jobs];

    // Text search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.skills.some(skill => skill.toLowerCase().includes(query))
      );
    }

    // Location filter
    if (locationQuery) {
      const location = locationQuery.toLowerCase();
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(location) ||
        (location.includes('remote') && job.badges.includes('Remote'))
      );
    }

    // Apply other filters
    if (filters.jobType) {
      filtered = filtered.filter(job =>
        job.badges.some(badge => 
          badge.toLowerCase().includes(filters.jobType.toLowerCase())
        )
      );
    }

    if (filters.salary) {
      const minSalary = parseInt(filters.salary);
      filtered = filtered.filter(job => job.salaryNum >= minSalary);
    }

    if (filters.remote) {
      filtered = filtered.filter(job => 
        job.badges.includes('Remote') || 
        job.location.toLowerCase().includes('remote')
      );
    }

    if (filters.postedWithin) {
      const daysAgo = parseInt(filters.postedWithin);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
      
      filtered = filtered.filter(job => 
        new Date(job.postedDate) >= cutoffDate
      );
    }

    // Update match scores based on search
    filtered = filtered.map(job => ({
      ...job,
      matchScore: calculateMatchScore(job, searchQuery)
    }));

    // Apply sorting
    switch (sortBy) {
      case 'date':
        filtered.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
        break;
      case 'salary':
        filtered.sort((a, b) => b.salaryNum - a.salaryNum);
        break;
      case 'relevance':
      default:
        filtered.sort((a, b) => b.matchScore - a.matchScore);
        break;
    }

    setFilteredJobs(filtered);
    setCurrentPage(1);
    
    if (filtered.length > 0 && (!selectedJob || !filtered.find(job => job.id === selectedJob.id))) {
      setSelectedJob(filtered[0]);
    }

    // Hide suggestion dropdowns
    setShowJobSuggestions(false);
    setShowLocationSuggestions(false);
  };

  // Enhanced match score calculation
  const calculateMatchScore = (job, query) => {
    if (!query) return Math.floor(Math.random() * 30 + 70);
    
    const queryTerms = query.toLowerCase().split(' ');
    const jobText = `${job.title} ${job.description} ${job.company}`.toLowerCase();
    
    let score = 50;
    
    queryTerms.forEach(term => {
      if (job.title.toLowerCase().includes(term)) score += 25;
      else if (jobText.includes(term)) score += 15;
    });
    
    if (job.title.toLowerCase().includes(query.toLowerCase())) score += 20;
    
    return Math.min(score, 99);
  };

  // Event handlers
  const handleJobSelect = (job) => {
    setSelectedJob(job);
    setViewedJobs(prev => new Set([...prev, job.id]));
  };

  const toggleSaveJob = (jobId, event) => {
    event?.stopPropagation();
    const updated = new Set(savedJobs);
    updated.has(jobId) ? updated.delete(jobId) : updated.add(jobId);
    setSavedJobs(updated);
  };

  const handleApplyToJob = (job) => {
    setAppliedJobs(prev => new Set([...prev, job.id]));
    if (job.job_url) {
      window.open(job.job_url, '_blank', 'noopener,noreferrer');
    }
  };

  const clearFilters = () => {
    setFilters({
      jobType: '',
      experience: '',
      salary: '',
      remote: false,
      postedWithin: ''
    });
    setSearchQuery('');
    setLocationQuery('');
    setFilteredJobs(jobs); // Reset to show all jobs
    setCurrentPage(1);
  };

  // Pagination
  const paginatedJobs = useMemo(() => {
    const startIndex = (currentPage - 1) * jobsPerPage;
    return filteredJobs.slice(startIndex, startIndex + jobsPerPage);
  }, [filteredJobs, currentPage, jobsPerPage]);

  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  // Effects
  useEffect(() => {
    fetchJobs();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div 
            className="animate-spin h-12 w-12 border-4 border-t-transparent rounded-full mx-auto mb-4"
            style={{ borderColor: `${colors.primary} transparent transparent transparent` }}
          ></div>
          <p className="text-lg" style={{ color: colors.text }}>Finding amazing opportunities for you...</p>
        </motion.div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="text-center">
          <p className="mb-4" style={{ color: colors.error }}>{error}</p>
          <button
            onClick={fetchJobs}
            className="px-4 py-2 rounded-md transition-colors"
            style={{ 
              backgroundColor: colors.primary,
              color: colors.background
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background, color: colors.text }}>
      {/* Header with Search */}
      <div className="pt-12 pb-10 text-white" style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)` }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-8">
            <motion.h1 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-4xl font-bold mb-4"
            >
              Find Your Dream Job
            </motion.h1>
            <p className="text-lg opacity-90">
              Discover {jobs.length.toLocaleString()} opportunities waiting for you
            </p>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col lg:flex-row items-center gap-4 max-w-4xl mx-auto">
            {/* Job Search Input with Dropdown */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
              <input
                type="text"
                placeholder="Job title, skills, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowJobSuggestions(true)}
                onBlur={() => setTimeout(() => setShowJobSuggestions(false), 200)}
                className="w-full pl-10 pr-10 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  color: colors.text,
                  backgroundColor: colors.background,
                  focusRingColor: colors.primary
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

              {/* Job/Skills Suggestions */}
              {showJobSuggestions && filteredJobSuggestions.length > 0 && (
                <div 
                  className="absolute left-0 right-0 top-14 shadow-lg rounded-lg z-50 max-h-60 overflow-y-auto border"
                  style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}
                >
                  {filteredJobSuggestions.map((suggestion, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-4 py-3 hover:bg-opacity-50 cursor-pointer text-sm border-b last:border-b-0 transition-colors"
                      style={{ 
                        borderColor: colors.gray200,
                        ':hover': { backgroundColor: colors.gray50 }
                      }}
                      onClick={() => {
                        setSearchQuery(suggestion);
                        setShowJobSuggestions(false);
                      }}
                    >
                      <Search className="h-4 w-4 flex-shrink-0" style={{ color: colors.gray500 }} />
                      <span style={{ color: colors.text }}>{suggestion}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Location Input with Dropdown */}
            <div className="relative flex-1 w-full">
              <MapPin className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
              <input
                type="text"
                placeholder='City, province, or "remote"'
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                onFocus={() => setShowLocationSuggestions(true)}
                onBlur={() => setTimeout(() => setShowLocationSuggestions(false), 200)}
                className="w-full pl-10 pr-10 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  color: colors.text,
                  backgroundColor: colors.background,
                  focusRingColor: colors.primary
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

              {/* Location Suggestions */}
              {showLocationSuggestions && filteredLocationSuggestions.length > 0 && (
                <div 
                  className="absolute left-0 right-0 top-14 shadow-lg rounded-lg z-50 max-h-60 overflow-y-auto border"
                  style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}
                >
                  {filteredLocationSuggestions.map((location, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-4 py-3 hover:bg-opacity-50 cursor-pointer text-sm border-b last:border-b-0 transition-colors"
                      style={{ 
                        borderColor: colors.gray200,
                        ':hover': { backgroundColor: colors.gray50 }
                      }}
                      onClick={() => {
                        setLocationQuery(location);
                        setShowLocationSuggestions(false);
                      }}
                    >
                      <MapPin className="h-4 w-4 flex-shrink-0" style={{ color: colors.gray500 }} />
                      <span style={{ color: colors.text }}>{location}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors"
              style={{
                backgroundColor: colors.accent,
                color: colors.background
              }}
            >
              <Search className="h-5 w-5" />
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Always Visible Filters Panel */}
      <div className="border-b" style={{ backgroundColor: colors.surface, borderColor: colors.gray200 }}>
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Job Type Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Job Type</label>
              <select
                value={filters.jobType}
                onChange={(e) => setFilters(prev => ({ ...prev, jobType: e.target.value }))}
                className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text,
                  focusRingColor: colors.primary
                }}
              >
                <option value="">All Types</option>
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            {/* Minimum Salary Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Minimum Salary</label>
              <select
                value={filters.salary}
                onChange={(e) => setFilters(prev => ({ ...prev, salary: e.target.value }))}
                className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text,
                  focusRingColor: colors.primary
                }}
              >
                <option value="">Any Salary</option>
                <option value="40000">$40,000+</option>
                <option value="60000">$60,000+</option>
                <option value="80000">$80,000+</option>
                <option value="100000">$100,000+</option>
              </select>
            </div>

            {/* Posted Within Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Posted Within</label>
              <select
                value={filters.postedWithin}
                onChange={(e) => setFilters(prev => ({ ...prev, postedWithin: e.target.value }))}
                className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 transition-colors"
                style={{ 
                  backgroundColor: colors.background, 
                  borderColor: colors.gray300,
                  color: colors.text,
                  focusRingColor: colors.primary
                }}
              >
                <option value="">Any Time</option>
                <option value="1">Last 24 hours</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
              </select>
            </div>

            {/* Work Style */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Work Style</label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.remote}
                  onChange={(e) => setFilters(prev => ({ ...prev, remote: e.target.checked }))}
                  className="mr-2 rounded"
                  style={{ accentColor: colors.primary }}
                />
                <span style={{ color: colors.text }}>Remote only</span>
              </label>
            </div>
          </div>

          {/* Clear Filters and Job Count on Same Line */}
          <div className="flex justify-between items-center">
            <button
              onClick={clearFilters}
              className="text-sm underline hover:opacity-80 transition-opacity"
              style={{ color: colors.primary }}
            >
              Clear all filters
            </button>
            <div className="text-sm font-medium" style={{ color: colors.text }}>
              {filteredJobs.length} jobs found
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Results Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: colors.text }}>Recommended Jobs</h2>
            <p className="mt-1" style={{ color: colors.gray600 }}>
              {filteredJobs.length} jobs found
            </p>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ color: colors.gray600 }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="p-2 border rounded-md focus:outline-none focus:ring-2 transition-colors"
              style={{ 
                backgroundColor: colors.background, 
                borderColor: colors.gray300,
                color: colors.text,
                focusRingColor: colors.primary
              }}
            >
              <option value="relevance">Relevance</option>
              <option value="date">Date Posted</option>
              <option value="salary">Salary</option>
            </select>
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List */}
          <div className="lg:col-span-1 space-y-4">
            {paginatedJobs.length > 0 ? (
              <>
                {paginatedJobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`rounded-lg p-4 border cursor-pointer transition-all duration-200 hover:shadow-md ${
                      selectedJob?.id === job.id ? 'ring-2' : ''
                    }`}
                    style={{ 
                      backgroundColor: selectedJob?.id === job.id ? colors.surface : colors.background,
                      borderColor: selectedJob?.id === job.id ? colors.primary : colors.gray200,
                      ringColor: colors.primary
                    }}
                    onClick={() => handleJobSelect(job)}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg leading-tight" style={{ color: colors.text }}>{job.title}</h3>
                          {appliedJobs.has(job.id) && (
                            <span 
                              className="text-xs px-2 py-1 rounded-full"
                              style={{ 
                                backgroundColor: `${colors.success}20`,
                                color: colors.success
                              }}
                            >
                              Applied
                            </span>
                          )}
                        </div>
                        <p className="text-sm mb-1" style={{ color: colors.gray600 }}>{job.company}</p>
                        <div className="flex items-center gap-2 text-sm mb-2" style={{ color: colors.gray500 }}>
                          <MapPin className="h-4 w-4" />
                          {job.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm mb-3" style={{ color: colors.gray600 }}>
                          <DollarSign className="h-4 w-4" />
                          {job.salary}
                        </div>
                      </div>
                      <button
                        onClick={(e) => toggleSaveJob(job.id, e)}
                        className="p-2 rounded-full transition-colors"
                        style={{ 
                          backgroundColor: savedJobs.has(job.id) ? colors.gray100 : 'transparent'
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
                          className="text-xs px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: `${colors.primary}20`,
                            color: colors.primary
                          }}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    {/* Match Score */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="h-4 w-4" style={{ color: colors.warning }} />
                        <span className="font-medium" style={{ color: colors.text }}>{job.matchScore}% match</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs" style={{ color: colors.gray500 }}>
                        <Clock className="h-3 w-3" />
                        {new Date(job.postedDate).toLocaleDateString()}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-6">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 rounded border disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{
                        backgroundColor: colors.background,
                        borderColor: colors.gray300,
                        color: colors.text
                      }}
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1" style={{ color: colors.text }}>
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 rounded border disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{
                        backgroundColor: colors.background,
                        borderColor: colors.gray300,
                        color: colors.text
                      }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Briefcase className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray300 }} />
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text }}>No jobs found</h3>
                <p className="mb-4" style={{ color: colors.gray600 }}>
                  Try adjusting your search criteria or removing some filters
                </p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-md transition-colors"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.background
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Job Details Panel */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {selectedJob ? (
                <motion.div
                  key={selectedJob.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="sticky top-4"
                >
                  <div className="rounded-lg border p-6 shadow-sm" style={{ backgroundColor: colors.surface, borderColor: colors.gray200 }}>
                    {/* Job Header */}
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h1 className="text-2xl font-bold" style={{ color: colors.text }}>{selectedJob.title}</h1>
                          <span 
                            className="text-sm px-3 py-1 rounded-full"
                            style={{
                              backgroundColor: `${colors.warning}20`,
                              color: colors.warning
                            }}
                          >
                            {selectedJob.matchScore}% match
                          </span>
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
                          onClick={(e) => toggleSaveJob(selectedJob.id, e)}
                          className="p-2 rounded-full border transition-colors"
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
                      <h3 className="font-semibold mb-3" style={{ color: colors.text }}>Job Description</h3>
                      <div className="prose max-w-none">
                        <p className="leading-relaxed whitespace-pre-line" style={{ color: colors.gray700 }}>
                          {selectedJob.description}
                        </p>
                      </div>
                    </div>

                    {/* Requirements Section */}
                    {selectedJob.requirements.length > 0 && (
                      <div className="mb-6">
                        <h3 className="font-semibold mb-3" style={{ color: colors.text }}>Requirements</h3>
                        <ul className="space-y-2">
                          {selectedJob.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1" style={{ color: colors.primary }}>•</span>
                              <span style={{ color: colors.gray700 }}>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Benefits Section */}
                    {selectedJob.benefits.length > 0 && (
                      <div className="mb-6">
                        <h3 className="font-semibold mb-3" style={{ color: colors.text }}>Benefits</h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.benefits.map((benefit, i) => (
                            <span 
                              key={i}
                              className="px-3 py-1 rounded-full text-sm"
                              style={{
                                backgroundColor: `${colors.success}10`,
                                color: colors.success
                              }}
                            >
                              {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Company Info */}
                    {selectedJob.companySize && selectedJob.companySize !== 'Unknown' && (
                      <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: colors.gray50 }}>
                        <h3 className="font-semibold mb-2" style={{ color: colors.text }}>About the Company</h3>
                        <div className="flex items-center gap-2" style={{ color: colors.gray600 }}>
                          <Users className="h-4 w-4" />
                          <span>Company size: {selectedJob.companySize}</span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-6 border-t" style={{ borderColor: colors.gray200 }}>
                      <button
                        onClick={() => handleApplyToJob(selectedJob)}
                        disabled={appliedJobs.has(selectedJob.id)}
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-75"
                        style={{
                          backgroundColor: appliedJobs.has(selectedJob.id) ? colors.success : colors.primary,
                          color: colors.background
                        }}
                      >
                        {appliedJobs.has(selectedJob.id) ? (
                          <>
                            <Award className="h-5 w-5" />
                            Applied Successfully
                          </>
                        ) : (
                          <>
                            <ExternalLink className="h-5 w-5" />
                            Apply Now
                          </>
                        )}
                      </button>

                      {selectedJob.job_url && (
                        <button
                          onClick={() => window.open(selectedJob.job_url, '_blank', 'noopener,noreferrer')}
                          className="px-4 py-3 border rounded-lg font-semibold transition-colors"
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
                      <h4 className="font-semibold mb-2" style={{ color: colors.primary }}>💡 Application Tips</h4>
                      <ul className="text-sm space-y-1" style={{ color: colors.primary }}>
                        <li>• Tailor your resume to highlight relevant skills mentioned above</li>
                        <li>• Research {selectedJob.company} before applying</li>
                        <li>• Prepare examples of your work that demonstrate the required skills</li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-center h-96 rounded-lg border-2 border-dashed"
                  style={{ borderColor: colors.gray300 }}
                >
                  <div className="text-center">
                    <Briefcase className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray300 }} />
                    <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text }}>Select a job to view details</h3>
                    <p style={{ color: colors.gray600 }}>
                      Click on any job from the list to see more information
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Quick Stats Footer */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
            <div className="text-2xl font-bold" style={{ color: colors.primary }}>
              {filteredJobs.length}
            </div>
            <div className="text-sm" style={{ color: colors.gray600 }}>Available Jobs</div>
          </div>
          <div className="text-center p-4 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
            <div className="text-2xl font-bold" style={{ color: colors.success }}>
              {savedJobs.size}
            </div>
            <div className="text-sm" style={{ color: colors.gray600 }}>Saved Jobs</div>
          </div>
          <div className="text-center p-4 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
            <div className="text-2xl font-bold" style={{ color: colors.accent }}>
              {appliedJobs.size}
            </div>
            <div className="text-sm" style={{ color: colors.gray600 }}>Applications</div>
          </div>
          <div className="text-center p-4 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
            <div className="text-2xl font-bold" style={{ color: colors.warning }}>
              {viewedJobs.size}
            </div>
            <div className="text-sm" style={{ color: colors.gray600 }}>Jobs Viewed</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FindJobs;