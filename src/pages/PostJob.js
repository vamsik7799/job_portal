// Enhanced PostJob.js - Professional Job Posting Form with Real Backend Integration
import React, { useState, useEffect } from 'react';
import {
  Building, MapPin, DollarSign, FileText, Users, Award,
  Clock, Globe, Plus, X, Save, Eye, AlertCircle, CheckCircle, LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, ThemeProvider } from '../components/common/ColorPalette';
import { jobsAPI, authAPI, useAuth } from '../services/api';
import { useNavigate } from 'react-router-dom';

const PostJob = () => {
  const { colors } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    // Basic Information
    title: '',
    location: {
      city: '',
      province: '',
      country: 'Canada',
      isRemote: false
    },
    department: '',
    
    // Compensation
    salary: {
      min: '',
      max: '',
      currency: 'CAD',
      period: 'yearly',
      isNegotiable: false
    },
    
    // Job Details
    jobType: 'Full-time',
    experience: {
      min: 0,
      max: '',
      level: ''
    },
    industry: '',
    category: '',
    
    // Description & Requirements
    description: '',
    requirements: '',
    responsibilities: '',
    
    // Skills & Technologies
    skills: [],
    
    // Benefits & Perks
    benefits: [],
    
    // Application Details
    applicationDeadline: '',
    status: 'active'
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [authError, setAuthError] = useState('');

  // Check authentication on component mount
  useEffect(() => {
    if (!isAuthenticated) {
      setAuthError('You must be logged in as an employer to post jobs.');
    } else if (user && user.userType !== 'employer') {
      setAuthError('Only employers can post jobs. Please login with an employer account.');
    } else {
      setAuthError('');
    }
  }, [isAuthenticated, user]);

  // Predefined options for dropdowns
  const jobTypes = [
    { value: 'Full-time', label: 'Full Time' },
    { value: 'Part-time', label: 'Part Time' },
    { value: 'Contract', label: 'Contract' },
    { value: 'Internship', label: 'Internship' },
    { value: 'Temporary', label: 'Temporary' }
  ];

  const experienceLevels = [
    { value: 'Entry Level', label: 'Entry Level (0-2 years)' },
    { value: 'Mid Level', label: 'Mid Level (2-5 years)' },
    { value: 'Senior Level', label: 'Senior Level (5-8 years)' },
    { value: 'Executive', label: 'Executive/Lead (8+ years)' }
  ];

  const industries = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
    'Sales', 'Manufacturing', 'Retail', 'Consulting', 'Non-Profit',
    'Government', 'Real Estate', 'Transportation', 'Entertainment',
    'Hospitality', 'Construction', 'Agriculture', 'Energy'
  ];

  const categories = [
    'Software Development', 'Data Science', 'Design', 'Marketing',
    'Sales', 'Finance', 'Human Resources', 'Operations', 'Customer Service',
    'Engineering', 'Product Management', 'Business Development'
  ];

  const commonSkills = [
    // Programming Languages
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'TypeScript', 'PHP', 'Ruby', 'Go', 'Rust',
    // Frontend
    'React', 'Vue.js', 'Angular', 'HTML', 'CSS', 'SASS', 'Bootstrap', 'Tailwind CSS',
    // Backend
    'Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot', 'Laravel', 'Ruby on Rails',
    // Databases
    'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'ElasticSearch', 'SQLite',
    // Cloud & DevOps
    'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'Linux',
    // Data & AI
    'Machine Learning', 'Data Science', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
    // Design & Marketing
    'Figma', 'Adobe Creative Suite', 'UI/UX Design', 'Digital Marketing', 'SEO', 'Content Writing',
    // Business
    'Project Management', 'Agile', 'Scrum', 'Business Analysis', 'Sales', 'Customer Service'
  ];

  const commonBenefits = [
    'Health Insurance', 'Dental Insurance', 'Vision Insurance', '401(k) Matching',
    'Flexible Hours', 'Remote Work', 'Paid Time Off', 'Sick Leave',
    'Professional Development', 'Gym Membership', 'Free Lunch', 'Stock Options',
    'Life Insurance', 'Disability Insurance', 'Parental Leave', 'Mental Health Support',
    'Education Reimbursement', 'Conference Attendance', 'Home Office Stipend', 'Transportation Allowance'
  ];

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle nested objects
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
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle array inputs (skills, benefits)
  const handleArrayChange = (field, value) => {
    if (value && !formData[field].includes(value)) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value]
      }));
    }
  };

  const removeFromArray = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Form validation
  const validateStep = (step) => {
    const newErrors = {};

    switch (step) {
      case 1: // Basic Information
        if (!formData.title) newErrors.title = 'Job title is required';
        if (!formData.location.city) newErrors['location.city'] = 'City is required';
        if (!formData.location.province) newErrors['location.province'] = 'Province is required';
        break;
      
      case 2: // Job Details
        if (!formData.jobType) newErrors.jobType = 'Job type is required';
        if (!formData.industry) newErrors.industry = 'Industry is required';
        if (!formData.category) newErrors.category = 'Category is required';
        break;
      
      case 3: // Description
        if (!formData.description) newErrors.description = 'Job description is required';
        if (formData.description.length < 100) newErrors.description = 'Description should be at least 100 characters';
        if (!formData.requirements) newErrors.requirements = 'Job requirements are required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check authentication first
    if (!isAuthenticated) {
      setAuthError('Please login to post a job.');
      return;
    }

    if (user.userType !== 'employer') {
      setAuthError('Only employers can post jobs.');
      return;
    }
    
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage('');
    setErrors({});

    // Transform form data to match backend Job model
    const jobData = {
      title: formData.title,
      description: formData.description,
      requirements: formData.requirements,
      responsibilities: formData.responsibilities || '',
      location: {
        city: formData.location.city,
        province: formData.location.province,
        country: formData.location.country,
        isRemote: formData.location.isRemote
      },
      salary: {
        min: formData.salary.min ? parseInt(formData.salary.min) : undefined,
        max: formData.salary.max ? parseInt(formData.salary.max) : undefined,
        currency: formData.salary.currency,
        period: formData.salary.period,
        isNegotiable: formData.salary.isNegotiable
      },
      jobType: formData.jobType,
      experience: {
        min: formData.experience.min || 0,
        max: formData.experience.max ? parseInt(formData.experience.max) : undefined,
        level: formData.experience.level
      },
      skills: formData.skills,
      benefits: formData.benefits,
      industry: formData.industry,
      category: formData.category,
      status: formData.status,
      applicationDeadline: formData.applicationDeadline || undefined
    };

    try {
      const response = await jobsAPI.createJob(jobData);

      if (response.success) {
        setSuccessMessage(`🎉 Job "${formData.title}" posted successfully!`);
        
        // Reset form after successful submission
        setTimeout(() => {
          setFormData({
            title: '',
            location: { city: '', province: '', country: 'Canada', isRemote: false },
            department: '',
            salary: { min: '', max: '', currency: 'CAD', period: 'yearly', isNegotiable: false },
            jobType: 'Full-time',
            experience: { min: 0, max: '', level: '' },
            industry: '',
            category: '',
            description: '',
            requirements: '',
            responsibilities: '',
            skills: [],
            benefits: [],
            applicationDeadline: '',
            status: 'active'
          });
          setCurrentStep(1);
          setSuccessMessage('');
          
          // Optionally redirect to employer dashboard
          // navigate('/employer-dashboard');
        }, 3000);
      } else {
        throw new Error(response.message || 'Failed to post job');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        setAuthError('Your session has expired. Please login again.');
      } else {
        setErrors({ submit: error.message || 'Failed to post job. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step navigation
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Auto-save to localStorage
  useEffect(() => {
    const savedData = localStorage.getItem('postJobDraft');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setFormData(prev => ({ ...prev, ...parsed }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('postJobDraft', JSON.stringify(formData));
  }, [formData]);

  const steps = [
    { number: 1, title: 'Basic Information', icon: Building },
    { number: 2, title: 'Job Details', icon: FileText },
    { number: 3, title: 'Description & Requirements', icon: Users },
    { number: 4, title: 'Review & Post', icon: CheckCircle }
  ];

  // Show authentication error if not logged in or not an employer
  if (authError) {
    return (
      <div className="min-h-screen py-8" style={{ backgroundColor: colors.gray50 }}>
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center">
            <div className="rounded-lg shadow-sm border p-8" style={{ backgroundColor: colors.background }}>
              <LogIn className="h-16 w-16 mx-auto mb-4" style={{ color: colors.warning }} />
              <h1 className="text-2xl font-bold mb-4" style={{ color: colors.text }}>
                Authentication Required
              </h1>
              <p className="text-lg mb-6" style={{ color: colors.gray600 }}>
                {authError}
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-3 rounded-lg font-medium"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.background
                  }}
                >
                  Login as Employer
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="px-6 py-3 rounded-lg font-medium border"
                  style={{
                    borderColor: colors.primary,
                    color: colors.primary,
                    backgroundColor: colors.background
                  }}
                >
                  Create Employer Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: colors.gray50 }}>
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text }}>Post a New Job</h1>
          <p style={{ color: colors.gray600 }}>Create a compelling job posting to attract top talent</p>
          {user && (
            <p className="mt-2 text-sm" style={{ color: colors.gray500 }}>
              Posting as: <span className="font-medium">{user.companyName || `${user.firstName} ${user.lastName}`}</span>
            </p>
          )}
        </div>

        {/* Success Message */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 border rounded-lg flex items-center gap-2"
              style={{
                backgroundColor: `${colors.success}20`,
                borderColor: colors.success,
                color: colors.success
              }}
            >
              <CheckCircle className="h-5 w-5" />
              {successMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        {errors.submit && (
          <div className="mb-6 p-4 border rounded-lg flex items-center gap-2" style={{
            backgroundColor: `${colors.error}20`,
            borderColor: colors.error,
            color: colors.error
          }}>
            <AlertCircle className="h-5 w-5" />
            {errors.submit}
          </div>
        )}

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              
              return (
                <div key={step.number} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2`}
                    style={{
                      backgroundColor: isCompleted ? colors.success : isActive ? colors.primary : colors.background,
                      borderColor: isCompleted ? colors.success : isActive ? colors.primary : colors.gray300,
                      color: isCompleted || isActive ? colors.background : colors.gray500
                    }}
                  >
                    {isCompleted ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <p className={`text-sm font-medium`} style={{ color: isActive ? colors.primary : colors.gray500 }}>
                      Step {step.number}
                    </p>
                    <p className={`text-xs`} style={{ color: isActive ? colors.primary : colors.gray500 }}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`hidden sm:block w-12 h-0.5 ml-4`}
                      style={{ backgroundColor: isCompleted ? colors.success : colors.gray300 }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: colors.background }}>
          <form onSubmit={handleSubmit}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                    <Building className="h-5 w-5" />
                    Basic Information
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Job Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g. Senior Software Engineer"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.title ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      {errors.title && (
                        <p className="mt-1 text-sm flex items-center gap-1" style={{ color: colors.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.title}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        City *
                      </label>
                      <input
                        type="text"
                        name="location.city"
                        value={formData.location.city}
                        onChange={handleChange}
                        placeholder="e.g. Toronto"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors['location.city'] ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      {errors['location.city'] && (
                        <p className="mt-1 text-sm flex items-center gap-1" style={{ color: colors.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors['location.city']}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Province *
                      </label>
                      <input
                        type="text"
                        name="location.province"
                        value={formData.location.province}
                        onChange={handleChange}
                        placeholder="e.g. Ontario"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors['location.province'] ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      {errors['location.province'] && (
                        <p className="mt-1 text-sm flex items-center gap-1" style={{ color: colors.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors['location.province']}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Country
                      </label>
                      <select
                        name="location.country"
                        value={formData.location.country}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="Canada">Canada</option>
                        <option value="United States">United States</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="location.isRemote"
                          checked={formData.location.isRemote}
                          onChange={handleChange}
                          className="w-5 h-5 rounded focus:ring-2"
                          style={{ accentColor: colors.primary }}
                        />
                        <span className="text-sm font-medium" style={{ color: colors.gray700 }}>Remote Work Allowed</span>
                      </label>
                    </div>
                  </div>

                  {/* Compensation */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                      <DollarSign className="h-5 w-5" />
                      Compensation
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Minimum Salary
                        </label>
                        <input
                          type="number"
                          name="salary.min"
                          value={formData.salary.min}
                          onChange={handleChange}
                          placeholder="50000"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Maximum Salary
                        </label>
                        <input
                          type="number"
                          name="salary.max"
                          value={formData.salary.max}
                          onChange={handleChange}
                          placeholder="80000"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Currency
                        </label>
                        <select
                          name="salary.currency"
                          value={formData.salary.currency}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        >
                          <option value="CAD">CAD</option>
                          <option value="USD">USD</option> 
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Period
                        </label>
                        <select
                          name="salary.period"
                          value={formData.salary.period}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        >
                          <option value="yearly">Per Year</option>
                          <option value="monthly">Per Month</option>
                          <option value="hourly">Per Hour</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="salary.isNegotiable"
                          checked={formData.salary.isNegotiable}
                          onChange={handleChange}
                          className="w-5 h-5 rounded focus:ring-2"
                          style={{ accentColor: colors.primary }}
                        />
                        <span className="text-sm font-medium" style={{ color: colors.gray700 }}>Salary is negotiable</span>
                      </label>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Job Details */}
            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                    <FileText className="h-5 w-5" />
                    Job Details
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Job Type *
                      </label>
                      <select
                        name="jobType"
                        value={formData.jobType}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.jobType ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        {jobTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                      {errors.jobType && (
                        <p className="mt-1 text-sm" style={{ color: colors.error }}>{errors.jobType}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Experience Level
                      </label>
                      <select
                        name="experience.level"
                        value={formData.experience.level}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Select Experience Level</option>
                        {experienceLevels.map(level => (
                          <option key={level.value} value={level.value}>{level.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Industry *
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.industry ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Select Industry</option>
                        {industries.map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                      {errors.industry && (
                        <p className="mt-1 text-sm" style={{ color: colors.error }}>{errors.industry}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Category *
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.category ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Select Category</option>
                        {categories.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      {errors.category && (
                        <p className="mt-1 text-sm" style={{ color: colors.error }}>{errors.category}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Min Experience (years)
                      </label>
                      <input
                        type="number"
                        name="experience.min"
                        value={formData.experience.min}
                        onChange={handleChange}
                        placeholder="0"
                        min="0"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Max Experience (years)
                      </label>
                      <input
                        type="number"
                        name="experience.max"
                        value={formData.experience.max}
                        onChange={handleChange}
                        placeholder="10"
                        min="0"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                    </div>
                  </div>

                  {/* Skills Section */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                      <Award className="h-5 w-5" />
                      Skills & Technologies
                    </h3>

                    <div className="mb-6">
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Required Skills
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                            style={{
                              backgroundColor: `${colors.primary}20`,
                              color: colors.primary
                            }}
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeFromArray('skills', index)}
                              className="hover:opacity-70"
                              style={{ color: colors.primary }}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleArrayChange('skills', e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Add a skill...</option>
                        {commonSkills
                          .filter(skill => !formData.skills.includes(skill))
                          .map(skill => (
                            <option key={skill} value={skill}>{skill}</option>
                          ))}
                      </select>
                    </div>

                    {/* Benefits */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Benefits & Perks
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.benefits.map((benefit, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                            style={{
                              backgroundColor: `${colors.success}20`,
                              color: colors.success
                            }}
                          >
                            {benefit}
                            <button
                              type="button"
                              onClick={() => removeFromArray('benefits', index)}
                              className="hover:opacity-70"
                              style={{ color: colors.success }}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleArrayChange('benefits', e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Add a benefit...</option>
                        {commonBenefits
                          .filter(benefit => !formData.benefits.includes(benefit))
                          .map(benefit => (
                            <option key={benefit} value={benefit}>{benefit}</option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Description & Requirements */}
            {currentStep === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                    <Users className="h-5 w-5" />
                    Description & Requirements
                  </h2>

                  {/* Job Description */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Job Description *
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Write a compelling job description that attracts the right candidates..."
                      rows="6"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                      style={{
                        borderColor: errors.description ? colors.error : colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                    <div className="flex justify-between items-center mt-1">
                      {errors.description && (
                        <p className="text-sm flex items-center gap-1" style={{ color: colors.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.description}
                        </p>
                      )}
                      <p className="text-sm ml-auto" style={{ color: colors.gray500 }}>
                        {formData.description.length} characters
                      </p>
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Requirements *
                    </label>
                    <textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleChange}
                      placeholder="List the key requirements for this position..."
                      rows="4"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                      style={{
                        borderColor: errors.requirements ? colors.error : colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                    {errors.requirements && (
                      <p className="mt-1 text-sm flex items-center gap-1" style={{ color: colors.error }}>
                        <AlertCircle className="h-4 w-4" />
                        {errors.requirements}
                      </p>
                    )}
                  </div>

                  {/* Responsibilities */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Key Responsibilities
                    </label>
                    <textarea
                      name="responsibilities"
                      value={formData.responsibilities}
                      onChange={handleChange}
                      placeholder="Describe the main responsibilities and duties..."
                      rows="4"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{
                        borderColor: colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                  </div>

                  {/* Application Deadline */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Application Deadline
                    </label>
                    <input
                      type="date"
                      name="applicationDeadline"
                      value={formData.applicationDeadline}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{
                        borderColor: colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Preview & Submit */}
            {currentStep === 4 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                    <Eye className="h-5 w-5" />
                    Review Your Job Posting
                  </h2>

                  {/* Job Preview */}
                  <div className="border rounded-lg p-6" style={{ backgroundColor: colors.gray50, borderColor: colors.gray200 }}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-bold" style={{ color: colors.text }}>{formData.title}</h3>
                        <p className="text-lg" style={{ color: colors.gray600 }}>
                          {user?.companyName || `${user?.firstName} ${user?.lastName}`}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm" style={{ color: colors.gray500 }}>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {formData.location.city}, {formData.location.province}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formData.jobType}
                          </span>
                          {formData.location.isRemote && (
                            <span className="px-2 py-1 rounded-full text-xs" style={{
                              backgroundColor: `${colors.success}20`,
                              color: colors.success
                            }}>
                              Remote Friendly
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {(formData.salary.min || formData.salary.max) && (
                        <div className="text-right">
                          <p className="text-xl font-bold" style={{ color: colors.success }}>
                            {formData.salary.currency} {formData.salary.min && formData.salary.max 
                              ? `${parseInt(formData.salary.min).toLocaleString()} - ${parseInt(formData.salary.max).toLocaleString()}`
                              : formData.salary.max 
                              ? `Up to ${parseInt(formData.salary.max).toLocaleString()}`
                              : `${parseInt(formData.salary.min).toLocaleString()}+`
                            }
                          </p>
                          <p className="text-sm" style={{ color: colors.gray500 }}>per {formData.salary.period}</p>
                        </div>
                      )}
                    </div>

                    {/* Skills */}
                    {formData.skills.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {formData.skills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 rounded-full text-sm font-medium" style={{
                              backgroundColor: `${colors.primary}20`,
                              color: colors.primary
                            }}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Description */}
                    {formData.description && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Job Description</h4>
                        <p className="whitespace-pre-line" style={{ color: colors.gray700 }}>{formData.description}</p>
                      </div>
                    )}

                    {/* Requirements */}
                    {formData.requirements && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Requirements</h4>
                        <p className="whitespace-pre-line" style={{ color: colors.gray700 }}>{formData.requirements}</p>
                      </div>
                    )}

                    {/* Responsibilities */}
                    {formData.responsibilities && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Key Responsibilities</h4>
                        <p className="whitespace-pre-line" style={{ color: colors.gray700 }}>{formData.responsibilities}</p>
                      </div>
                    )}

                    {/* Benefits */}
                    {formData.benefits.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Benefits & Perks</h4>
                        <div className="flex flex-wrap gap-2">
                          {formData.benefits.map((benefit, index) => (
                            <span key={index} className="px-3 py-1 rounded-full text-sm" style={{
                              backgroundColor: `${colors.success}20`,
                              color: colors.success
                            }}>
                              {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Job Details */}
                    <div className="border-t pt-4 mt-4" style={{ borderColor: colors.gray200 }}>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm" style={{ color: colors.gray600 }}>
                        <div>
                          <strong>Industry:</strong> {formData.industry}
                        </div>
                        <div>
                          <strong>Category:</strong> {formData.category}
                        </div>
                        {formData.experience.level && (
                          <div>
                            <strong>Experience:</strong> {formData.experience.level}
                          </div>
                        )}
                        {formData.applicationDeadline && (
                          <div>
                            <strong>Deadline:</strong> {new Date(formData.applicationDeadline).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-8 border-t" style={{ borderColor: colors.gray200 }}>
              <button
                type="button"
                onClick={prevStep}
                className={`px-6 py-3 border rounded-lg font-medium transition-colors ${
                  currentStep === 1 
                    ? 'cursor-not-allowed' 
                    : 'hover:bg-opacity-50'
                }`}
                style={{
                  borderColor: colors.gray300,
                  color: currentStep === 1 ? colors.gray400 : colors.gray700,
                  backgroundColor: colors.background
                }}
                disabled={currentStep === 1}
              >
                Previous
              </button>

              <div className="flex gap-3">
                {/* Save Draft Button */}
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('postJobDraft', JSON.stringify(formData));
                    alert('Draft saved!');
                  }}
                  className="px-4 py-3 flex items-center gap-2 hover:opacity-70 transition-opacity"
                  style={{ color: colors.gray600 }}
                >
                  <Save className="h-4 w-4" />
                  Save Draft
                </button>

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="px-6 py-3 rounded-lg font-medium focus:outline-none focus:ring-2 transition-colors"
                    style={{
                      backgroundColor: colors.primary,
                      color: colors.background,
                    }}
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3 rounded-lg font-medium focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                    style={{
                      backgroundColor: colors.success,
                      color: colors.background,
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <div 
                          className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"
                        />
                        Posting Job...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-5 w-5" />
                        Post Job
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Tips & Help */}
        <div className="mt-8 border rounded-lg p-6" style={{
          backgroundColor: `${colors.primary}10`,
          borderColor: colors.primary
        }}>
          <h3 className="text-lg font-semibold mb-2" style={{ color: colors.primary }}>💡 Tips for a Great Job Posting</h3>
          <ul className="text-sm space-y-1" style={{ color: colors.primary }}>
            <li>• Use clear, specific job titles that candidates would search for</li>
            <li>• Include salary ranges to attract more qualified candidates</li>
            <li>• List both required and nice-to-have skills separately</li>
            <li>• Highlight unique benefits and company culture</li>
            <li>• Keep descriptions concise but comprehensive</li>
            <li>• Use bullet points for easy scanning</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Main App with Theme Provider (if needed)
const App = () => {
  return (
    <ThemeProvider>
      <PostJob />
    </ThemeProvider>
  );
};

export default PostJob;