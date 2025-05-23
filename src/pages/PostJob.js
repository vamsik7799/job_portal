// Enhanced PostJob.js - Professional Job Posting Form
import React, { useState, useEffect } from 'react';
import {
  Building, MapPin, DollarSign, FileText, Users, Award,
  Clock, Globe, Plus, X, Save, Eye, AlertCircle, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PostJob = () => {
  const [formData, setFormData] = useState({
    // Basic Information
    title: '',
    company_name: '',
    location: '',
    department: '',
    
    // Compensation
    min_salary: '',
    max_salary: '',
    currency: 'USD',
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
        ? `$${parseInt(formData.min_salary).toLocaleString()} - $${parseInt(formData.max_salary).toLocaleString()}/${formData.salary_period.toLowerCase()}`
        : formData.max_salary 
        ? `Up to $${parseInt(formData.max_salary).toLocaleString()}/${formData.salary_period.toLowerCase()}`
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
            min_salary: '', max_salary: '', currency: 'USD', salary_period: 'YEARLY',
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Post a New Job</h1>
          <p className="text-gray-600">Create a compelling job posting to attract top talent</p>
        </div>

        {/* Success Message */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center gap-2"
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
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isCompleted ? 'bg-green-500 border-green-500 text-white' :
                    isActive ? 'bg-blue-500 border-blue-500 text-white' :
                    'bg-white border-gray-300 text-gray-500'
                  }`}>
                    {isCompleted ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <p className={`text-sm font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                      Step {step.number}
                    </p>
                    <p className={`text-xs ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`hidden sm:block w-12 h-0.5 ml-4 ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Basic Information
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Job Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g. Senior Software Engineer"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.title ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.title && (
                        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {errors.title}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleChange}
                        placeholder="e.g. TechCorp Inc."
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.company_name ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.company_name && (
                        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {errors.company_name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location *
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g. Toronto, ON or Remote"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.location ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.location && (
                        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {errors.location}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        placeholder="e.g. Engineering, Marketing"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Compensation */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Compensation
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Minimum Salary
                        </label>
                        <input
                          type="number"
                          name="min_salary"
                          value={formData.min_salary}
                          onChange={handleChange}
                          placeholder="50000"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maximum Salary
                        </label>
                        <input
                          type="number"
                          name="max_salary"
                          value={formData.max_salary}
                          onChange={handleChange}
                          placeholder="80000"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Period
                        </label>
                        <select
                          name="salary_period"
                          value={formData.salary_period}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Job Details
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Work Type *
                      </label>
                      <select
                        name="work_type"
                        value={formData.work_type}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.work_type ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        {jobTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                      {errors.work_type && (
                        <p className="mt-1 text-sm text-red-600">{errors.work_type}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Experience Level *
                      </label>
                      <select
                        name="experience_level"
                        value={formData.experience_level}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.experience_level ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select Experience Level</option>
                        {experienceLevels.map(level => (
                          <option key={level.value} value={level.value}>{level.label}</option>
                        ))}
                      </select>
                      {errors.experience_level && (
                        <p className="mt-1 text-sm text-red-600">{errors.experience_level}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Industry
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Remote Work Allowed</span>
                      </label>
                    </div>
                  </div>

                  {/* Skills Section */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Skills & Technologies
                    </h3>

                    {/* Required Skills */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Required Skills
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.required_skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeFromArray('required_skills', index)}
                              className="text-blue-600 hover:text-blue-800"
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
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preferred Skills (Nice to Have)
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.preferred_skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeFromArray('preferred_skills', index)}
                              className="text-green-600 hover:text-green-800"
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
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Description & Requirements
                  </h2>

                  {/* Job Description */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Description *
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Write a compelling job description that attracts the right candidates..."
                      rows="6"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.description ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    <div className="flex justify-between items-center mt-1">
                      {errors.description && (
                        <p className="text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {errors.description}
                        </p>
                      )}
                      <p className="text-sm text-gray-500 ml-auto">
                        {formData.description.length} characters
                      </p>
                    </div>
                  </div>

                  {/* Responsibilities */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Key Responsibilities
                    </label>
                    {formData.responsibilities.map((resp, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={resp}
                          onChange={(e) => updateListItem('responsibilities', index, e.target.value)}
                          placeholder="Enter a responsibility..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem('responsibilities', index)}
                          className="px-3 py-2 text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addListItem('responsibilities')}
                      className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Add Responsibility
                    </button>
                  </div>

                  {/* Requirements */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Requirements
                    </label>
                    {formData.requirements.map((req, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={req}
                          onChange={(e) => updateListItem('requirements', index, e.target.value)}
                          placeholder="Enter a requirement..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem('requirements', index)}
                          className="px-3 py-2 text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addListItem('requirements')}
                      className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Add Requirement
                    </button>
                  </div>

                  {/* Benefits */}
                  <div className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Benefits & Perks
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {formData.benefits.map((benefit, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                        >
                          {benefit}
                          <button
                            type="button"
                            onClick={() => removeFromArray('benefits', index)}
                            className="text-purple-600 hover:text-purple-800"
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
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Application Details
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Application Deadline
                        </label>
                        <input
                          type="date"
                          name="application_deadline"
                          value={formData.application_deadline}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          name="contact_email"
                          value={formData.contact_email}
                          onChange={handleChange}
                          placeholder="hr@company.com"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Application Instructions
                      </label>
                      <textarea
                        name="application_instructions"
                        value={formData.application_instructions}
                        onChange={handleChange}
                        placeholder="Special instructions for applicants..."
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Review Your Job Posting
                  </h2>

                  {/* Job Preview */}
                  <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{formData.title}</h3>
                        <p className="text-lg text-gray-600">{formData.company_name}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {formData.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {jobTypes.find(t => t.value === formData.work_type)?.label}
                          </span>
                          {formData.remote_allowed && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                              Remote Friendly
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {(formData.min_salary || formData.max_salary) && (
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">
                            {formData.min_salary && formData.max_salary 
                              ? `${parseInt(formData.min_salary).toLocaleString()} - ${parseInt(formData.max_salary).toLocaleString()}`
                              : formData.max_salary 
                              ? `Up to ${parseInt(formData.max_salary).toLocaleString()}`
                              : `${parseInt(formData.min_salary).toLocaleString()}+`
                            }
                          </p>
                          <p className="text-sm text-gray-500">per {formData.salary_period.toLowerCase()}</p>
                        </div>
                      )}
                    </div>

                    {/* Skills */}
                    {(formData.required_skills.length > 0 || formData.preferred_skills.length > 0) && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {formData.required_skills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                              {skill}
                            </span>
                          ))}
                          {formData.preferred_skills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Description */}
                    {formData.description && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Job Description</h4>
                        <p className="text-gray-700 whitespace-pre-line">{formData.description}</p>
                      </div>
                    )}

                    {/* Responsibilities */}
                    {formData.responsibilities.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Key Responsibilities</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {formData.responsibilities.filter(r => r.trim()).map((resp, index) => (
                            <li key={index} className="text-gray-700">{resp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Requirements */}
                    {formData.requirements.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Requirements</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {formData.requirements.filter(r => r.trim()).map((req, index) => (
                            <li key={index} className="text-gray-700">{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Benefits */}
                    {formData.benefits.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">Benefits & Perks</h4>
                        <div className="flex flex-wrap gap-2">
                          {formData.benefits.map((benefit, index) => (
                            <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                              {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Application Details */}
                    {(formData.application_deadline || formData.contact_email || formData.application_instructions) && (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold mb-2">Application Information</h4>
                        {formData.application_deadline && (
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Deadline:</strong> {new Date(formData.application_deadline).toLocaleDateString()}
                          </p>
                        )}
                        {formData.contact_email && (
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Contact:</strong> {formData.contact_email}
                          </p>
                        )}
                        {formData.application_instructions && (
                          <p className="text-sm text-gray-600">
                            <strong>Instructions:</strong> {formData.application_instructions}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Error Display */}
                  {errors.submit && (
                    <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center gap-2">
                      <AlertCircle className="h-5 w-5" />
                      {errors.submit}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-8 border-t">
              <button
                type="button"
                onClick={prevStep}
                className={`px-6 py-3 border border-gray-300 rounded-lg font-medium ${
                  currentStep === 1 
                    ? 'text-gray-400 cursor-not-allowed' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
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
                  className="px-4 py-3 text-gray-600 hover:text-gray-800 flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  Save Draft
                </button>

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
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
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">💡 Tips for a Great Job Posting</h3>
          <ul className="text-sm text-blue-800 space-y-1">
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

export default PostJob;