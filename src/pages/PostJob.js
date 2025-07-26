// src/pages/PostJob.js - Enhanced with Google Places Autocomplete
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorPalette from '../components/common/ColorPalette';
import LocationAutocomplete from '../components/LocationAutocomplete';
import * as api from '../services/api';
import { 
  Building, MapPin, DollarSign, Clock, FileText, Users, Mail,
  Save, ArrowLeft, CheckCircle, AlertCircle, X, PlusCircle,
  Sparkles, Wand2, Target, TrendingUp, Eye, Lightbulb,
  RefreshCw, Zap, Brain, BarChart3, Edit3, Monitor, Bookmark,
  Send, Calendar, Briefcase, Globe, Star, Timer, Shield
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
      address: '', // NEW: Added for Google Places full address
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
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newBenefit, setNewBenefit] = useState('');
  
  // Preview and Draft States
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [actionType, setActionType] = useState(''); // 'post' or 'draft'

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

  // NEW: Location state for autocomplete
  const [showLocationAutocomplete, setShowLocationAutocomplete] = useState(true);
  const [locationInputValue, setLocationInputValue] = useState('');

  // Dropdown Options
  const industryOptions = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
    'Manufacturing', 'Retail', 'Consulting', 'Media', 'Real Estate'
  ];

  const categoryOptions = [
    'Software Development', 'Data Science', 'Design', 'Marketing',
    'Sales', 'Finance', 'Human Resources', 'Operations', 'Customer Service'
  ];

  const jobTypeOptions = [
    'Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'
  ];

  const provinceOptions = [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick',
    'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon'
  ];

  const countryOptions = [
    'Canada', 'United States', 'United Kingdom', 'Australia', 'Germany', 'France'
  ];

  const currencyOptions = [
    { value: 'CAD', label: 'CAD - Canadian Dollar' },
    { value: 'USD', label: 'USD - US Dollar' },
    { value: 'EUR', label: 'EUR - Euro' },
    { value: 'GBP', label: 'GBP - British Pound' }
  ];

  const periodOptions = [
    { value: 'yearly', label: 'Per Year' },
    { value: 'monthly', label: 'Per Month' },
    { value: 'hourly', label: 'Per Hour' }
  ];

  // Dynamic Data
  const [companies, setCompanies] = useState([]);

  // NEW: Handle location selection from Google Places Autocomplete
  const handleLocationSelect = (locationData) => {
    console.log('📍 Location selected:', locationData);
    
    setFormData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        address: locationData.address || '',
        city: locationData.city || '',
        province: locationData.province || prev.location.province,
        country: locationData.country || prev.location.country
      }
    }));

    // Clear location-related errors
    setErrors(prev => ({
      ...prev,
      'location.city': '',
      'location.province': ''
    }));

    // Update the input display value
    setLocationInputValue(locationData.address || '');
    
    // Show success feedback
    console.log('✅ Location auto-filled:', {
      city: locationData.city,
      province: locationData.province,
      country: locationData.country
    });
  };

  // NEW: Toggle between autocomplete and manual entry
  const toggleLocationMode = () => {
    setShowLocationAutocomplete(!showLocationAutocomplete);
    if (!showLocationAutocomplete) {
      // Switching to autocomplete, clear manual entries
      setLocationInputValue('');
    } else {
      // Switching to manual, keep current values
      setLocationInputValue('');
    }
  };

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
          
          // Use actual user ID and company name from profile
          const companyName = parsedUser.companyName || '';
          // Auto-fill industry and category from user profile
          const userIndustry = parsedUser.industry || parsedUser.companyIndustry || '';
          const userCategory = parsedUser.category || parsedUser.jobCategory || '';
          
          setFormData(prev => ({
            ...prev,
            company: parsedUser.id,
            companyName: companyName,
            industry: userIndustry,
            category: userCategory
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
            companyName: company.name,
            // Auto-fill from company profile
            industry: company.industry || prev.industry,
            category: company.primaryCategory || prev.category
          }));
        } else {
          const companyName = user.companyName || '';
          setFormData(prev => ({
            ...prev,
            company: user.id,
            companyName: companyName
          }));
        }
      } catch (error) {
        console.error('Error loading company:', error);
        const companyName = user.companyName || '';
        setFormData(prev => ({
          ...prev,
          company: user.id,
          companyName: companyName
        }));
      }
    };

    loadCompanyData();
  }, [isAuthenticated, user]);

  // AI Service Functions (keeping existing logic)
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

  // AI Features (keeping existing logic intact)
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

  // Apply AI Suggestion (keeping existing logic)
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

  // Handle Input Changes (keeping existing logic)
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

    // Clear field-specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Add/Remove Skills and Benefits (keeping existing logic)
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

  // Validation (keeping existing logic)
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
      today.setHours(0, 0, 0, 0);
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

  // Handle Save as Draft
  const handleSaveAsDraft = async () => {
    setIsSavingDraft(true);
    
    try {
      const draftData = {
        ...formData,
        status: 'draft'
      };

      const response = await api.jobsAPI.createJob(draftData);

      if (response && response.success) {
        setSuccessMessage(`Job "${formData.title}" saved as draft successfully!`);
        setTimeout(() => {
          navigate('/employer-dashboard');
        }, 2000);
      } else {
        throw new Error(response?.message || 'Failed to save draft');
      }
    } catch (error) {
      console.error('❌ Error saving draft:', error);
      setErrors({ 
        submit: `Failed to save draft: ${error.message}` 
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Handle action confirmation
  const handleActionConfirm = (action) => {
    setActionType(action);
    if (action === 'post') {
      const isValid = validateForm();
      if (!isValid) {
        console.log('❌ Form validation failed, highlighting field errors');
        setTimeout(() => {
          const firstErrorField = document.querySelector('input[style*="border-color: rgb(239, 68, 68)"], textarea[style*="border-color: rgb(239, 68, 68)"], select[style*="border-color: rgb(239, 68, 68)"]');
          if (firstErrorField) {
            firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstErrorField.focus();
          }
        }, 100);
        return;
      }
    }
    setShowConfirmDialog(true);
  };

  // Execute final action
  const executeAction = async () => {
    setShowConfirmDialog(false);
    
    if (actionType === 'post') {
      await handleSubmit();
    } else if (actionType === 'draft') {
      await handleSaveAsDraft();
    }
  };

  // Submit Handler (modified for confirmation flow)
  const handleSubmit = async () => {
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

  // Job Preview Component (keeping existing logic)
  const JobPreview = () => (
    <div className="space-y-6">
      {/* Job Header */}
      <div className="border-b pb-6" style={{ borderColor: ColorPalette.gray200 }}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold" style={{ color: ColorPalette.text }}>
                {formData.title || 'Job Title'}
              </h1>
              {formData.isUrgent && (
                <span className="px-2 py-1 rounded-full text-xs font-medium" style={{
                  backgroundColor: ColorPalette.error + '20',
                  color: ColorPalette.error
                }}>
                  🚨 Urgent
                </span>
              )}
              {formData.isFeatured && (
                <span className="px-2 py-1 rounded-full text-xs font-medium" style={{
                  backgroundColor: ColorPalette.warning + '20',
                  color: ColorPalette.warning
                }}>
                  ⭐ Featured
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-4 text-sm mb-3" style={{ color: ColorPalette.gray600 }}>
              <div className="flex items-center gap-1">
                <Building className="h-4 w-4" />
                <span>{formData.companyName || 'Company Name'}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>
                  {formData.location.city && formData.location.province 
                    ? `${formData.location.city}, ${formData.location.province}`
                    : 'Location'}
                  {formData.location.isRemote && ' (Remote)'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{formData.jobType}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm" style={{ color: ColorPalette.gray600 }}>
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                <span>
                  {formData.salary.min && formData.salary.max
                    ? `$${parseInt(formData.salary.min).toLocaleString()} - $${parseInt(formData.salary.max).toLocaleString()} ${formData.salary.currency} ${formData.salary.period}`
                    : 'Salary range'
                  }
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Timer className="h-4 w-4" />
                <span>
                  {formData.experience.min !== '' && formData.experience.max !== ''
                    ? `${formData.experience.min}-${formData.experience.max} years exp`
                    : 'Experience required'
                  }
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm" style={{ color: ColorPalette.gray500 }}>
              Application Deadline
            </div>
            <div className="font-medium" style={{ color: ColorPalette.text }}>
              {formData.applicationDeadline 
                ? new Date(formData.applicationDeadline).toLocaleDateString()
                : 'Not set'
              }
            </div>
          </div>
        </div>
      </div>

      {/* Job Description */}
      <div>
        <h3 className="text-lg font-semibold mb-3" style={{ color: ColorPalette.text }}>
          Job Description
        </h3>
        <div className="prose max-w-none" style={{ color: ColorPalette.gray700 }}>
          {formData.description ? (
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {formData.description}
            </div>
          ) : (
            <p style={{ color: ColorPalette.gray400 }}>No description provided</p>
          )}
        </div>
      </div>

      {/* Requirements */}
      <div>
        <h3 className="text-lg font-semibold mb-3" style={{ color: ColorPalette.text }}>
          Requirements
        </h3>
        <div className="prose max-w-none" style={{ color: ColorPalette.gray700 }}>
          {formData.requirements ? (
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {formData.requirements}
            </div>
          ) : (
            <p style={{ color: ColorPalette.gray400 }}>No requirements specified</p>
          )}
        </div>
      </div>

      {/* Skills */}
      {formData.skills.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3" style={{ color: ColorPalette.text }}>
            Required Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {formData.skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 rounded-full text-sm font-medium"
                style={{
                  backgroundColor: ColorPalette.primary + '20',
                  color: ColorPalette.primary
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Benefits */}
      {formData.benefits.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3" style={{ color: ColorPalette.text }}>
            Benefits & Perks
          </h3>
          <div className="flex flex-wrap gap-2">
            {formData.benefits.map((benefit, index) => (
              <span
                key={index}
                className="px-3 py-1 rounded-full text-sm font-medium"
                style={{
                  backgroundColor: ColorPalette.success + '20',
                  color: ColorPalette.success
                }}
              >
                {benefit}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Additional Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t" style={{ borderColor: ColorPalette.gray200 }}>
        <div>
          <h4 className="font-medium mb-2" style={{ color: ColorPalette.text }}>Industry</h4>
          <p style={{ color: ColorPalette.gray600 }}>{formData.industry || 'Not specified'}</p>
        </div>
        <div>
          <h4 className="font-medium mb-2" style={{ color: ColorPalette.text }}>Category</h4>
          <p style={{ color: ColorPalette.gray600 }}>{formData.category || 'Not specified'}</p>
        </div>
      </div>
    </div>
  );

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
        
        {/* Header with AI Toggle and Preview Toggle */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-3xl font-bold" style={{ color: ColorPalette.text }}>
              {isPreviewMode ? 'Job Preview' : 'Post a New Job'}
            </h1>
            
            {/* Preview Toggle */}
            <button
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105"
              style={{
                backgroundColor: isPreviewMode ? ColorPalette.secondary : ColorPalette.background,
                color: isPreviewMode ? ColorPalette.background : ColorPalette.secondary,
                border: `2px solid ${ColorPalette.secondary}`
              }}
            >
              {isPreviewMode ? <Edit3 className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
              {isPreviewMode ? 'Edit Mode' : 'Preview'}
            </button>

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
            {isPreviewMode 
              ? 'Review how your job posting will appear to candidates'
              : 'Create a job posting to attract qualified candidates with AI-powered assistance'
            }
          </p>
        </div>

        {/* Confirmation Dialog */}
        {showConfirmDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="rounded-xl shadow-xl border p-6 max-w-md w-full mx-4" style={{ 
              backgroundColor: ColorPalette.background 
            }}>
              <div className="flex items-center gap-3 mb-4">
                {actionType === 'post' ? (
                  <Send className="h-6 w-6" style={{ color: ColorPalette.primary }} />
                ) : (
                  <Bookmark className="h-6 w-6" style={{ color: ColorPalette.secondary }} />
                )}
                <h3 className="text-lg font-semibold" style={{ color: ColorPalette.text }}>
                  {actionType === 'post' ? 'Confirm Job Posting' : 'Save as Draft'}
                </h3>
              </div>
              
              <p className="mb-6" style={{ color: ColorPalette.gray600 }}>
                {actionType === 'post' 
                  ? `Are you ready to publish "${formData.title}"? This will make it visible to job seekers immediately.`
                  : `Save "${formData.title}" as a draft? You can edit and publish it later.`
                }
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="px-4 py-2 border rounded-lg font-medium transition-all hover:scale-105"
                  style={{
                    borderColor: ColorPalette.gray300,
                    color: ColorPalette.gray700,
                    backgroundColor: ColorPalette.background
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={executeAction}
                  disabled={isSubmitting || isSavingDraft}
                  className="px-6 py-2 rounded-lg font-medium transition-all hover:scale-105 disabled:opacity-50"
                  style={{
                    backgroundColor: actionType === 'post' ? ColorPalette.primary : ColorPalette.secondary,
                    color: ColorPalette.background
                  }}
                >
                  {actionType === 'post' ? 'Publish Job' : 'Save Draft'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* AI Assistant Panel */}
          {showAiPanel && !isPreviewMode && (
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

          {/* Main Content Area */}
          <div className={showAiPanel && !isPreviewMode ? "lg:col-span-3" : "lg:col-span-4"}>
            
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

            {/* Success Message */}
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

            {/* Main Content */}
            <div className="rounded-xl shadow-lg border p-8" style={{ backgroundColor: ColorPalette.background }}>
              
              {/* Conditional rendering based on preview mode */}
              {isPreviewMode ? (
                <JobPreview />
              ) : (
                <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
                  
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
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                        style={{
                          borderColor: errors.title ? '#ef4444' : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text,
                          boxShadow: errors.title ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                        }}
                      />
                      {errors.title && (
                        <div style={{
                          marginTop: '6px',
                          padding: '8px 12px',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          borderRadius: '6px',
                          fontSize: '13px',
                          color: '#dc2626',
                          lineHeight: '1.4'
                        }}>
                          <strong>Job title required!</strong>
                          <span style={{ 
                            color: '#374151', 
                            fontWeight: 'normal',
                            fontStyle: 'italic' 
                          }}>
                            {' '}Example: Senior Software Engineer
                          </span>
                        </div>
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

                    {/* ENHANCED: Location with Google Places Autocomplete */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                          Job Location *
                        </label>
                        <button
                          type="button"
                          onClick={toggleLocationMode}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:scale-105"
                          style={{
                            backgroundColor: ColorPalette.primary + '20',
                            color: ColorPalette.primary
                          }}
                        >
                          <Globe className="h-3 w-3" />
                          {showLocationAutocomplete ? 'Manual Entry' : 'Use Autocomplete'}
                        </button>
                      </div>

                      {showLocationAutocomplete ? (
                        <>
                          {/* Google Places Autocomplete */}
                          <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                              Search Location
                            </label>
                            <div className="relative">
                              <LocationAutocomplete
                                onSelect={handleLocationSelect}
                                defaultValue={locationInputValue}
                              />
                              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                <MapPin className="h-4 w-4" style={{ color: ColorPalette.gray400 }} />
                              </div>
                            </div>
                            <p className="text-xs mt-1" style={{ color: ColorPalette.gray500 }}>
                              Start typing to search for locations with Google Places
                            </p>
                          </div>

                          {/* Display Selected Location */}
                          {(formData.location.city || formData.location.province || formData.location.country) && (
                            <div className="p-4 rounded-lg border" style={{
                              backgroundColor: ColorPalette.success + '10',
                              borderColor: ColorPalette.success + '20'
                            }}>
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="h-4 w-4" style={{ color: ColorPalette.success }} />
                                <span className="text-sm font-medium" style={{ color: ColorPalette.success }}>
                                  Location Selected
                                </span>
                              </div>
                              <div className="text-sm" style={{ color: ColorPalette.gray700 }}>
                                <div><strong>City:</strong> {formData.location.city || 'Not selected'}</div>
                                <div><strong>Province:</strong> {formData.location.province || 'Not selected'}</div>
                                <div><strong>Country:</strong> {formData.location.country || 'Not selected'}</div>
                                {formData.location.address && (
                                  <div><strong>Full Address:</strong> {formData.location.address}</div>
                                )}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        /* Manual Location Entry */
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                              className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                              style={{
                                borderColor: errors['location.city'] ? '#ef4444' : ColorPalette.gray300,
                                backgroundColor: ColorPalette.background,
                                color: ColorPalette.text,
                                boxShadow: errors['location.city'] ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                              }}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                              Province *
                            </label>
                            <select
                              name="location.province"
                              value={formData.location.province}
                              onChange={handleChange}
                              className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                              style={{
                                borderColor: errors['location.province'] ? '#ef4444' : ColorPalette.gray300,
                                backgroundColor: ColorPalette.background,
                                color: ColorPalette.text,
                                boxShadow: errors['location.province'] ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                              }}
                            >
                              <option value="">Select Province</option>
                              {provinceOptions.map(province => (
                                <option key={province} value={province}>{province}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                              Country
                            </label>
                            <select
                              name="location.country"
                              value={formData.location.country}
                              onChange={handleChange}
                              className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                              style={{
                                borderColor: ColorPalette.gray300,
                                backgroundColor: ColorPalette.background,
                                color: ColorPalette.text
                              }}
                            >
                              {countryOptions.map(country => (
                                <option key={country} value={country}>{country}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Location Validation Errors */}
                      {(errors['location.city'] || errors['location.province']) && (
                        <div style={{
                          marginTop: '6px',
                          padding: '8px 12px',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          borderRadius: '6px',
                          fontSize: '13px',
                          color: '#dc2626',
                          lineHeight: '1.4'
                        }}>
                          <strong>Location required!</strong>
                          <div style={{ marginTop: '4px' }}>
                            {errors['location.city'] && (
                              <div>• City is required</div>
                            )}
                            {errors['location.province'] && (
                              <div>• Province is required</div>
                            )}
                          </div>
                        </div>
                      )}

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
                  </div>

                  {/* Rest of the form continues with existing logic... */}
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
                          {jobTypeOptions.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Industry * {formData.industry && (
                            <span className="text-xs font-normal" style={{ color: ColorPalette.success }}>
                              (Auto-filled from profile)
                            </span>
                          )}
                        </label>
                        <select
                          name="industry"
                          value={formData.industry}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                          style={{
                            borderColor: errors.industry ? '#ef4444' : ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text,
                            boxShadow: errors.industry ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                          }}
                        >
                          <option value="">Select Industry</option>
                          {industryOptions.map(industry => (
                            <option key={industry} value={industry}>{industry}</option>
                          ))}
                        </select>
                        {errors.industry && (
                          <div style={{
                            marginTop: '6px',
                            padding: '8px 12px',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px',
                            fontSize: '13px',
                            color: '#dc2626',
                            lineHeight: '1.4'
                          }}>
                            <strong>Industry required!</strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Category and Deadline */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Category * {formData.category && (
                            <span className="text-xs font-normal" style={{ color: ColorPalette.success }}>
                              (Auto-filled from profile)
                            </span>
                          )}
                        </label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                          style={{
                            borderColor: errors.category ? '#ef4444' : ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text,
                            boxShadow: errors.category ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                          }}
                        >
                          <option value="">Select Category</option>
                          {categoryOptions.map(category => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                        {errors.category && (
                          <div style={{
                            marginTop: '6px',
                            padding: '8px 12px',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px',
                            fontSize: '13px',
                            color: '#dc2626',
                            lineHeight: '1.4'
                          }}>
                            <strong>Category required!</strong>
                          </div>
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
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                          style={{
                            borderColor: errors.applicationDeadline ? '#ef4444' : ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text,
                            boxShadow: errors.applicationDeadline ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                          }}
                        />
                        {errors.applicationDeadline && (
                          <div style={{
                            marginTop: '6px',
                            padding: '8px 12px',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px',
                            fontSize: '13px',
                            color: '#dc2626',
                            lineHeight: '1.4'
                          }}>
                            <strong>Deadline required!</strong>
                          </div>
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
                            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                            style={{
                              borderColor: errors['salary.min'] ? '#ef4444' : ColorPalette.gray300,
                              backgroundColor: ColorPalette.background,
                              color: ColorPalette.text,
                              boxShadow: errors['salary.min'] ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                            }}
                          />
                          {errors['salary.min'] && (
                            <div style={{
                              marginTop: '6px',
                              padding: '8px 12px',
                              backgroundColor: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '6px',
                              fontSize: '13px',
                              color: '#dc2626',
                              lineHeight: '1.4'
                            }}>
                              <strong>Min salary required!</strong>
                            </div>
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
                            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                            style={{
                              borderColor: errors['salary.max'] ? '#ef4444' : ColorPalette.gray300,
                              backgroundColor: ColorPalette.background,
                              color: ColorPalette.text,
                              boxShadow: errors['salary.max'] ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                            }}
                          />
                          {errors['salary.max'] && (
                            <div style={{
                              marginTop: '6px',
                              padding: '8px 12px',
                              backgroundColor: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '6px',
                              fontSize: '13px',
                              color: '#dc2626',
                              lineHeight: '1.4'
                            }}>
                              <strong>Max salary required!</strong>
                            </div>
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
                            {currencyOptions.map(currency => (
                              <option key={currency.value} value={currency.value}>{currency.label}</option>
                            ))}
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
                            {periodOptions.map(period => (
                              <option key={period.value} value={period.value}>{period.label}</option>
                            ))}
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
                            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                            style={{
                              borderColor: errors['experience.min'] ? '#ef4444' : ColorPalette.gray300,
                              backgroundColor: ColorPalette.background,
                              color: ColorPalette.text,
                              boxShadow: errors['experience.min'] ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                            }}
                          />
                          {errors['experience.min'] && (
                            <div style={{
                              marginTop: '6px',
                              padding: '8px 12px',
                              backgroundColor: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '6px',
                              fontSize: '13px',
                              color: '#dc2626',
                              lineHeight: '1.4'
                            }}>
                              <strong>Min experience required!</strong>
                            </div>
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
                            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
                            style={{
                              borderColor: errors['experience.max'] ? '#ef4444' : ColorPalette.gray300,
                              backgroundColor: ColorPalette.background,
                              color: ColorPalette.text,
                              boxShadow: errors['experience.max'] ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                            }}
                          />
                          {errors['experience.max'] && (
                            <div style={{
                              marginTop: '6px',
                              padding: '8px 12px',
                              backgroundColor: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '6px',
                              fontSize: '13px',
                              color: '#dc2626',
                              lineHeight: '1.4'
                            }}>
                              <strong>Max experience required!</strong>
                            </div>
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
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none transition-all duration-300"
                        style={{
                          borderColor: errors.description ? '#ef4444' : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text,
                          boxShadow: errors.description ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                        }}
                      />
                      {errors.description && (
                        <div style={{
                          marginTop: '6px',
                          padding: '8px 12px',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          borderRadius: '6px',
                          fontSize: '13px',
                          color: '#dc2626',
                          lineHeight: '1.4'
                        }}>
                          <strong>Description required!</strong>
                        </div>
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
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none transition-all duration-300"
                        style={{
                          borderColor: errors.requirements ? '#ef4444' : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text,
                          boxShadow: errors.requirements ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : 'none'
                        }}
                      />
                      {errors.requirements && (
                        <div style={{
                          marginTop: '6px',
                          padding: '8px 12px',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          borderRadius: '6px',
                          fontSize: '13px',
                          color: '#dc2626',
                          lineHeight: '1.4'
                        }}>
                          <strong>Requirements required!</strong>
                        </div>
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
                </form>
              )}

              {/* Enhanced Action Buttons */}
              <div className="flex justify-between items-center pt-6 border-t mt-8" style={{ borderColor: ColorPalette.gray200 }}>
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

                <div className="flex gap-3">
                  {/* Save as Draft Button */}
                  <button
                    type="button"
                    onClick={() => handleActionConfirm('draft')}
                    disabled={isSavingDraft || isSubmitting}
                    className="flex items-center gap-2 px-6 py-3 border rounded-lg font-medium transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      borderColor: ColorPalette.secondary,
                      color: ColorPalette.secondary,
                      backgroundColor: ColorPalette.background
                    }}
                  >
                    {isSavingDraft ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2" style={{ borderColor: ColorPalette.secondary }}></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-4 w-4" />
                        Save as Draft
                      </>
                    )}
                  </button>

                  {/* Enhanced Post Job Button */}
                  <button
                    type="button"
                    onClick={() => handleActionConfirm('post')}
                    disabled={isSubmitting || isSavingDraft}
                    className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      backgroundColor: ColorPalette.primary,
                      color: ColorPalette.background,
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Publishing...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Post Job
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Suggestions Panel Modal */}
        {showAiPanel && Object.values(aiSuggestions).some(suggestion => 
          suggestion && (Array.isArray(suggestion) ? suggestion.length > 0 : suggestion !== '')
        ) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="rounded-xl shadow-xl border p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" style={{ 
              backgroundColor: ColorPalette.background 
            }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-6 w-6" style={{ color: ColorPalette.primary }} />
                  <h3 className="text-lg font-semibold" style={{ color: ColorPalette.text }}>
                    AI Suggestions
                  </h3>
                </div>
                <button
                  onClick={() => setShowAiPanel(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                  style={{ color: ColorPalette.gray500 }}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Description Suggestion */}
                {aiSuggestions.description && (
                  <div className="p-4 rounded-lg border" style={{ 
                    backgroundColor: ColorPalette.primary + '10',
                    borderColor: ColorPalette.primary + '20'
                  }}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium" style={{ color: ColorPalette.primary }}>
                        Suggested Job Description
                      </h4>
                      <button
                        onClick={() => applySuggestion('description', aiSuggestions.description)}
                        className="px-3 py-1 rounded text-sm font-medium"
                        style={{
                          backgroundColor: ColorPalette.primary,
                          color: ColorPalette.background
                        }}
                      >
                        Apply
                      </button>
                    </div>
                    <div className="text-sm whitespace-pre-wrap" style={{ color: ColorPalette.gray700 }}>
                      {aiSuggestions.description}
                    </div>
                  </div>
                )}

                {/* Requirements Suggestion */}
                {aiSuggestions.requirements && (
                  <div className="p-4 rounded-lg border" style={{ 
                    backgroundColor: ColorPalette.secondary + '10',
                    borderColor: ColorPalette.secondary + '20'
                  }}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium" style={{ color: ColorPalette.secondary }}>
                        Suggested Requirements
                      </h4>
                      <button
                        onClick={() => applySuggestion('requirements', aiSuggestions.requirements)}
                        className="px-3 py-1 rounded text-sm font-medium"
                        style={{
                          backgroundColor: ColorPalette.secondary,
                          color: ColorPalette.background
                        }}
                      >
                        Apply
                      </button>
                    </div>
                    <div className="text-sm whitespace-pre-wrap" style={{ color: ColorPalette.gray700 }}>
                      {aiSuggestions.requirements}
                    </div>
                  </div>
                )}

                {/* Skills Suggestion */}
                {aiSuggestions.skills && aiSuggestions.skills.length > 0 && (
                  <div className="p-4 rounded-lg border" style={{ 
                    backgroundColor: ColorPalette.success + '10',
                    borderColor: ColorPalette.success + '20'
                  }}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium" style={{ color: ColorPalette.success }}>
                        Suggested Skills
                      </h4>
                      <button
                        onClick={() => applySuggestion('skills', aiSuggestions.skills)}
                        className="px-3 py-1 rounded text-sm font-medium"
                        style={{
                          backgroundColor: ColorPalette.success,
                          color: ColorPalette.background
                        }}
                      >
                        Add All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {aiSuggestions.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full text-sm"
                          style={{
                            backgroundColor: ColorPalette.success + '20',
                            color: ColorPalette.success
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Salary Suggestion */}
                {aiSuggestions.salaryRange && (
                  <div className="p-4 rounded-lg border" style={{ 
                    backgroundColor: ColorPalette.warning + '10',
                    borderColor: ColorPalette.warning + '20'
                  }}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium" style={{ color: ColorPalette.warning }}>
                        Market Salary Range
                      </h4>
                      <button
                        onClick={() => applySuggestion('salary', aiSuggestions.salaryRange)}
                        className="px-3 py-1 rounded text-sm font-medium"
                        style={{
                          backgroundColor: ColorPalette.warning,
                          color: ColorPalette.background
                        }}
                      >
                        Apply
                      </button>
                    </div>
                    <div className="text-sm" style={{ color: ColorPalette.gray700 }}>
                      <div className="flex justify-between">
                        <span>Minimum:</span>
                        <span className="font-medium">${parseInt(aiSuggestions.salaryRange.min).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Maximum:</span>
                        <span className="font-medium">${parseInt(aiSuggestions.salaryRange.max).toLocaleString()}</span>
                      </div>
                      <div className="mt-2 text-xs" style={{ color: ColorPalette.gray600 }}>
                        Based on market data for {formData.title} in {formData.location.city}
                      </div>
                    </div>
                  </div>
                )}

                {/* Optimization Analysis */}
                {aiSuggestions.optimization && (
                  <div className="p-4 rounded-lg border" style={{ 
                    backgroundColor: ColorPalette.error + '10',
                    borderColor: ColorPalette.error + '20'
                  }}>
                    <h4 className="font-medium mb-2" style={{ color: ColorPalette.error }}>
                      Content Optimization Analysis
                    </h4>
                    <div className="space-y-2 text-sm" style={{ color: ColorPalette.gray700 }}>
                      {aiSuggestions.optimization.seoScore && (
                        <div className="flex justify-between">
                          <span>SEO Score:</span>
                          <span className="font-medium">{aiSuggestions.optimization.seoScore}/100</span>
                        </div>
                      )}
                      {aiSuggestions.optimization.biasScore && (
                        <div className="flex justify-between">
                          <span>Bias Score:</span>
                          <span className="font-medium">{aiSuggestions.optimization.biasScore}/100</span>
                        </div>
                      )}
                      {aiSuggestions.optimization.suggestions && (
                        <div className="mt-2">
                          <div className="font-medium mb-1">Suggestions:</div>
                          <ul className="list-disc list-inside space-y-1">
                            {aiSuggestions.optimization.suggestions.map((suggestion, index) => (
                              <li key={index}>{suggestion}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={() => {
                    setAiSuggestions({
                      description: '',
                      requirements: '',
                      skills: [],
                      salaryRange: null,
                      optimization: null
                    });
                    setShowAiPanel(false);
                  }}
                  className="px-4 py-2 rounded-lg font-medium"
                  style={{
                    backgroundColor: ColorPalette.gray200,
                    color: ColorPalette.gray700
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};  

export default PostJob;