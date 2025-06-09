// Enhanced PostJob.js - Professional Job Posting Form with Theme
import React, { useState, useEffect, createContext, useContext } from 'react';
import {
  Building, MapPin, DollarSign, FileText, Users, Award,
  Clock, Globe, Plus, X, Save, Eye, AlertCircle, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme,ThemeProvider} from '../components/common/ColorPalette';
/*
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
*/
const PostJob = () => {
  const { colors } = useTheme();
  
  const [formData, setFormData] = useState({
    // Basic Information
    title: '',
    company_name: '',
    location: '',
    department: '',
    
    // Compensation
    min_salary: '',
    max_salary: '',
    currency: 'CAD',
    salary_period: 'YEARLY',
    
    // Job Details
    work_type: 'FULL_TIME',
    remote_allowed: false,
    experience_level: '',
    industry: '',
    
    // Description & Requirements
    description: '',
    responsibilities: [],
    requirements: [],
    nice_to_have: [],
    
    // Skills & Technologies
    required_skills: [],
    preferred_skills: [],
    
    // Benefits & Perks
    benefits: [],
    
    // Application Details
    application_deadline: '',
    contact_email: '',
    application_instructions: ''
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Predefined options for dropdowns
  const jobTypes = [
    { value: 'FULL_TIME', label: 'Full Time' },
    { value: 'PART_TIME', label: 'Part Time' },
    { value: 'CONTRACT', label: 'Contract' },
    { value: 'INTERNSHIP', label: 'Internship' },
    { value: 'FREELANCE', label: 'Freelance' }
  ];

  const experienceLevels = [
    { value: 'ENTRY', label: 'Entry Level (0-2 years)' },
    { value: 'MID', label: 'Mid Level (2-5 years)' },
    { value: 'SENIOR', label: 'Senior Level (5-8 years)' },
    { value: 'LEAD', label: 'Lead/Principal (8+ years)' },
    { value: 'EXECUTIVE', label: 'Executive/C-Level' }
  ];

  const industries = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
    'Sales', 'Manufacturing', 'Retail', 'Consulting', 'Non-Profit',
    'Government', 'Real Estate', 'Transportation', 'Entertainment',
    'Hospitality', 'Construction', 'Agriculture', 'Energy'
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
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle array inputs (skills, benefits, etc.)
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

  // Handle list items (responsibilities, requirements)
  const addListItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const updateListItem = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const removeListItem = (field, index) => {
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
        if (!formData.company_name) newErrors.company_name = 'Company name is required';
        if (!formData.location) newErrors.location = 'Location is required';
        break;
      
      case 2: // Job Details
        if (!formData.work_type) newErrors.work_type = 'Work type is required';
        if (!formData.experience_level) newErrors.experience_level = 'Experience level is required';
        break;
      
      case 3: // Description
        if (!formData.description) newErrors.description = 'Job description is required';
        if (formData.description.length < 100) newErrors.description = 'Description should be at least 100 characters';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage('');

    const jobData = {
      ...formData,
      job_id: Date.now().toString(),
      posted_time: Date.now(),
      formatted_work_type: formData.work_type,
      normalized_salary: formData.max_salary || formData.min_salary,
      salary_display: formData.min_salary && formData.max_salary 
        ? `${formData.currency} $${parseInt(formData.min_salary).toLocaleString()} - $${parseInt(formData.max_salary).toLocaleString()}/${formData.salary_period.toLowerCase()}`
        : formData.max_salary 
        ? `${formData.currency} Up to $${parseInt(formData.max_salary).toLocaleString()}/${formData.salary_period.toLowerCase()}`
        : 'Competitive salary',
      skills: [...formData.required_skills, ...formData.preferred_skills],
      job_posting_url: '',
      application_url: '',
      application_type: 'ComplexOnsiteApply',
      compensation_type: 'BASE_SALARY',
      posted_date: new Date().toISOString()
    };

    try {
      const response = await fetch('http://localhost:5000/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(jobData)
      });

      if (response.ok) {
        setSuccessMessage('Job posted successfully! 🎉');
        // Reset form after successful submission
        setTimeout(() => {
          setFormData({
            title: '', company_name: '', location: '', department: '',
            min_salary: '', max_salary: '', currency: 'CAD', salary_period: 'YEARLY',
            work_type: 'FULL_TIME', remote_allowed: false, experience_level: '', industry: '',
            description: '', responsibilities: [], requirements: [], nice_to_have: [],
            required_skills: [], preferred_skills: [], benefits: [],
            application_deadline: '', contact_email: '', application_instructions: ''
          });
          setCurrentStep(1);
          setSuccessMessage('');
        }, 3000);
      } else {
        throw new Error('Failed to post job');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      setErrors({ submit: 'Failed to post job. Please try again.' });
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

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: colors.gray50 }}>
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text }}>Post a New Job</h1>
          <p style={{ color: colors.gray600 }}>Create a compelling job posting to attract top talent</p>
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
                    <div>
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
                          focusRingColor: colors.primary,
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
                        Company Name *
                      </label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleChange}
                        placeholder="e.g. TechCorp Inc."
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.company_name ? colors.error : colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      {errors.company_name && (
                        <p className="mt-1 text-sm flex items-center gap-1" style={{ color: colors.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.company_name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Location *
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g. Toronto, ON or Remote"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.location ? colors.error : colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      {errors.location && (
                        <p className="mt-1 text-sm flex items-center gap-1" style={{ color: colors.error }}>
                          <AlertCircle className="h-4 w-4" />
                          {errors.location}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        placeholder="e.g. Engineering, Marketing"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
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
                          name="min_salary"
                          value={formData.min_salary}
                          onChange={handleChange}
                          placeholder="50000"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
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
                          name="max_salary"
                          value={formData.max_salary}
                          onChange={handleChange}
                          placeholder="80000"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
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
                          name="currency"
                          value={formData.currency}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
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
                          name="salary_period"
                          value={formData.salary_period}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        >
                          <option value="YEARLY">Per Year</option>
                          <option value="MONTHLY">Per Month</option>
                          <option value="HOURLY">Per Hour</option>
                        </select>
                      </div>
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
                        Work Type *
                      </label>
                      <select
                        name="work_type"
                        value={formData.work_type}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.work_type ? colors.error : colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        {jobTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                      {errors.work_type && (
                        <p className="mt-1 text-sm" style={{ color: colors.error }}>{errors.work_type}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Experience Level *
                      </label>
                      <select
                        name="experience_level"
                        value={formData.experience_level}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.experience_level ? colors.error : colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Select Experience Level</option>
                        {experienceLevels.map(level => (
                          <option key={level.value} value={level.value}>{level.label}</option>
                        ))}
                      </select>
                      {errors.experience_level && (
                        <p className="mt-1 text-sm" style={{ color: colors.error }}>{errors.experience_level}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Industry
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Select Industry</option>
                        {industries.map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="remote_allowed"
                          checked={formData.remote_allowed}
                          onChange={handleChange}
                          className="w-5 h-5 rounded focus:ring-2"
                          style={{ 
                            accentColor: colors.primary,
                            focusRingColor: colors.primary
                          }}
                        />
                        <span className="text-sm font-medium" style={{ color: colors.gray700 }}>Remote Work Allowed</span>
                      </label>
                    </div>
                  </div>

                  {/* Skills Section */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                      <Award className="h-5 w-5" />
                      Skills & Technologies
                    </h3>

                    {/* Required Skills */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Required Skills
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.required_skills.map((skill, index) => (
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
                              onClick={() => removeFromArray('required_skills', index)}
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
                            handleArrayChange('required_skills', e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Add a skill...</option>
                        {commonSkills
                          .filter(skill => !formData.required_skills.includes(skill))
                          .map(skill => (
                            <option key={skill} value={skill}>{skill}</option>
                          ))}
                      </select>
                    </div>

                    {/* Preferred Skills */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Preferred Skills (Nice to Have)
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.preferred_skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                            style={{
                              backgroundColor: `${colors.success}20`,
                              color: colors.success
                            }}
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeFromArray('preferred_skills', index)}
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
                            handleArrayChange('preferred_skills', e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      >
                        <option value="">Add a preferred skill...</option>
                        {commonSkills
                          .filter(skill => 
                            !formData.preferred_skills.includes(skill) && 
                            !formData.required_skills.includes(skill)
                          )
                          .map(skill => (
                            <option key={skill} value={skill}>{skill}</option>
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
                        focusRingColor: colors.primary,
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

                  {/* Responsibilities */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Key Responsibilities
                    </label>
                    {formData.responsibilities.map((resp, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={resp}
                          onChange={(e) => updateListItem('responsibilities', index, e.target.value)}
                          placeholder="Enter a responsibility..."
                          className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem('responsibilities', index)}
                          className="px-3 py-2 hover:opacity-70"
                          style={{ color: colors.error }}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addListItem('responsibilities')}
                      className="flex items-center gap-2 px-4 py-2 rounded-md transition-colors"
                      style={{ 
                        color: colors.primary,
                        backgroundColor: `${colors.primary}10`
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add Responsibility
                    </button>
                  </div>

                  {/* Requirements */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Requirements
                    </label>
                    {formData.requirements.map((req, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={req}
                          onChange={(e) => updateListItem('requirements', index, e.target.value)}
                          placeholder="Enter a requirement..."
                          className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem('requirements', index)}
                          className="px-3 py-2 hover:opacity-70"
                          style={{ color: colors.error }}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addListItem('requirements')}
                      className="flex items-center gap-2 px-4 py-2 rounded-md transition-colors"
                      style={{ 
                        color: colors.primary,
                        backgroundColor: `${colors.primary}10`
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add Requirement
                    </button>
                  </div>

                  {/* Benefits */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Benefits & Perks
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {formData.benefits.map((benefit, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                          style={{
                            backgroundColor: `${colors.accent}20`,
                            color: colors.accent
                          }}
                        >
                          {benefit}
                          <button
                            type="button"
                            onClick={() => removeFromArray('benefits', index)}
                            className="hover:opacity-70"
                            style={{ color: colors.accent }}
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
                        focusRingColor: colors.primary,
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

                  {/* Application Details */}
                  <div>
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                      <Clock className="h-5 w-5" />
                      Application Details
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Application Deadline
                        </label>
                        <input
                          type="date"
                          name="application_deadline"
                          value={formData.application_deadline}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Contact Email
                        </label>
                        <input
                          type="email"
                          name="contact_email"
                          value={formData.contact_email}
                          onChange={handleChange}
                          placeholder="hr@company.com"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{
                            borderColor: colors.gray300,
                            focusRingColor: colors.primary,
                            backgroundColor: colors.background,
                            color: colors.text
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Application Instructions
                      </label>
                      <textarea
                        name="application_instructions"
                        value={formData.application_instructions}
                        onChange={handleChange}
                        placeholder="Special instructions for applicants..."
                        rows="3"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{
                          borderColor: colors.gray300,
                          focusRingColor: colors.primary,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                    </div>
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
                        <p className="text-lg" style={{ color: colors.gray600 }}>{formData.company_name}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm" style={{ color: colors.gray500 }}>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {formData.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {jobTypes.find(t => t.value === formData.work_type)?.label}
                          </span>
                          {formData.remote_allowed && (
                            <span className="px-2 py-1 rounded-full text-xs" style={{
                              backgroundColor: `${colors.success}20`,
                              color: colors.success
                            }}>
                              Remote Friendly
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {(formData.min_salary || formData.max_salary) && (
                        <div className="text-right">
                          <p className="text-xl font-bold" style={{ color: colors.success }}>
                            {formData.currency} {formData.min_salary && formData.max_salary 
                              ? `${parseInt(formData.min_salary).toLocaleString()} - ${parseInt(formData.max_salary).toLocaleString()}`
                              : formData.max_salary 
                              ? `Up to ${parseInt(formData.max_salary).toLocaleString()}`
                              : `${parseInt(formData.min_salary).toLocaleString()}+`
                            }
                          </p>
                          <p className="text-sm" style={{ color: colors.gray500 }}>per {formData.salary_period.toLowerCase()}</p>
                        </div>
                      )}
                    </div>

                    {/* Skills */}
                    {(formData.required_skills.length > 0 || formData.preferred_skills.length > 0) && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {formData.required_skills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 rounded-full text-sm font-medium" style={{
                              backgroundColor: `${colors.primary}20`,
                              color: colors.primary
                            }}>
                              {skill}
                            </span>
                          ))}
                          {formData.preferred_skills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 rounded-full text-sm" style={{
                              backgroundColor: colors.gray100,
                              color: colors.gray700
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

                    {/* Responsibilities */}
                    {formData.responsibilities.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Key Responsibilities</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {formData.responsibilities.filter(r => r.trim()).map((resp, index) => (
                            <li key={index} style={{ color: colors.gray700 }}>{resp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Requirements */}
                    {formData.requirements.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Requirements</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {formData.requirements.filter(r => r.trim()).map((req, index) => (
                            <li key={index} style={{ color: colors.gray700 }}>{req}</li>
                          ))}
                        </ul>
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

                    {/* Application Details */}
                    {(formData.application_deadline || formData.contact_email || formData.application_instructions) && (
                      <div className="border-t pt-4" style={{ borderColor: colors.gray200 }}>
                        <h4 className="font-semibold mb-2" style={{ color: colors.text }}>Application Information</h4>
                        {formData.application_deadline && (
                          <p className="text-sm mb-1" style={{ color: colors.gray600 }}>
                            <strong>Deadline:</strong> {new Date(formData.application_deadline).toLocaleDateString()}
                          </p>
                        )}
                        {formData.contact_email && (
                          <p className="text-sm mb-1" style={{ color: colors.gray600 }}>
                            <strong>Contact:</strong> {formData.contact_email}
                          </p>
                        )}
                        {formData.application_instructions && (
                          <p className="text-sm" style={{ color: colors.gray600 }}>
                            <strong>Instructions:</strong> {formData.application_instructions}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Error Display */}
                  {errors.submit && (
                    <div className="p-4 border rounded-lg flex items-center gap-2" style={{
                      backgroundColor: `${colors.error}20`,
                      borderColor: colors.error,
                      color: colors.error
                    }}>
                      <AlertCircle className="h-5 w-5" />
                      {errors.submit}
                    </div>
                  )}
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
                      focusRingColor: colors.primary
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
                      focusRingColor: colors.success
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <div 
                          className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"
                          style={{ borderColor: `${colors.background} transparent transparent transparent` }}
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

// Main App with Theme Provider
const App = () => {
  return (
    <ThemeProvider>
      <PostJob />
    </ThemeProvider>
  );
};

export default App;         