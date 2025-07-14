// src/pages/PostJob.js - Basic Working Version
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorPalette from '../components/common/ColorPalette';
import * as api from '../services/api';
import { 
  Building, MapPin, DollarSign, Clock, FileText, Users, Mail,
  Save, ArrowLeft, CheckCircle, AlertCircle, X, PlusCircle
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
    company: '', // This will be ObjectId
    companyName: '', // This will be populated automatically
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
          
          // Auto-fill company information immediately
          const companyName = parsedUser.companyName || 'HyreCrew';
          setFormData(prev => ({
            ...prev,
            company: 'user_company_id',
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

  // Load Company Data (Auto-fill single company)
  useEffect(() => {
    const loadCompanyData = async () => {
      if (!isAuthenticated || !user) return;
      
      try {
        // Try to get company from API
        const response = await api.companyAPI?.getCompanies?.();
        if (response?.success && response?.data && response.data.length > 0) {
          const company = response.data[0]; // Take the first (and likely only) company
          setFormData(prev => ({
            ...prev,
            company: company._id,
            companyName: company.name
          }));
        } else {
          // Fallback: use company info from user profile
          const companyName = user.companyName || 'HyreCrew';
          setFormData(prev => ({
            ...prev,
            company: 'user_company_id', // Use a default ID
            companyName: companyName
          }));
        }
      } catch (error) {
        console.error('Error loading company:', error);
        // Fallback: use company info from user profile
        const companyName = user.companyName || 'HyreCrew';
        setFormData(prev => ({
          ...prev,
          company: 'user_company_id',
          companyName: companyName
        }));
      }
    };

    loadCompanyData();
  }, [isAuthenticated, user]);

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

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Add Skill
  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  // Remove Skill
  const removeSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  // Add Benefit
  const addBenefit = () => {
    if (newBenefit.trim() && !formData.benefits.includes(newBenefit.trim())) {
      setFormData(prev => ({
        ...prev,
        benefits: [...prev.benefits, newBenefit.trim()]
      }));
      setNewBenefit('');
    }
  };

  // Remove Benefit
  const removeBenefit = (index) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index)
    }));
  };

  // Validation with better feedback
  const validateForm = () => {
    console.log('🔍 Starting form validation...');
    const newErrors = {};

    // Required fields
    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
      console.log('❌ Validation failed: title missing');
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Job description is required';
      console.log('❌ Validation failed: description missing');
    }
    if (!formData.requirements.trim()) {
      newErrors.requirements = 'Job requirements are required';
      console.log('❌ Validation failed: requirements missing');
    }
    // Company is auto-filled, no validation needed
    if (!formData.location.city.trim()) {
      newErrors['location.city'] = 'City is required';
      console.log('❌ Validation failed: city missing');
    }
    if (!formData.location.province.trim()) {
      newErrors['location.province'] = 'Province is required';
      console.log('❌ Validation failed: province missing');
    }
    if (!formData.salary.min) {
      newErrors['salary.min'] = 'Minimum salary is required';
      console.log('❌ Validation failed: min salary missing');
    }
    if (!formData.salary.max) {
      newErrors['salary.max'] = 'Maximum salary is required';
      console.log('❌ Validation failed: max salary missing');
    }
    if (!formData.experience.min && formData.experience.min !== 0) {
      newErrors['experience.min'] = 'Minimum experience is required';
      console.log('❌ Validation failed: min experience missing');
    }
    if (!formData.experience.max && formData.experience.max !== 0) {
      newErrors['experience.max'] = 'Maximum experience is required';
      console.log('❌ Validation failed: max experience missing');
    }
    if (!formData.industry.trim()) {
      newErrors.industry = 'Industry is required';
      console.log('❌ Validation failed: industry missing');
    }
    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
      console.log('❌ Validation failed: category missing');
    }
    if (!formData.applicationDeadline) {
      newErrors.applicationDeadline = 'Application deadline is required';
      console.log('❌ Validation failed: deadline missing');
    }

    // Validation rules
    if (formData.salary.min && formData.salary.max) {
      if (parseInt(formData.salary.min) > parseInt(formData.salary.max)) {
        newErrors['salary.max'] = 'Maximum salary must be greater than minimum salary';
        console.log('❌ Validation failed: max salary < min salary');
      }
    }

    if (formData.experience.min !== '' && formData.experience.max !== '') {
      if (parseInt(formData.experience.min) > parseInt(formData.experience.max)) {
        newErrors['experience.max'] = 'Maximum experience must be greater than minimum experience';
        console.log('❌ Validation failed: max experience < min experience');
      }
    }

    if (formData.applicationDeadline) {
      const deadline = new Date(formData.applicationDeadline);
      if (deadline <= new Date()) {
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

  // Submit Handler with better debugging
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('=== FORM SUBMISSION STARTED ===');
    console.log('Form data:', formData);
    
    // Clear previous errors
    setErrors({});
    
    // Validate form
    const isValid = validateForm();
    console.log('Form validation result:', isValid);
    console.log('Validation errors:', errors);
    
    if (!isValid) {
      console.log('❌ Form validation failed, stopping submission');
      setErrors(prev => ({
        ...prev,
        submit: 'Please fix the validation errors above before submitting.'
      }));
      return;
    }

    setIsSubmitting(true);
    console.log('✅ Form validation passed, submitting to API...');
    
    try {
      // Check if API method exists
      if (!api.jobsAPI || !api.jobsAPI.createJob) {
        throw new Error('API method not available: jobsAPI.createJob');
      }
      
      console.log('📡 Calling API with data:', formData);
      const response = await api.jobsAPI.createJob(formData);
      console.log('📡 API Response:', response);

      if (response && response.success) {
        console.log('✅ Job posted successfully!');
        setSuccessMessage(`Job "${formData.title}" posted successfully!`);
        setTimeout(() => {
          navigate('/employer-dashboard');
        }, 2000);
      } else {
        throw new Error(response?.message || 'Failed to post job - no success response');
      }
    } catch (error) {
      console.error('❌ Error posting job:', error);
      setErrors({ 
        submit: `Failed to post job: ${error.message}. Please check the console for more details.` 
      });
    } finally {
      setIsSubmitting(false);
      console.log('=== FORM SUBMISSION ENDED ===');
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
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: ColorPalette.text }}>
            Post a New Job
          </h1>
          <p style={{ color: ColorPalette.gray600 }}>
            Create a job posting to attract qualified candidates
          </p>
        </div>

        {/* Employer Details Section */}
        {user && (
          <div className="mb-8 p-6 rounded-xl border" style={{ 
            backgroundColor: ColorPalette.background,
            borderColor: ColorPalette.gray200 
          }}>
            <div className="flex items-center gap-4">
              {/* Profile Avatar Placeholder */}
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ 
                backgroundColor: ColorPalette.primary + '20',
                color: ColorPalette.primary 
              }}>
                <Building className="h-8 w-8" />
              </div>
              
              {/* Employer Details */}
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
                    <span>Company: {user.companyName || 'HyreCrew'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>Email: {user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>Role: {user.jobTitle || user.position || 'Hiring Manager'}</span>
                  </div>
                </div>
                
                {user.location && (
                  <div className="mt-2 flex items-center gap-2 text-sm" style={{ color: ColorPalette.gray600 }}>
                    <MapPin className="h-4 w-4" />
                    <span>Location: {user.location.city}, {user.location.province}</span>
                  </div>
                )}
              </div>
              
              {/* Company Logo Placeholder */}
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
            
            {/* Additional Info */}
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
                    // Try to navigate to profile, fallback to dashboard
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

        {/* Submit Error */}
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
              
              {/* Job Title */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                  Job Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                  style={{
                    borderColor: errors.title ? ColorPalette.error : ColorPalette.gray300,
                    backgroundColor: ColorPalette.background,
                    color: ColorPalette.text
                  }}
                />
                {errors.title && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.title}</p>}
              </div>

              {/* Company Display (Read-only) */}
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
                    <span className="font-medium">{formData.companyName || 'Loading...'}</span>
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
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                    style={{
                      borderColor: errors.industry ? ColorPalette.error : ColorPalette.gray300,
                      backgroundColor: ColorPalette.background,
                      color: ColorPalette.text
                    }}
                  />
                  {errors.industry && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.industry}</p>}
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
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                    style={{
                      borderColor: errors.category ? ColorPalette.error : ColorPalette.gray300,
                      backgroundColor: ColorPalette.background,
                      color: ColorPalette.text
                    }}
                  />
                  {errors.category && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.category}</p>}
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
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                    style={{
                      borderColor: errors.applicationDeadline ? ColorPalette.error : ColorPalette.gray300,
                      backgroundColor: ColorPalette.background,
                      color: ColorPalette.text
                    }}
                  />
                  {errors.applicationDeadline && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.applicationDeadline}</p>}
                </div>
              </div>

              {/* Salary */}
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                  <DollarSign className="h-5 w-5" style={{ color: ColorPalette.primary }} />
                  Salary Range *
                </h3>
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
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: errors['salary.min'] ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {errors['salary.min'] && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors['salary.min']}</p>}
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
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: errors['salary.max'] ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {errors['salary.max'] && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors['salary.max']}</p>}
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
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: errors['experience.min'] ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {errors['experience.min'] && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors['experience.min']}</p>}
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
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: errors['experience.max'] ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {errors['experience.max'] && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors['experience.max']}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Job Content */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold" style={{ color: ColorPalette.text }}>
                Job Content
              </h2>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                  Job Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the role, responsibilities, and what makes this position exciting..."
                  rows="6"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none"
                  style={{
                    borderColor: errors.description ? ColorPalette.error : ColorPalette.gray300,
                    backgroundColor: ColorPalette.background,
                    color: ColorPalette.text
                  }}
                />
                {errors.description && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.description}</p>}
              </div>

              {/* Requirements */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                  Requirements *
                </label>
                <textarea
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                  placeholder="List the education, experience, skills, and qualifications needed..."
                  rows="5"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none"
                  style={{
                    borderColor: errors.requirements ? ColorPalette.error : ColorPalette.gray300,
                    backgroundColor: ColorPalette.background,
                    color: ColorPalette.text
                  }}
                />
                {errors.requirements && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.requirements}</p>}
              </div>

              {/* Skills */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                  Required Skills
                </label>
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
  );
};

export default PostJob;