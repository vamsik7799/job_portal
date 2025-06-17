//src/pages/CreateCompanyProfile.js

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, ThemeProvider } from '../components/common/ColorPalette';
import { useNavigate } from 'react-router-dom';
import {
  Building, Users, Globe, Mail, Phone, MapPin, Calendar, Award,
  CheckCircle, AlertCircle, ArrowRight, ArrowLeft, Save, Upload,
  Star, Target, Briefcase, TrendingUp, Zap, Sparkles, Shield,
  FileText, Link, Camera, Image, ExternalLink, Linkedin
} from 'lucide-react';

const CreateCompanyProfile = () => {
  const { colors } = useTheme();
  const navigate = useNavigate();

  // Form state
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic Information
    companyName: '',
    industry: '',
    companySize: '',
    yearFounded: '',
    website: '',
    
    // Location & Contact
    headquarters: '',
    businessAddress: '',
    contactEmail: '',
    contactPhone: '',
    contactPerson: '',
    
    // Company Details
    description: '',
    mission: '',
    vision: '',
    companyValues: '',
    workEnvironment: '',
    
    // Benefits & Culture
    benefits: [],
    socialMedia: {
      linkedin: '',
      twitter: '',
      facebook: ''
    },
    
    // Visual Assets
    logoUrl: '',
    coverImageUrl: '',
    
    // Verification
    employerEmail: '',
    employerTitle: '',
    employerLinkedin: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completionScore, setCompletionScore] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  // Validation rules
  const validateStep = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 1: // Basic Information
        if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required';
        if (!formData.industry) newErrors.industry = 'Industry is required';
        if (!formData.companySize) newErrors.companySize = 'Company size is required';
        if (!formData.website.trim()) newErrors.website = 'Website is required';
        else if (!formData.website.match(/^https?:\/\/.+\..+/)) newErrors.website = 'Please enter a valid website URL';
        break;
        
      case 2: // Location & Contact
        if (!formData.headquarters.trim()) newErrors.headquarters = 'Headquarters location is required';
        if (!formData.contactEmail.trim()) newErrors.contactEmail = 'Contact email is required';
        else if (!formData.contactEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.contactEmail = 'Please enter a valid email';
        if (!formData.contactPerson.trim()) newErrors.contactPerson = 'Contact person is required';
        
        // Email domain validation
        if (formData.contactEmail && formData.website) {
          const emailDomain = formData.contactEmail.split('@')[1];
          const websiteDomain = formData.website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
          if (emailDomain !== websiteDomain) {
            newErrors.contactEmail = 'Email domain must match website domain for verification';
          }
        }
        break;
        
      case 3: // Company Details
        if (!formData.description.trim()) newErrors.description = 'Company description is required';
        else if (formData.description.length < 100) newErrors.description = 'Description must be at least 100 characters';
        break;
        
      case 4: // Benefits & Culture
        // Optional step, no required fields
        break;
        
      case 5: // Verification
        if (!formData.employerEmail.trim()) newErrors.employerEmail = 'Your work email is required';
        else if (!formData.employerEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.employerEmail = 'Please enter a valid email';
        if (!formData.employerTitle.trim()) newErrors.employerTitle = 'Your job title is required';
        
        // Employer email domain validation
        if (formData.employerEmail && formData.website) {
          const employerDomain = formData.employerEmail.split('@')[1];
          const websiteDomain = formData.website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
          if (employerDomain !== websiteDomain) {
            newErrors.employerEmail = 'Your work email domain must match company website domain';
          }
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Calculate completion score
  useEffect(() => {
    const fields = [
      formData.companyName,
      formData.industry,
      formData.companySize,
      formData.website,
      formData.headquarters,
      formData.contactEmail,
      formData.contactPerson,
      formData.description,
      formData.employerEmail,
      formData.employerTitle
    ];
    
    const optionalFields = [
      formData.yearFounded,
      formData.businessAddress,
      formData.contactPhone,
      formData.mission,
      formData.vision,
      formData.companyValues,
      formData.workEnvironment,
      formData.logoUrl,
      formData.socialMedia.linkedin,
      formData.employerLinkedin
    ];
    
    const filledRequired = fields.filter(field => field && field.toString().trim()).length;
    const filledOptional = optionalFields.filter(field => field && field.toString().trim()).length;
    const benefitsScore = formData.benefits.length > 0 ? 1 : 0;
    
    const score = Math.round(((filledRequired / fields.length) * 70) + ((filledOptional / optionalFields.length) * 20) + (benefitsScore * 10));
    setCompletionScore(score);
  }, [formData]);

  // Predefined options
  const industries = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
    'Manufacturing', 'Retail', 'Consulting', 'Media & Entertainment',
    'Real Estate', 'Transportation', 'Energy', 'Non-Profit', 'Other'
  ];

  const companySizes = [
    '1-10 employees', '11-50 employees', '51-200 employees', 
    '201-500 employees', '501-1000 employees', '1000+ employees'
  ];

  const benefitOptions = [
    'Health Insurance', 'Dental Insurance', 'Vision Insurance', '401(k) Matching',
    'Flexible Hours', 'Remote Work', 'Paid Time Off', 'Sick Leave',
    'Professional Development', 'Gym Membership', 'Free Lunch', 'Stock Options',
    'Life Insurance', 'Disability Insurance', 'Parental Leave', 'Mental Health Support',
    'Education Reimbursement', 'Conference Attendance', 'Home Office Stipend'
  ];

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBenefitToggle = (benefit) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.includes(benefit)
        ? prev.benefits.filter(b => b !== benefit)
        : [...prev.benefits, benefit]
    }));
  };

  // Navigation
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 6));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const goToStep = (step) => {
    if (step <= currentStep || validateStep(currentStep)) {
      setCurrentStep(step);
    }
  };

  // Submit form
  const handleSubmit = async () => {
    if (!validateStep(5)) return;
    
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Store profile data
      localStorage.setItem('companyProfile', JSON.stringify({
        ...formData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        verificationStatus: 'pending'
      }));
      
      setShowSuccess(true);
      
      // Redirect to dashboard after success
      setTimeout(() => {
        navigate('/employer-dashboard');
      }, 3000);
      
    } catch (error) {
      console.error('Error creating profile:', error);
      setErrors({ submit: 'Failed to create profile. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { number: 1, title: 'Basic Information', icon: Building, required: true },
    { number: 2, title: 'Location & Contact', icon: MapPin, required: true },
    { number: 3, title: 'Company Details', icon: FileText, required: true },
    { number: 4, title: 'Benefits & Culture', icon: Award, required: false },
    { number: 5, title: 'Verification', icon: Shield, required: true },
    { number: 6, title: 'Complete', icon: CheckCircle, required: false }
  ];

  // Success screen
  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.gray50 }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg mx-auto p-8 rounded-lg border text-center"
          style={{ backgroundColor: colors.background }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${colors.success}20` }}
          >
            <CheckCircle className="h-10 w-10" style={{ color: colors.success }} />
          </motion.div>
          
          <h1 className="text-2xl font-bold mb-4" style={{ color: colors.text }}>
            Company Profile Created Successfully! 🎉
          </h1>
          
          <p className="mb-6" style={{ color: colors.gray600 }}>
            Your company profile has been submitted for verification. You can now start posting jobs while we review your information.
          </p>
          
          <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 p-3 rounded-lg"
              style={{ backgroundColor: colors.gray50 }}
            >
              <CheckCircle className="h-5 w-5" style={{ color: colors.success }} />
              <span className="text-sm">Profile submitted for verification</span>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="flex items-center gap-3 p-3 rounded-lg"
              style={{ backgroundColor: colors.gray50 }}
            >
              <Zap className="h-5 w-5" style={{ color: colors.primary }} />
              <span className="text-sm">Ready to post your first job</span>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="flex items-center gap-3 p-3 rounded-lg"
              style={{ backgroundColor: colors.gray50 }}
            >
              <Mail className="h-5 w-5" style={{ color: colors.info }} />
              <span className="text-sm">Verification email sent</span>
            </motion.div>
          </div>
          
          <p className="text-sm mt-6" style={{ color: colors.gray500 }}>
            Redirecting to dashboard...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.gray50 }}>
      {/* Header */}
      <div className="bg-white border-b" style={{ borderColor: colors.gray200 }}>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
                Set Up Your Company Profile
              </h1>
              <p style={{ color: colors.gray600 }}>
                Complete your profile to start posting jobs and attracting top talent
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium" style={{ color: colors.text }}>
                  Profile Completion
                </div>
                <div className="text-2xl font-bold" style={{ color: colors.primary }}>
                  {completionScore}%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full flex items-center justify-center"
                   style={{ backgroundColor: `${colors.primary}20` }}>
                <TrendingUp className="h-6 w-6" style={{ color: colors.primary }} />
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = currentStep === step.number;
                const isCompleted = currentStep > step.number;
                const isAccessible = step.number <= currentStep;
                
                return (
                  <div key={step.number} className="flex items-center">
                    <button
                      onClick={() => isAccessible && goToStep(step.number)}
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                        isAccessible ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'
                      }`}
                      style={{
                        backgroundColor: isCompleted ? colors.success : isActive ? colors.primary : colors.background,
                        borderColor: isCompleted ? colors.success : isActive ? colors.primary : colors.gray300,
                        color: isCompleted || isActive ? colors.background : colors.gray500
                      }}
                    >
                      {isCompleted ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                    </button>
                    
                    <div className="ml-3 hidden sm:block">
                      <p className={`text-sm font-medium`} style={{ 
                        color: isActive ? colors.primary : isCompleted ? colors.success : colors.gray500 
                      }}>
                        {step.title}
                        {step.required && <span style={{ color: colors.error }}>*</span>}
                      </p>
                      <p className="text-xs" style={{ color: colors.gray500 }}>
                        Step {step.number}
                      </p>
                    </div>
                    
                    {index < steps.length - 1 && (
                      <div className={`hidden sm:block w-12 h-0.5 ml-4`}
                           style={{ backgroundColor: isCompleted ? colors.success : colors.gray300 }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="rounded-lg border" style={{ backgroundColor: colors.background }}>
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <div className="text-center mb-8">
                  <Building className="h-12 w-12 mx-auto mb-4" style={{ color: colors.primary }} />
                  <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text }}>
                    Tell us about your company
                  </h2>
                  <p style={{ color: colors.gray600 }}>
                    Start with the basic information that job seekers will see first
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="e.g. TechCorp Inc."
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.companyName ? 'border-red-500' : ''
                      }`}
                      style={{ borderColor: errors.companyName ? colors.error : colors.gray300 }}
                    />
                    {errors.companyName && (
                      <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.companyName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Industry *
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.industry ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: errors.industry ? colors.error : colors.gray300 }}
                      >
                        <option value="">Select industry</option>
                        {industries.map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                      {errors.industry && (
                        <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.industry}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Company Size *
                      </label>
                      <select
                        name="companySize"
                        value={formData.companySize}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.companySize ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: errors.companySize ? colors.error : colors.gray300 }}
                      >
                        <option value="">Select company size</option>
                        {companySizes.map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                      {errors.companySize && (
                        <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.companySize}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Website *
                      </label>
                      <input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://yourcompany.com"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.website ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: errors.website ? colors.error : colors.gray300 }}
                      />
                      {errors.website && (
                        <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.website}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Year Founded
                      </label>
                      <input
                        type="number"
                        name="yearFounded"
                        value={formData.yearFounded}
                        onChange={handleChange}
                        placeholder="2020"
                        min="1800"
                        max={new Date().getFullYear()}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{ borderColor: colors.gray300 }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Location & Contact */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <div className="text-center mb-8">
                  <MapPin className="h-12 w-12 mx-auto mb-4" style={{ color: colors.primary }} />
                  <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text }}>
                    Where can candidates find you?
                  </h2>
                  <p style={{ color: colors.gray600 }}>
                    Provide location and contact information for interested candidates
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Headquarters Location *
                    </label>
                    <input
                      type="text"
                      name="headquarters"
                      value={formData.headquarters}
                      onChange={handleChange}
                      placeholder="e.g. Toronto, Ontario, Canada"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.headquarters ? 'border-red-500' : ''
                      }`}
                      style={{ borderColor: errors.headquarters ? colors.error : colors.gray300 }}
                    />
                    {errors.headquarters && (
                      <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.headquarters}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Business Address
                    </label>
                    <textarea
                      name="businessAddress"
                      value={formData.businessAddress}
                      onChange={handleChange}
                      placeholder="Full business address including postal code"
                      rows="3"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ borderColor: colors.gray300 }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Contact Email *
                      </label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleChange}
                        placeholder="careers@yourcompany.com"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.contactEmail ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: errors.contactEmail ? colors.error : colors.gray300 }}
                      />
                      {errors.contactEmail && (
                        <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.contactEmail}</p>
                      )}
                      <p className="text-xs mt-1" style={{ color: colors.gray500 }}>
                        Must match your website domain for verification
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        name="contactPhone"
                        value={formData.contactPhone}
                        onChange={handleChange}
                        placeholder="+1 (555) 123-4567"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        style={{ borderColor: colors.gray300 }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Main Contact Person *
                    </label>
                    <input
                      type="text"
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleChange}
                      placeholder="HR Manager / Hiring Manager name"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.contactPerson ? 'border-red-500' : ''
                      }`}
                      style={{ borderColor: errors.contactPerson ? colors.error : colors.gray300 }}
                    />
                    {errors.contactPerson && (
                      <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.contactPerson}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Company Details */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <div className="text-center mb-8">
                  <FileText className="h-12 w-12 mx-auto mb-4" style={{ color: colors.primary }} />
                  <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text }}>
                    Tell your company story
                  </h2>
                  <p style={{ color: colors.gray600 }}>
                    Help candidates understand your company culture and mission
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Company Description *
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe your company, what you do, your mission, and what makes you unique. This will be shown to job seekers. (Minimum 100 characters)"
                      rows="5"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.description ? 'border-red-500' : ''
                      }`}
                      style={{ borderColor: errors.description ? colors.error : colors.gray300 }}
                    />
                    <div className="flex justify-between mt-1">
                      {errors.description && (
                        <p className="text-sm" style={{ color: colors.error }}>{errors.description}</p>
                      )}
                      <p className="text-sm ml-auto" style={{ color: colors.gray500 }}>
                        {formData.description.length}/100 minimum
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Mission Statement
                    </label>
                    <textarea
                      name="mission"
                      value={formData.mission}
                      onChange={handleChange}
                      placeholder="What is your company's mission and purpose?"
                      rows="3"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ borderColor: colors.gray300 }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Vision Statement
                    </label>
                    <textarea
                      name="vision"
                      value={formData.vision}
                      onChange={handleChange}
                      placeholder="What is your company's vision for the future?"
                      rows="3"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ borderColor: colors.gray300 }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Company Values
                    </label>
                    <textarea
                      name="companyValues"
                      value={formData.companyValues}
                      onChange={handleChange}
                      placeholder="What core values drive your company culture?"
                      rows="3"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ borderColor: colors.gray300 }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Work Environment
                    </label>
                    <textarea
                      name="workEnvironment"
                      value={formData.workEnvironment}
                      onChange={handleChange}
                      placeholder="Describe your work environment, culture, and what it's like to work at your company"
                      rows="3"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ borderColor: colors.gray300 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Benefits & Culture */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <div className="text-center mb-8">
                  <Award className="h-12 w-12 mx-auto mb-4" style={{ color: colors.primary }} />
                  <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text }}>
                    What makes you stand out?
                  </h2>
                  <p style={{ color: colors.gray600 }}>
                    Showcase your benefits and company culture to attract top talent
                  </p>
                </div>

                <div className="max-w-4xl mx-auto">
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>
                      Benefits & Perks
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {benefitOptions.map((benefit) => (
                        <label
                          key={benefit}
                          className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                          style={{ borderColor: colors.gray200 }}
                        >
                          <input
                            type="checkbox"
                            checked={formData.benefits.includes(benefit)}
                            onChange={() => handleBenefitToggle(benefit)}
                            className="rounded"
                            style={{ accentColor: colors.primary }}
                          />
                          <span className="text-sm" style={{ color: colors.text }}>{benefit}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>
                      Social Media & Online Presence
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          LinkedIn Company Page
                        </label>
                        <input
                          type="url"
                          name="socialMedia.linkedin"
                          value={formData.socialMedia.linkedin}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/company/yourcompany"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{ borderColor: colors.gray300 }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Twitter Profile
                        </label>
                        <input
                          type="url"
                          name="socialMedia.twitter"
                          value={formData.socialMedia.twitter}
                          onChange={handleChange}
                          placeholder="https://twitter.com/yourcompany"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{ borderColor: colors.gray300 }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Facebook Page
                        </label>
                        <input
                          type="url"
                          name="socialMedia.facebook"
                          value={formData.socialMedia.facebook}
                          onChange={handleChange}
                          placeholder="https://facebook.com/yourcompany"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{ borderColor: colors.gray300 }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>
                      Visual Assets
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Company Logo URL
                        </label>
                        <input
                          type="url"
                          name="logoUrl"
                          value={formData.logoUrl}
                          onChange={handleChange}
                          placeholder="https://example.com/logo.png"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{ borderColor: colors.gray300 }}
                        />
                        <p className="text-xs mt-1" style={{ color: colors.gray500 }}>
                          Upload your logo to a service like Imgur or Google Drive
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                          Cover Image URL
                        </label>
                        <input
                          type="url"
                          name="coverImageUrl"
                          value={formData.coverImageUrl}
                          onChange={handleChange}
                          placeholder="https://example.com/cover.jpg"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                          style={{ borderColor: colors.gray300 }}
                        />
                        <p className="text-xs mt-1" style={{ color: colors.gray500 }}>
                          Office photos or company culture images work well
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Verification */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <div className="text-center mb-8">
                  <Shield className="h-12 w-12 mx-auto mb-4" style={{ color: colors.primary }} />
                  <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text }}>
                    Verify your identity
                  </h2>
                  <p style={{ color: colors.gray600 }}>
                    We need to verify you're authorized to post jobs for this company
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="p-4 rounded-lg" style={{ backgroundColor: `${colors.info}10`, borderColor: colors.info }}>
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 mt-0.5" style={{ color: colors.info }} />
                      <div>
                        <h3 className="font-medium" style={{ color: colors.info }}>
                          Verification Requirements
                        </h3>
                        <ul className="text-sm mt-2 space-y-1" style={{ color: colors.info }}>
                          <li>• Your work email must match the company website domain</li>
                          <li>• We'll send a verification email to confirm your identity</li>
                          <li>• Your profile will be reviewed within 24-48 hours</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Your Work Email *
                    </label>
                    <input
                      type="email"
                      name="employerEmail"
                      value={formData.employerEmail}
                      onChange={handleChange}
                      placeholder="your.name@yourcompany.com"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.employerEmail ? 'border-red-500' : ''
                      }`}
                      style={{ borderColor: errors.employerEmail ? colors.error : colors.gray300 }}
                    />
                    {errors.employerEmail && (
                      <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.employerEmail}</p>
                    )}
                    <p className="text-xs mt-1" style={{ color: colors.gray500 }}>
                      Must be your work email with company domain
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Your Job Title *
                    </label>
                    <input
                      type="text"
                      name="employerTitle"
                      value={formData.employerTitle}
                      onChange={handleChange}
                      placeholder="e.g. HR Manager, Hiring Manager, CEO"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.employerTitle ? 'border-red-500' : ''
                      }`}
                      style={{ borderColor: errors.employerTitle ? colors.error : colors.gray300 }}
                    />
                    {errors.employerTitle && (
                      <p className="text-sm mt-1" style={{ color: colors.error }}>{errors.employerTitle}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                      Your LinkedIn Profile (Optional)
                    </label>
                    <input
                      type="url"
                      name="employerLinkedin"
                      value={formData.employerLinkedin}
                      onChange={handleChange}
                      placeholder="https://linkedin.com/in/yourname"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{ borderColor: colors.gray300 }}
                    />
                    <p className="text-xs mt-1" style={{ color: colors.gray500 }}>
                      Helps verify your role at the company
                    </p>
                  </div>

                  {errors.submit && (
                    <div className="p-4 rounded-lg" style={{ backgroundColor: `${colors.error}10` }}>
                      <p className="text-sm" style={{ color: colors.error }}>{errors.submit}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="px-8 py-6 border-t flex justify-between items-center" style={{ borderColor: colors.gray200 }}>
            <button
              onClick={prevStep}
              className={`flex items-center gap-2 px-6 py-3 border rounded-lg font-medium transition-colors ${
                currentStep === 1 ? 'cursor-not-allowed opacity-50' : 'hover:bg-gray-50'
              }`}
              style={{
                borderColor: colors.gray300,
                color: colors.gray700
              }}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <div className="flex items-center gap-4">
              <span className="text-sm" style={{ color: colors.gray600 }}>
                Step {currentStep} of {steps.length - 1}
              </span>

              {currentStep < 5 ? (
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.background
                  }}
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: colors.success,
                    color: colors.background
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      Creating Profile...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Create Profile
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Progress Summary */}
        <div className="mt-8 p-6 rounded-lg border" style={{ backgroundColor: colors.background }}>
          <h3 className="font-semibold mb-4" style={{ color: colors.text }}>
            Profile Completion: {completionScore}%
          </h3>
          <div className="w-full rounded-full h-3 mb-4" style={{ backgroundColor: colors.gray200 }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionScore}%` }}
              transition={{ duration: 0.5 }}
              className="h-3 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" style={{ 
                color: completionScore >= 60 ? colors.success : colors.gray400 
              }} />
              <span style={{ color: colors.gray600 }}>Basic Info Complete</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" style={{ 
                color: completionScore >= 80 ? colors.success : colors.gray400 
              }} />
              <span style={{ color: colors.gray600 }}>Ready to Post Jobs</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4" style={{ 
                color: completionScore >= 95 ? colors.success : colors.gray400 
              }} />
              <span style={{ color: colors.gray600 }}>Optimized Profile</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCompanyProfile;