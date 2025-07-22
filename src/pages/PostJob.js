// src/pages/PostJob.js - Enhanced with AI Features - FIXED Company Name Issue
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorPalette from '../components/common/ColorPalette';
import * as api from '../services/api';
import { 
  Building, MapPin, DollarSign, Clock, FileText, Users, Mail,
  Save, ArrowLeft, CheckCircle, AlertCircle, X, PlusCircle,
  Sparkles, Wand2, Target, TrendingUp, Eye, Lightbulb,
  RefreshCw, Zap, Brain, BarChart3
} from 'lucide-react';

const PostJob = () => {
  const navigate = useNavigate();
  
  // Authentication State
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Form State matching MongoDB schema
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    company: '',
    companyName: '',
    location: {
      city: '',
      province: '',
      country: 'Canada',
      isRemote: false
    },
    salary: {
      min: '',
      max: '',
      currency: 'CAD',
      period: 'yearly'
    },
    jobType: 'Full-time',
    experience: {
      min: '',
      max: ''
    },
    skills: [],
    benefits: [],
    industry: '',
    category: '',
    status: 'active',
    applicationDeadline: '',
    isUrgent: false,
    isFeatured: false
  });

  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newBenefit, setNewBenefit] = useState('');

  // AI Features State
  const [aiLoading, setAiLoading] = useState({
    description: false,
    requirements: false,
    skills: false,
    salary: false,
    matching: false,
    optimization: false
  });
  const [aiSuggestions, setAiSuggestions] = useState({
    description: '',
    requirements: '',
    skills: [],
    salaryRange: null,
    optimization: null
  });
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [matchingPreview, setMatchingPreview] = useState(null);

  // Dynamic Data
  const [companies, setCompanies] = useState([]);

  // Authentication Check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          setIsAuthenticated(true);
          
          // 🔧 FIXED: Use actual user ID and company name from profile
          const companyName = parsedUser.companyName || '';
          setFormData(prev => ({
            ...prev,
            company: parsedUser.id, // ← FIXED: Use actual user ID (not companyId)
            companyName: companyName
          }));
        } else {
          setAuthError('Please login as employer to post jobs');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setAuthError('Authentication error occurred');
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  // Load Company Data
  useEffect(() => {
    const loadCompanyData = async () => {
      if (!isAuthenticated || !user) return;
      
      try {
        const response = await api.companyAPI?.getCompanies?.();
        if (response?.success && response?.data && response.data.length > 0) {
          const company = response.data[0];
          setFormData(prev => ({
            ...prev,
            company: company._id,
            companyName: company.name
          }));
        } else {
          // 🔧 FIXED: Use actual user ID and company name from profile
          const companyName = user.companyName || '';
          setFormData(prev => ({
            ...prev,
            company: user.id, // ← FIXED: Use actual user ID (not companyId)
            companyName: companyName
          }));
        }
      } catch (error) {
        console.error('Error loading company:', error);
        // 🔧 FIXED: Use actual user ID and company name from profile
        const companyName = user.companyName || '';
        setFormData(prev => ({
          ...prev,
          company: user.id, // ← FIXED: Use actual user ID (not companyId)
          companyName: companyName
        }));
      }
    };

    loadCompanyData();
  }, [isAuthenticated, user]);

  // AI Service Functions
  const callAiService = async (endpoint, data) => {
    try {
      const response = await fetch(`/api/employer/ai/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`AI service error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('AI service call failed:', error);
      throw error;
    }
  };

  // AI Feature: Generate Job Description
  const generateJobDescription = async () => {
    if (!formData.title || !formData.companyName) {
      alert('Please enter job title and company name first');
      return;
    }

    setAiLoading(prev => ({ ...prev, description: true }));
    
    try {
      const response = await callAiService('generate-description', {
        jobTitle: formData.title,
        company: formData.companyName,
        industry: formData.industry,
        jobType: formData.jobType,
        location: formData.location
      });

      if (response.success) {
        setAiSuggestions(prev => ({
          ...prev,
          description: response.data.description
        }));
        setShowAiPanel(true);
      }
    } catch (error) {
      console.error('Failed to generate description:', error);
      alert('Failed to generate job description. Please try again.');
    } finally {
      setAiLoading(prev => ({ ...prev, description: false }));
    }
  };

  // AI Feature: Generate Requirements
  const generateRequirements = async () => {
    if (!formData.title) {
      alert('Please enter job title first');
      return;
    }

    setAiLoading(prev => ({ ...prev, requirements: true }));
    
    try {
      const response = await callAiService('generate-requirements', {
        jobTitle: formData.title,
        industry: formData.industry,
        experience: formData.experience,
        skills: formData.skills
      });

      if (response.success) {
        setAiSuggestions(prev => ({
          ...prev,
          requirements: response.data.requirements
        }));
        setShowAiPanel(true);
      }
    } catch (error) {
      console.error('Failed to generate requirements:', error);
      alert('Failed to generate requirements. Please try again.');
    } finally {
      setAiLoading(prev => ({ ...prev, requirements: false }));
    }
  };

  // AI Feature: Suggest Skills
  const suggestSkills = async () => {
    if (!formData.title) {
      alert('Please enter job title first');
      return;
    }

    setAiLoading(prev => ({ ...prev, skills: true }));
    
    try {
      const response = await callAiService('suggest-skills', {
        jobTitle: formData.title,
        industry: formData.industry,
        currentSkills: formData.skills
      });

      if (response.success) {
        setAiSuggestions(prev => ({
          ...prev,
          skills: response.data.skills
        }));
        setShowAiPanel(true);
      }
    } catch (error) {
      console.error('Failed to suggest skills:', error);
      alert('Failed to suggest skills. Please try again.');
    } finally {
      setAiLoading(prev => ({ ...prev, skills: false }));
    }
  };

  // AI Feature: Suggest Salary Range
  const suggestSalary = async () => {
    if (!formData.title || !formData.location.city) {
      alert('Please enter job title and location first');
      return;
    }

    setAiLoading(prev => ({ ...prev, salary: true }));
    
    try {
      const response = await callAiService('suggest-salary', {
        jobTitle: formData.title,
        location: formData.location,
        experience: formData.experience,
        industry: formData.industry,
        jobType: formData.jobType
      });

      if (response.success) {
        setAiSuggestions(prev => ({
          ...prev,
          salaryRange: response.data.salaryRange
        }));
        setShowAiPanel(true);
      }
    } catch (error) {
      console.error('Failed to suggest salary:', error);
      alert('Failed to suggest salary range. Please try again.');
    } finally {
      setAiLoading(prev => ({ ...prev, salary: false }));
    }
  };

  // AI Feature: Content Optimization Analysis
  const analyzeOptimization = async () => {
    if (!formData.description || !formData.requirements) {
      alert('Please fill in job description and requirements first');
      return;
    }

    setAiLoading(prev => ({ ...prev, optimization: true }));
    
    try {
      const response = await callAiService('analyze-content', {
        title: formData.title,
        description: formData.description,
        requirements: formData.requirements,
        skills: formData.skills,
        benefits: formData.benefits
      });

      if (response.success) {
        setAiSuggestions(prev => ({
          ...prev,
          optimization: response.data.analysis
        }));
        setShowAiPanel(true);
      }
    } catch (error) {
      console.error('Failed to analyze content:', error);
      alert('Failed to analyze content. Please try again.');
    } finally {
      setAiLoading(prev => ({ ...prev, optimization: false }));
    }
  };

  // AI Feature: Matching Preview
  const generateMatchingPreview = async () => {
    if (!formData.title || !formData.skills.length) {
      alert('Please enter job title and at least one skill first');
      return;
    }

    setAiLoading(prev => ({ ...prev, matching: true }));
    
    try {
      const response = await callAiService('matching-preview', {
        jobData: formData
      });

      if (response.success) {
        setMatchingPreview(response.data.preview);
      }
    } catch (error) {
      console.error('Failed to generate matching preview:', error);
      alert('Failed to generate matching preview. Please try again.');
    } finally {
      setAiLoading(prev => ({ ...prev, matching: false }));
    }
  };

  // Apply AI Suggestion
  const applySuggestion = (type, suggestion) => {
    switch (type) {
      case 'description':
        setFormData(prev => ({ ...prev, description: suggestion }));
        break;
      case 'requirements':
        setFormData(prev => ({ ...prev, requirements: suggestion }));
        break;
      case 'skills':
        const newSkills = suggestion.filter(skill => !formData.skills.includes(skill));
        setFormData(prev => ({ 
          ...prev, 
          skills: [...prev.skills, ...newSkills] 
        }));
        break;
      case 'salary':
        setFormData(prev => ({
          ...prev,
          salary: {
            ...prev.salary,
            min: suggestion.min,
            max: suggestion.max
          }
        }));
        break;
      default:
        break;
    }
    setShowAiPanel(false);
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Add/Remove Skills and Benefits
  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const addBenefit = () => {
    if (newBenefit.trim() && !formData.benefits.includes(newBenefit.trim())) {
      setFormData(prev => ({
        ...prev,
        benefits: [...prev.benefits, newBenefit.trim()]
      }));
      setNewBenefit('');
    }
  };

  const removeBenefit = (index) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index)
    }));
  };

  // Validation
  const validateForm = () => {
    console.log('🔍 Starting form validation...');
    console.log('Form data:', formData);
    const newErrors = {};

    // Required fields validation
    if (!formData.title?.trim()) {
      newErrors.title = 'Job title is required';
      console.log('❌ Missing: title');
    }
    
    if (!formData.description?.trim()) {
      newErrors.description = 'Job description is required';
      console.log('❌ Missing: description');
    }
    
    if (!formData.requirements?.trim()) {
      newErrors.requirements = 'Job requirements are required';
      console.log('❌ Missing: requirements');
    }
    
    if (!formData.location?.city?.trim()) {
      newErrors['location.city'] = 'City is required';
      console.log('❌ Missing: location.city');
    }
    
    if (!formData.location?.province?.trim()) {
      newErrors['location.province'] = 'Province is required';
      console.log('❌ Missing: location.province');
    }
    
    if (!formData.salary?.min || formData.salary.min === '') {
      newErrors['salary.min'] = 'Minimum salary is required';
      console.log('❌ Missing: salary.min');
    }
    
    if (!formData.salary?.max || formData.salary.max === '') {
      newErrors['salary.max'] = 'Maximum salary is required';
      console.log('❌ Missing: salary.max');
    }
    
    if (formData.experience?.min === '' || formData.experience?.min === null || formData.experience?.min === undefined) {
      newErrors['experience.min'] = 'Minimum experience is required';
      console.log('❌ Missing: experience.min');
    }
    
    if (formData.experience?.max === '' || formData.experience?.max === null || formData.experience?.max === undefined) {
      newErrors['experience.max'] = 'Maximum experience is required';
      console.log('❌ Missing: experience.max');
    }
    
    if (!formData.industry?.trim()) {
      newErrors.industry = 'Industry is required';
      console.log('❌ Missing: industry');
    }
    
    if (!formData.category?.trim()) {
      newErrors.category = 'Category is required';
      console.log('❌ Missing: category');
    }
    
    if (!formData.applicationDeadline?.trim()) {
      newErrors.applicationDeadline = 'Application deadline is required';
      console.log('❌ Missing: applicationDeadline');
    }

    // Validation rules
    if (formData.salary?.min && formData.salary?.max) {
      if (parseInt(formData.salary.min) > parseInt(formData.salary.max)) {
        newErrors['salary.max'] = 'Maximum salary must be greater than minimum salary';
        console.log('❌ Validation failed: max salary < min salary');
      }
    }

    if (formData.experience?.min !== '' && formData.experience?.max !== '' && 
        formData.experience?.min !== null && formData.experience?.max !== null) {
      if (parseInt(formData.experience.min) > parseInt(formData.experience.max)) {
        newErrors['experience.max'] = 'Maximum experience must be greater than minimum experience';
        console.log('❌ Validation failed: max experience < min experience');
      }
    }

    if (formData.applicationDeadline) {
      const deadline = new Date(formData.applicationDeadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to start of day
      if (deadline <= today) {
        newErrors.applicationDeadline = 'Application deadline must be in the future';
        console.log('❌ Validation failed: deadline in past');
      }
    }

    console.log('🔍 Validation errors found:', newErrors);
    setErrors(newErrors);
    
    const isValid = Object.keys(newErrors).length === 0;
    console.log('🔍 Form validation result:', isValid ? '✅ VALID' : '❌ INVALID');
    
    return isValid;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('=== FORM SUBMISSION STARTED ===');
    setErrors({});
    
    const isValid = validateForm();
    if (!isValid) {
      console.log('❌ Form validation failed, highlighting field errors');
      
      // Simple message without listing fields - individual fields will show their own errors
      setErrors(prev => ({
        ...prev,
        submit: 'Please check the highlighted fields below and correct any errors.'
      }));
      
      // Scroll to first error field
      setTimeout(() => {
        const firstErrorField = document.querySelector('input[style*="border-color: rgb(239, 68, 68)"], textarea[style*="border-color: rgb(239, 68, 68)"]');
        if (firstErrorField) {
          firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
          firstErrorField.focus();
        }
      }, 100);
      
      return;
    }

    setIsSubmitting(true);
    
    try {
      if (!api.jobsAPI || !api.jobsAPI.createJob) {
        throw new Error('API method not available: jobsAPI.createJob');
      }
      
      const response = await api.jobsAPI.createJob(formData);

      if (response && response.success) {
        setSuccessMessage(`Job "${formData.title}" posted successfully!`);
        setTimeout(() => {
          navigate('/employer-dashboard');
        }, 2000);
      } else {
        throw new Error(response?.message || 'Failed to post job');
      }
    } catch (error) {
      console.error('❌ Error posting job:', error);
      setErrors({ 
        submit: `Failed to post job: ${error.message}` 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: ColorPalette.gray50 }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: ColorPalette.primary }}></div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: ColorPalette.text }}>Loading...</h3>
          <p style={{ color: ColorPalette.gray600 }}>Setting up job posting form</p>
        </div>
      </div>
    );
  }

  // Auth Error State
  if (authError) {
    return (
      <div className="min-h-screen py-8" style={{ backgroundColor: ColorPalette.gray50 }}>
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center">
            <div className="rounded-xl shadow-lg border p-8" style={{ 
              backgroundColor: ColorPalette.background,
              borderColor: ColorPalette.warning + '20'
            }}>
              <AlertCircle className="h-16 w-16 mx-auto mb-4" style={{ color: ColorPalette.warning }} />
              <h1 className="text-2xl font-bold mb-4" style={{ color: ColorPalette.text }}>
                Authentication Required
              </h1>
              <p className="text-lg mb-6" style={{ color: ColorPalette.gray600 }}>
                {authError}
              </p>
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-3 rounded-lg font-medium transition-all hover:scale-105"
                style={{ backgroundColor: ColorPalette.primary, color: ColorPalette.background }}
              >
                Login as Employer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: ColorPalette.gray50 }}>
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header with AI Toggle */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-3xl font-bold" style={{ color: ColorPalette.text }}>
              Post a New Job
            </h1>
            <button
              onClick={() => setShowAiPanel(!showAiPanel)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105"
              style={{
                backgroundColor: showAiPanel ? ColorPalette.primary : ColorPalette.background,
                color: showAiPanel ? ColorPalette.background : ColorPalette.primary,
                border: `2px solid ${ColorPalette.primary}`
              }}
            >
              <Sparkles className="h-5 w-5" />
              AI Assistant
            </button>
          </div>
          <p style={{ color: ColorPalette.gray600 }}>
            Create a job posting to attract qualified candidates with AI-powered assistance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* AI Assistant Panel */}
          {showAiPanel && (
            <div className="lg:col-span-1 order-first lg:order-last">
              <div className="sticky top-8 rounded-xl shadow-lg border p-6" style={{ 
                backgroundColor: ColorPalette.background,
                borderColor: ColorPalette.primary + '20'
              }}>
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                  <h3 className="font-semibold" style={{ color: ColorPalette.text }}>AI Assistant</h3>
                </div>
                
                <div className="space-y-3">
                  {/* Generate Description */}
                  <button
                    onClick={generateJobDescription}
                    disabled={aiLoading.description || !formData.title}
                    className="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.primary + '10',
                      color: ColorPalette.primary,
                      border: `1px solid ${ColorPalette.primary}20`
                    }}
                  >
                    {aiLoading.description ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Wand2 className="h-4 w-4" />
                    )}
                    <div>
                      <div className="font-medium">Generate Description</div>
                      <div className="text-xs opacity-70">AI-powered job description</div>
                    </div>
                  </button>

                  {/* Generate Requirements */}
                  <button
                    onClick={generateRequirements}
                    disabled={aiLoading.requirements || !formData.title}
                    className="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.secondary + '10',
                      color: ColorPalette.secondary,
                      border: `1px solid ${ColorPalette.secondary}20`
                    }}
                  >
                    {aiLoading.requirements ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    <div>
                      <div className="font-medium">Generate Requirements</div>
                      <div className="text-xs opacity-70">Smart requirements list</div>
                    </div>
                  </button>

                  {/* Suggest Skills */}
                  <button
                    onClick={suggestSkills}
                    disabled={aiLoading.skills || !formData.title}
                    className="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.success + '10',
                      color: ColorPalette.success,
                      border: `1px solid ${ColorPalette.success}20`
                    }}
                  >
                    {aiLoading.skills ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Target className="h-4 w-4" />
                    )}
                    <div>
                      <div className="font-medium">Suggest Skills</div>
                      <div className="text-xs opacity-70">Relevant skill recommendations</div>
                    </div>
                  </button>

                  {/* Suggest Salary */}
                  <button
                    onClick={suggestSalary}
                    disabled={aiLoading.salary || !formData.title || !formData.location.city}
                    className="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.warning + '10',
                      color: ColorPalette.warning,
                      border: `1px solid ${ColorPalette.warning}20`
                    }}
                  >
                    {aiLoading.salary ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <TrendingUp className="h-4 w-4" />
                    )}
                    <div>
                      <div className="font-medium">Market Salary</div>
                      <div className="text-xs opacity-70">Competitive salary range</div>
                    </div>
                  </button>

                  {/* Content Analysis */}
                  <button
                    onClick={analyzeOptimization}
                    disabled={aiLoading.optimization || !formData.description}
                    className="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.error + '10',
                      color: ColorPalette.error,
                      border: `1px solid ${ColorPalette.error}20`
                    }}
                  >
                    {aiLoading.optimization ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <BarChart3 className="h-4 w-4" />
                    )}
                    <div>
                      <div className="font-medium">Optimize Content</div>
                      <div className="text-xs opacity-70">SEO & bias analysis</div>
                    </div>
                  </button>

                  {/* Matching Preview */}
                  <button
                    onClick={generateMatchingPreview}
                    disabled={aiLoading.matching || !formData.title || !formData.skills.length}
                    className="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.accent + '10',
                      color: ColorPalette.accent,
                      border: `1px solid ${ColorPalette.accent}20`
                    }}
                  >
                    {aiLoading.matching ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                    <div>
                      <div className="font-medium">Matching Preview</div>
                      <div className="text-xs opacity-70">Candidate match quality</div>
                    </div>
                  </button>
                </div>

                {/* Matching Preview Display */}
                {matchingPreview && (
                  <div className="mt-4 p-4 rounded-lg" style={{ 
                    backgroundColor: ColorPalette.accent + '10',
                    border: `1px solid ${ColorPalette.accent}20`
                  }}>
                    <h4 className="font-semibold mb-2" style={{ color: ColorPalette.accent }}>
                      Expected Match Quality
                    </h4>
                    <div className="space-y-2 text-sm" style={{ color: ColorPalette.text }}>
                      <div className="flex justify-between">
                        <span>High Match:</span>
                        <span className="font-medium">{matchingPreview.highMatch}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Medium Match:</span>
                        <span className="font-medium">{matchingPreview.mediumMatch}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Low Match:</span>
                        <span className="font-medium">{matchingPreview.lowMatch}%</span>
                      </div>
                      <div className="mt-2 pt-2 border-t" style={{ borderColor: ColorPalette.gray200 }}>
                        <span className="text-xs" style={{ color: ColorPalette.gray600 }}>
                          Est. Applications: {matchingPreview.estimatedApplications}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main Form Area */}
          <div className={showAiPanel ? "lg:col-span-3" : "lg:col-span-4"}>
            
            {/* Employer Details Section */}
            {user && (
              <div className="mb-8 p-6 rounded-xl border" style={{ 
                backgroundColor: ColorPalette.background,
                borderColor: ColorPalette.gray200 
              }}>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ 
                    backgroundColor: ColorPalette.primary + '20',
                    color: ColorPalette.primary 
                  }}>
                    <Building className="h-8 w-8" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold" style={{ color: ColorPalette.text }}>
                        {user.firstName} {user.lastName}
                      </h3>
                      <span className="px-3 py-1 rounded-full text-xs font-medium" style={{
                        backgroundColor: ColorPalette.success + '20',
                        color: ColorPalette.success
                      }}>
                        Verified Employer
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm" style={{ color: ColorPalette.gray600 }}>
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4" />
                        <span>Company: {user.companyName || 'Not specified'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span>Email: {user.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>Role: {user.jobTitle || user.position || 'Not specified'}</span>
                      </div>
                    </div>
                    
                    {user.location && (
                      <div className="mt-2 flex items-center gap-2 text-sm" style={{ color: ColorPalette.gray600 }}>
                        <MapPin className="h-4 w-4" />
                        <span>Location: {user.location.city}, {user.location.province}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="hidden md:block w-20 h-20 rounded-lg border-2 border-dashed flex items-center justify-center" style={{ 
                    borderColor: ColorPalette.gray300,
                    backgroundColor: ColorPalette.gray50 
                  }}>
                    <div className="text-center">
                      <Building className="h-6 w-6 mx-auto mb-1" style={{ color: ColorPalette.gray400 }} />
                      <span className="text-xs" style={{ color: ColorPalette.gray400 }}>
                        Company Logo
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t" style={{ borderColor: ColorPalette.gray200 }}>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4" style={{ color: ColorPalette.gray600 }}>
                      <span>Member since: {new Date(user.createdAt || Date.now()).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Jobs Posted: {user.jobsPosted || 0}</span>
                      <span>•</span>
                      <span>Active Postings: {user.activeJobs || 0}</span>
                    </div>
                    <button
                      type="button"
                      className="text-sm hover:underline"
                      style={{ color: ColorPalette.primary }}
                      onClick={() => {
                        try {
                          navigate('/employer-profile');
                        } catch {
                          navigate('/employer-dashboard');
                        }
                      }}
                    >
                      Edit Profile
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Success/Error Messages */}
            {successMessage && (
              <div className="mb-6 p-4 border rounded-lg flex items-center gap-2" style={{
                backgroundColor: `${ColorPalette.success}20`,
                borderColor: ColorPalette.success,
                color: ColorPalette.success
              }}>
                <CheckCircle className="h-5 w-5" />
                <span>{successMessage}</span>
              </div>
            )}

            {errors.submit && (
              <div className="mb-6 p-4 border rounded-lg flex items-center gap-2" style={{
                backgroundColor: `${ColorPalette.error}20`,
                borderColor: ColorPalette.error,
                color: ColorPalette.error
              }}>
                <AlertCircle className="h-5 w-5" />
                <span>{errors.submit}</span>
              </div>
            )}

            {/* Main Form */}
            <div className="rounded-xl shadow-lg border p-8" style={{ backgroundColor: ColorPalette.background }}>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Basic Information */}
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: ColorPalette.text }}>
                    <Building className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                    Basic Information
                  </h2>
                  
                  {/* Job Title with AI hint */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Job Title *
                      </label>
                      {showAiPanel && (
                        <div className="flex items-center gap-1 text-xs" style={{ color: ColorPalette.primary }}>
                          <Lightbulb className="h-3 w-3" />
                          <span>AI can help generate content once title is entered</span>
                        </div>
                      )}
                    </div>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{
                        borderColor: errors.title ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: errors.title ? `${ColorPalette.error}05` : ColorPalette.background,
                        color: ColorPalette.text,
                        focusRingColor: errors.title ? ColorPalette.error : ColorPalette.primary
                      }}
                    />
                    {errors.title && (
                      <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                        <AlertCircle className="h-4 w-4" />
                        {errors.title}
                      </p>
                    )}
                  </div>

                  {/* Company Display */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                      Company
                    </label>
                    <div className="w-full px-4 py-3 border rounded-lg" style={{
                      borderColor: ColorPalette.gray300,
                      backgroundColor: ColorPalette.gray50,
                      color: ColorPalette.text
                    }}>
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4" style={{ color: ColorPalette.primary }} />
                        <span className="font-medium">
                          {formData.companyName || 'Company name not provided'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs mt-1" style={{ color: ColorPalette.gray500 }}>
                      Company information is automatically filled from your profile
                    </p>
                  </div>

                  {/* Location */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        City *
                      </label>
                      <input
                        type="text"
                        name="location.city"
                        value={formData.location.city}
                        onChange={handleChange}
                        placeholder="e.g. Toronto"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: errors['location.city'] ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      />
                      {errors['location.city'] && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors['location.city']}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Province *
                      </label>
                      <input
                        type="text"
                        name="location.province"
                        value={formData.location.province}
                        onChange={handleChange}
                        placeholder="e.g. Ontario"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: errors['location.province'] ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      />
                      {errors['location.province'] && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors['location.province']}</p>}
                    </div>
                  </div>

                  {/* Remote Work */}
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="location.isRemote"
                        checked={formData.location.isRemote}
                        onChange={handleChange}
                        className="w-5 h-5"
                        style={{ accentColor: ColorPalette.primary }}
                      />
                      <span style={{ color: ColorPalette.text }}>This is a remote-friendly position</span>
                    </label>
                  </div>
                </div>

                {/* Job Details */}
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: ColorPalette.text }}>
                    <FileText className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                    Job Details
                  </h2>

                  {/* Job Type and Industry */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Job Type *
                      </label>
                      <select
                        name="jobType"
                        value={formData.jobType}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                        <option value="Temporary">Temporary</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Industry *
                      </label>
                      <input
                        type="text"
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        placeholder="e.g. Technology"
                        className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: errors.industry ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: errors.industry ? `${ColorPalette.error}05` : ColorPalette.background,
                          color: ColorPalette.text,
                          focusRingColor: errors.industry ? ColorPalette.error : ColorPalette.primary
                        }}
                      />
                      {errors.industry && (
                        <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.industry}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Category and Deadline */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Category *
                      </label>
                      <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        placeholder="e.g. Software Development"
                        className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: errors.category ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: errors.category ? `${ColorPalette.error}05` : ColorPalette.background,
                          color: ColorPalette.text,
                          focusRingColor: errors.category ? ColorPalette.error : ColorPalette.primary
                        }}
                      />
                      {errors.category && (
                        <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.category}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Application Deadline *
                      </label>
                      <input
                        type="date"
                        name="applicationDeadline"
                        value={formData.applicationDeadline}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: errors.applicationDeadline ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: errors.applicationDeadline ? `${ColorPalette.error}05` : ColorPalette.background,
                          color: ColorPalette.text,
                          focusRingColor: errors.applicationDeadline ? ColorPalette.error : ColorPalette.primary
                        }}
                      />
                      {errors.applicationDeadline && (
                        <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.applicationDeadline}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Salary with AI suggestion hint */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: ColorPalette.text }}>
                        <DollarSign className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                        Salary Range *
                      </h3>
                      {showAiPanel && formData.title && formData.location.city && (
                        <button
                          type="button"
                          onClick={suggestSalary}
                          disabled={aiLoading.salary}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:scale-105"
                          style={{
                            backgroundColor: ColorPalette.warning + '20',
                            color: ColorPalette.warning
                          }}
                        >
                          {aiLoading.salary ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <Zap className="h-3 w-3" />
                          )}
                          <span>AI Suggest</span>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Min Salary *
                        </label>
                        <input
                          type="number"
                          name="salary.min"
                          value={formData.salary.min}
                          onChange={handleChange}
                          placeholder="50000"
                          className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: errors['salary.min'] ? ColorPalette.error : ColorPalette.gray300,
                            backgroundColor: errors['salary.min'] ? `${ColorPalette.error}05` : ColorPalette.background,
                            color: ColorPalette.text,
                            focusRingColor: errors['salary.min'] ? ColorPalette.error : ColorPalette.primary
                          }}
                        />
                        {errors['salary.min'] && (
                          <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                            <AlertCircle className="h-4 w-4" />
                            {errors['salary.min']}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Max Salary *
                        </label>
                        <input
                          type="number"
                          name="salary.max"
                          value={formData.salary.max}
                          onChange={handleChange}
                          placeholder="80000"
                          className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: errors['salary.max'] ? ColorPalette.error : ColorPalette.gray300,
                            backgroundColor: errors['salary.max'] ? `${ColorPalette.error}05` : ColorPalette.background,
                            color: ColorPalette.text,
                            focusRingColor: errors['salary.max'] ? ColorPalette.error : ColorPalette.primary
                          }}
                        />
                        {errors['salary.max'] && (
                          <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                            <AlertCircle className="h-4 w-4" />
                            {errors['salary.max']}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Currency
                        </label>
                        <select
                          name="salary.currency"
                          value={formData.salary.currency}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                          style={{
                            borderColor: ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text
                          }}
                        >
                          <option value="CAD">CAD</option>
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Period
                        </label>
                        <select
                          name="salary.period"
                          value={formData.salary.period}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                          style={{
                            borderColor: ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text
                          }}
                        >
                          <option value="yearly">Per Year</option>
                          <option value="monthly">Per Month</option>
                          <option value="hourly">Per Hour</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                      <Clock className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                      Experience Required *
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Minimum Years *
                        </label>
                        <input
                          type="number"
                          name="experience.min"
                          value={formData.experience.min}
                          onChange={handleChange}
                          placeholder="0"
                          min="0"
                          className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: errors['experience.min'] ? ColorPalette.error : ColorPalette.gray300,
                            backgroundColor: errors['experience.min'] ? `${ColorPalette.error}05` : ColorPalette.background,
                            color: ColorPalette.text,
                            focusRingColor: errors['experience.min'] ? ColorPalette.error : ColorPalette.primary
                          }}
                        />
                        {errors['experience.min'] && (
                          <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                            <AlertCircle className="h-4 w-4" />
                            {errors['experience.min']}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Maximum Years *
                        </label>
                        <input
                          type="number"
                          name="experience.max"
                          value={formData.experience.max}
                          onChange={handleChange}
                          placeholder="5"
                          min="0"
                          className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: errors['experience.max'] ? ColorPalette.error : ColorPalette.gray300,
                            backgroundColor: errors['experience.max'] ? `${ColorPalette.error}05` : ColorPalette.background,
                            color: ColorPalette.text,
                            focusRingColor: errors['experience.max'] ? ColorPalette.error : ColorPalette.primary
                          }}
                        />
                        {errors['experience.max'] && (
                          <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                            <AlertCircle className="h-4 w-4" />
                            {errors['experience.max']}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Job Content with AI assistance */}
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold" style={{ color: ColorPalette.text }}>
                    Job Content
                  </h2>

                  {/* Description with AI generation */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Job Description *
                      </label>
                      {showAiPanel && formData.title && (
                        <button
                          type="button"
                          onClick={generateJobDescription}
                          disabled={aiLoading.description}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:scale-105"
                          style={{
                            backgroundColor: ColorPalette.primary + '20',
                            color: ColorPalette.primary
                          }}
                        >
                          {aiLoading.description ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <Wand2 className="h-3 w-3" />
                          )}
                          <span>AI Generate</span>
                        </button>
                      )}
                    </div>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the role, responsibilities, and what makes this position exciting..."
                      rows="6"
                      className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 resize-none transition-colors"
                      style={{
                        borderColor: errors.description ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: errors.description ? `${ColorPalette.error}05` : ColorPalette.background,
                        color: ColorPalette.text,
                        focusRingColor: errors.description ? ColorPalette.error : ColorPalette.primary
                      }}
                    />
                    {errors.description && (
                      <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                        <AlertCircle className="h-4 w-4" />
                        {errors.description}
                      </p>
                    )}
                  </div>

                  {/* Requirements with AI generation */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Requirements *
                      </label>
                      {showAiPanel && formData.title && (
                        <button
                          type="button"
                          onClick={generateRequirements}
                          disabled={aiLoading.requirements}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:scale-105"
                          style={{
                            backgroundColor: ColorPalette.secondary + '20',
                            color: ColorPalette.secondary
                          }}
                        >
                          {aiLoading.requirements ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <FileText className="h-3 w-3" />
                          )}
                          <span>AI Generate</span>
                        </button>
                      )}
                    </div>
                    <textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleChange}
                      placeholder="List the education, experience, skills, and qualifications needed..."
                      rows="5"
                      className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 resize-none transition-colors"
                      style={{
                        borderColor: errors.requirements ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: errors.requirements ? `${ColorPalette.error}05` : ColorPalette.background,
                        color: ColorPalette.text,
                        focusRingColor: errors.requirements ? ColorPalette.error : ColorPalette.primary
                      }}
                    />
                    {errors.requirements && (
                      <p className="text-sm mt-2 font-medium flex items-center gap-1" style={{ color: ColorPalette.error }}>
                        <AlertCircle className="h-4 w-4" />
                        {errors.requirements}
                      </p>
                    )}
                  </div>

                  {/* Skills with AI suggestions */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Required Skills
                      </label>
                      {showAiPanel && formData.title && (
                        <button
                          type="button"
                          onClick={suggestSkills}
                          disabled={aiLoading.skills}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:scale-105"
                          style={{
                            backgroundColor: ColorPalette.success + '20',
                            color: ColorPalette.success
                          }}
                        >
                          {aiLoading.skills ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <Target className="h-3 w-3" />
                          )}
                          <span>AI Suggest</span>
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="Enter a skill"
                        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      />
                      <button
                        type="button"
                        onClick={addSkill}
                        className="px-4 py-2 rounded-lg flex items-center gap-2"
                        style={{ backgroundColor: ColorPalette.primary, color: 'white' }}
                      >
                        <PlusCircle className="h-4 w-4" />
                        Add
                      </button>
                    </div>
                    {formData.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                            style={{
                              backgroundColor: `${ColorPalette.primary}20`,
                              color: ColorPalette.primary
                            }}
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeSkill(index)}
                              className="hover:bg-red-200 rounded-full p-1"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Benefits */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                      Benefits & Perks
                    </label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={newBenefit}
                        onChange={(e) => setNewBenefit(e.target.value)}
                        placeholder="Enter a benefit"
                        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())}
                      />
                      <button
                        type="button"
                        onClick={addBenefit}
                        className="px-4 py-2 rounded-lg flex items-center gap-2"
                        style={{ backgroundColor: ColorPalette.primary, color: 'white' }}
                      >
                        <PlusCircle className="h-4 w-4" />
                        Add
                      </button>
                    </div>
                    {formData.benefits.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.benefits.map((benefit, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                            style={{
                              backgroundColor: `${ColorPalette.success}20`,
                              color: ColorPalette.success
                            }}
                          >
                            {benefit}
                            <button
                              type="button"
                              onClick={() => removeBenefit(index)}
                              className="hover:bg-red-200 rounded-full p-1"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Job Features */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex items-center gap-3 cursor-pointer p-4 border rounded-lg">
                      <input
                        type="checkbox"
                        name="isFeatured"
                        checked={formData.isFeatured}
                        onChange={handleChange}
                        className="w-5 h-5"
                        style={{ accentColor: ColorPalette.primary }}
                      />
                      <div>
                        <span className="font-medium" style={{ color: ColorPalette.text }}>Featured Job</span>
                        <p className="text-sm" style={{ color: ColorPalette.gray600 }}>
                          Highlight this job for increased visibility
                        </p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer p-4 border rounded-lg">
                      <input
                        type="checkbox"
                        name="isUrgent"
                        checked={formData.isUrgent}
                        onChange={handleChange}
                        className="w-5 h-5"
                        style={{ accentColor: ColorPalette.error }}
                      />
                      <div>
                        <span className="font-medium" style={{ color: ColorPalette.text }}>Urgent Hiring</span>
                        <p className="text-sm" style={{ color: ColorPalette.gray600 }}>
                          Mark as urgent to attract immediate applications
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-between items-center pt-6 border-t" style={{ borderColor: ColorPalette.gray200 }}>
                  <button
                    type="button"
                    onClick={() => navigate('/employer-dashboard')}
                    className="flex items-center gap-2 px-6 py-3 border rounded-lg font-medium transition-all hover:scale-105"
                    style={{
                      borderColor: ColorPalette.gray300,
                      color: ColorPalette.gray700,
                      backgroundColor: ColorPalette.background
                    }}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.primary,
                      color: ColorPalette.background,
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Posting Job...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Post Job
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* AI Suggestions Modal */}
        {showAiPanel && (aiSuggestions.description || aiSuggestions.requirements || aiSuggestions.skills.length > 0 || aiSuggestions.salaryRange || aiSuggestions.optimization) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-96 overflow-y-auto" style={{ backgroundColor: ColorPalette.background }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: ColorPalette.text }}>
                  <Sparkles className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                  AI Suggestions
                </h3>
                <button
                  onClick={() => setShowAiPanel(false)}
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: ColorPalette.gray100 }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Description Suggestion */}
              {aiSuggestions.description && (
                <div className="mb-4 p-4 rounded-lg" style={{ backgroundColor: ColorPalette.primary + '10' }}>
                  <h4 className="font-semibold mb-2" style={{ color: ColorPalette.primary }}>
                    Suggested Job Description
                  </h4>
                  <p className="text-sm mb-3" style={{ color: ColorPalette.text }}>
                    {aiSuggestions.description}
                  </p>
                  <button
                    onClick={() => applySuggestion('description', aiSuggestions.description)}
                    className="px-4 py-2 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: ColorPalette.primary, color: 'white' }}
                  >
                    Apply Description
                  </button>
                </div>
              )}

              {/* Requirements Suggestion */}
              {aiSuggestions.requirements && (
                <div className="mb-4 p-4 rounded-lg" style={{ backgroundColor: ColorPalette.secondary + '10' }}>
                  <h4 className="font-semibold mb-2" style={{ color: ColorPalette.secondary }}>
                    Suggested Requirements
                  </h4>
                  <p className="text-sm mb-3" style={{ color: ColorPalette.text }}>
                    {aiSuggestions.requirements}
                  </p>
                  <button
                    onClick={() => applySuggestion('requirements', aiSuggestions.requirements)}
                    className="px-4 py-2 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: ColorPalette.secondary, color: 'white' }}
                  >
                    Apply Requirements
                  </button>
                </div>
              )}

              {/* Skills Suggestion */}
              {aiSuggestions.skills.length > 0 && (
                <div className="mb-4 p-4 rounded-lg" style={{ backgroundColor: ColorPalette.success + '10' }}>
                  <h4 className="font-semibold mb-2" style={{ color: ColorPalette.success }}>
                    Suggested Skills
                  </h4>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {aiSuggestions.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 rounded text-xs"
                        style={{
                          backgroundColor: ColorPalette.success + '20',
                          color: ColorPalette.success
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => applySuggestion('skills', aiSuggestions.skills)}
                    className="px-4 py-2 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: ColorPalette.success, color: 'white' }}
                  >
                    Add Skills
                  </button>
                </div>
              )}

              {/* Salary Suggestion */}
              {aiSuggestions.salaryRange && (
                <div className="mb-4 p-4 rounded-lg" style={{ backgroundColor: ColorPalette.warning + '10' }}>
                  <h4 className="font-semibold mb-2" style={{ color: ColorPalette.warning }}>
                    Market Salary Range
                  </h4>
                  <p className="text-sm mb-3" style={{ color: ColorPalette.text }}>
                    ${aiSuggestions.salaryRange.min?.toLocaleString()} - ${aiSuggestions.salaryRange.max?.toLocaleString()} {formData.salary.currency} {formData.salary.period}
                  </p>
                  <button
                    onClick={() => applySuggestion('salary', aiSuggestions.salaryRange)}
                    className="px-4 py-2 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: ColorPalette.warning, color: 'white' }}
                  >
                    Apply Salary Range
                  </button>
                </div>
              )}

              {/* Optimization Suggestion */}
              {aiSuggestions.optimization && (
                <div className="p-4 rounded-lg" style={{ backgroundColor: ColorPalette.error + '10' }}>
                  <h4 className="font-semibold mb-2" style={{ color: ColorPalette.error }}>
                    Content Optimization
                  </h4>
                  <div className="text-sm space-y-2" style={{ color: ColorPalette.text }}>
                    {aiSuggestions.optimization.suggestions?.map((suggestion, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <span className="text-xs font-medium px-2 py-1 rounded" style={{
                          backgroundColor: suggestion.type === 'warning' ? ColorPalette.warning + '20' : ColorPalette.success + '20',
                          color: suggestion.type === 'warning' ? ColorPalette.warning : ColorPalette.success
                        }}>
                          {suggestion.type}
                        </span>
                        <span>{suggestion.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostJob;