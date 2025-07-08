//src/pages/CompanyProfile.js - FIXED COLOR PALETTE REFERENCES
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorPalette from '../components/common/ColorPalette';

// 🔧 FIX: Import unified auth system
import { 
  useAuth,
  companyAPI,
  apiUtils
} from '../services/api';

import {
  Building, Users, Globe, Mail, Phone, MapPin, Calendar, Award,
  CheckCircle, AlertCircle, ArrowRight, ArrowLeft, Save, Upload,
  Star, Target, Briefcase, TrendingUp, Zap, Sparkles, Shield,
  FileText, Link as LinkIcon, Camera, Image, ExternalLink, 
  Linkedin, Twitter, Facebook, Eye, Brain, Wand2, Copy,
  Edit3, BarChart3, MessageSquare, ThumbsUp, Clock,
  Lightbulb, RefreshCw, X, Plus, Filter, Search,
  Download, Share2, BookOpen, HelpCircle, Settings
} from 'lucide-react';

const CompanyProfile = () => {
  const navigate = useNavigate();
  
  // 🔧 FIX: Use unified auth system
  const { user, isAuthenticated, isEmployer, loading: authLoading } = useAuth();

  // Enhanced form state - KEEP ALL EXISTING LOGIC
  const [formData, setFormData] = useState({
    // Basic Information
    companyName: '',
    industry: '',
    companySize: '',
    yearFounded: '',
    website: '',
    companyType: 'Private',
    
    // Location & Contact
    headquarters: '',
    businessAddress: '',
    contactEmail: '',
    contactPhone: '',
    contactPerson: '',
    timeZone: 'EST',
    
    // Company Details
    description: '',
    mission: '',
    vision: '',
    companyValues: '',
    workEnvironment: '',
    companyStory: '',
    achievements: [],
    
    // Culture & Benefits
    benefits: [],
    perks: [],
    workCulture: {
      remote: false,
      flexible: false,
      collaborative: false,
      innovative: false,
      diverse: false
    },
    
    // Social Media & Online Presence
    socialMedia: {
      linkedin: '',
      twitter: '',
      facebook: '',
      instagram: '',
      youtube: ''
    },
    
    // Visual Assets
    logoUrl: '',
    coverImageUrl: '',
    companyPhotos: [],
    
    // Verification & Security
    employerEmail: '',
    employerTitle: '',
    employerLinkedin: '',
    verificationDocuments: [],
    
    // Advanced Features
    companyMetrics: {
      employeeGrowth: '',
      fundingStage: '',
      revenue: '',
      clientBase: ''
    },
    
    // Privacy & Settings
    profileVisibility: 'public',
    allowDirectMessages: true,
    showContactInfo: true
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completionScore, setCompletionScore] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  // AI Enhancement States
  const [aiSuggestions, setAiSuggestions] = useState({
    description: [],
    mission: [],
    vision: [],
    values: [],
    benefits: [],
    story: []
  });
  const [isLoadingAI, setIsLoadingAI] = useState({});
  const [showAISuggestions, setShowAISuggestions] = useState({});
  const [profileInsights, setProfileInsights] = useState({
    attractivenessScore: 0,
    industryComparison: 0,
    recommendations: []
  });

  // Advanced Features States
  const [previewMode, setPreviewMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [realTimeValidation, setRealTimeValidation] = useState(true);

  // 🔧 FIX: Updated authentication check using unified system
  useEffect(() => {
    // Don't do anything while auth is still loading
    if (authLoading) {
      console.log('Auth still loading...');
      return;
    }

    // Now check authentication after loading is complete
    if (!isAuthenticated) {
      console.log('Not authenticated, redirecting to login');
      navigate('/login', { replace: true });
      return;
    }
    
    if (!isEmployer) {
      console.log('Not employer, redirecting to dashboard');
      navigate('/employer-dashboard', { replace: true });
      return;
    }

    console.log('✅ Auth verified, initializing form with user data');
    
    // Initialize form with user data
    if (user) {
      setFormData(prev => ({
        ...prev,
        companyName: user.companyName || '',
        contactEmail: user.email || '',
        employerEmail: user.email || '',
        contactPerson: `${user.firstName || ''} ${user.lastName || ''}`.trim()
      }));
    }
  }, [authLoading, isAuthenticated, isEmployer, user, navigate]);

  // AI Content Generation - KEEP EXISTING LOGIC
  const generateAIContent = useCallback(async (field, context = {}) => {
    setIsLoadingAI(prev => ({ ...prev, [field]: true }));
    
    try {
      // Mock AI suggestions for demo
      const suggestions = {
        description: [
          `${formData.companyName} is a leading ${formData.industry} company dedicated to transforming how businesses operate through innovative solutions. We combine cutting-edge technology with deep industry expertise to deliver exceptional results for our clients.`,
          `At ${formData.companyName}, we're revolutionizing the ${formData.industry} space with our unique approach to innovation and customer success. Founded with the vision of making technology accessible and impactful, we've grown into a trusted partner for organizations worldwide.`
        ],
        mission: [
          `To empower organizations with innovative ${formData.industry} solutions that drive growth, efficiency, and positive impact in their communities.`,
          `To transform the ${formData.industry} landscape by delivering cutting-edge solutions that help our clients succeed and thrive in an ever-evolving marketplace.`
        ],
        vision: [
          `To be the global leader in ${formData.industry} innovation, setting new standards for excellence and creating a more connected, efficient world.`,
          `To shape the future of ${formData.industry} by continuously pushing boundaries and empowering organizations to achieve extraordinary outcomes.`
        ],
        values: [
          ['Innovation', 'Integrity', 'Collaboration', 'Excellence', 'Customer Focus'],
          ['Transparency', 'Respect', 'Accountability', 'Growth Mindset', 'Impact']
        ],
        benefits: [
          'Competitive Health Insurance', 'Dental & Vision Coverage', 'RRSP Matching',
          'Flexible Work Hours', 'Remote Work Options', 'Professional Development Budget',
          'Mental Health Support', 'Stock Options', 'Learning Stipend'
        ]
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setAiSuggestions(prev => ({
        ...prev,
        [field]: suggestions[field] || []
      }));
      
      setShowAISuggestions(prev => ({ ...prev, [field]: true }));
      
    } catch (error) {
      console.error('AI generation error:', error);
      setErrors(prev => ({ ...prev, [field]: 'AI suggestion failed. Please try again.' }));
    } finally {
      setIsLoadingAI(prev => ({ ...prev, [field]: false }));
    }
  }, [formData.companyName, formData.industry]);

  // Enhanced Completion Score Calculation - KEEP EXISTING LOGIC
  const calculateCompletionScore = useCallback(() => {
    const requiredFields = [
      formData.companyName, formData.industry, formData.companySize,
      formData.website, formData.headquarters, formData.contactEmail,
      formData.contactPerson, formData.description, formData.employerEmail,
      formData.employerTitle
    ];
    
    const optionalFields = [
      formData.yearFounded, formData.businessAddress, formData.contactPhone,
      formData.mission, formData.vision, formData.companyValues,
      formData.workEnvironment, formData.logoUrl, formData.socialMedia.linkedin,
      formData.employerLinkedin, formData.companyStory
    ];
    
    const filledRequired = requiredFields.filter(field => field && field.toString().trim()).length;
    const filledOptional = optionalFields.filter(field => field && field.toString().trim()).length;
    const benefitsScore = formData.benefits.length > 0 ? 1 : 0;
    const socialScore = Object.values(formData.socialMedia).filter(url => url.trim()).length > 0 ? 1 : 0;
    
    const score = Math.round(
      ((filledRequired / requiredFields.length) * 60) + 
      ((filledOptional / optionalFields.length) * 25) + 
      (benefitsScore * 8) + 
      (socialScore * 7)
    );
    
    setCompletionScore(Math.min(score, 100));
  }, [formData]);

  useEffect(() => {
    calculateCompletionScore();
  }, [calculateCompletionScore]);

  // Auto-save functionality - KEEP EXISTING LOGIC
  useEffect(() => {
    if (autoSave && formData.companyName) {
      const timeoutId = setTimeout(() => {
        const draftData = {
          ...formData,
          id: Date.now(),
          lastSaved: new Date().toISOString(),
          step: currentStep
        };
        localStorage.setItem('companyProfileDraft', JSON.stringify(draftData));
      }, 2000);

      return () => clearTimeout(timeoutId);
    }
  }, [formData, currentStep, autoSave]);

  // 🔧 FIXED: Better validation with detailed error messages
  const validateStep = useCallback((step) => {
    const newErrors = {};
    
    console.log(`🔍 Validating step ${step}:`, {
      employerEmail: formData.employerEmail,
      employerTitle: formData.employerTitle,
      website: formData.website
    });

    const validations = {
      1: {
        companyName: () => {
          if (!formData.companyName || !formData.companyName.trim()) {
            return 'Company name is required';
          }
          if (formData.companyName.trim().length < 2) {
            return 'Company name must be at least 2 characters';
          }
          return null;
        },
        industry: () => !formData.industry ? 'Please select an industry' : null,
        companySize: () => !formData.companySize ? 'Please select company size' : null,
        website: () => {
          if (!formData.website || !formData.website.trim()) {
            return 'Website URL is required';
          }
          if (!formData.website.match(/^https?:\/\/.+\..+/)) {
            return 'Please enter a valid website URL (e.g. https://company.com)';
          }
          return null;
        }
      },
      2: {
        headquarters: () => {
          if (!formData.headquarters || !formData.headquarters.trim()) {
            return 'Headquarters location is required';
          }
          if (formData.headquarters.trim().length < 3) {
            return 'Please enter a complete location (e.g. Toronto, Ontario, Canada)';
          }
          return null;
        },
        contactEmail: () => {
          if (!formData.contactEmail || !formData.contactEmail.trim()) {
            return 'Contact email is required';
          }
          if (!formData.contactEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            return 'Please enter a valid email address';
          }
          return null;
        },
        contactPerson: () => {
          if (!formData.contactPerson || !formData.contactPerson.trim()) {
            return 'Contact person name is required';
          }
          if (formData.contactPerson.trim().length < 2) {
            return 'Please enter a full name';
          }
          return null;
        }
      },
      3: {
        description: () => {
          if (!formData.description || !formData.description.trim()) {
            return 'Company description is required';
          }
          if (formData.description.trim().length < 100) {
            return `Description must be at least 100 characters (currently ${formData.description.trim().length})`;
          }
          if (formData.description.trim().length > 2000) {
            return 'Description must be less than 2000 characters';
          }
          return null;
        }
      },
      5: {
        employerEmail: () => {
          console.log('🔍 Validating employerEmail:', formData.employerEmail);
          
          if (!formData.employerEmail || !formData.employerEmail.trim()) {
            console.log('❌ Email is empty');
            return 'Your work email is required for verification';
          }
          
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(formData.employerEmail.trim())) {
            console.log('❌ Email format invalid');
            return 'Please enter a valid email address';
          }
          
          // 🔧 FIX: Make domain matching optional and more lenient
          if (formData.website && formData.website.trim()) {
            try {
              const emailDomain = formData.employerEmail.split('@')[1].toLowerCase();
              const websiteDomain = formData.website
                .replace(/^https?:\/\//, '')
                .replace(/^www\./, '')
                .split('/')[0]
                .toLowerCase();
              
              console.log('🔍 Domain check:', { emailDomain, websiteDomain });
              
              // 🔧 FIX: Only warn, don't block submission
              if (emailDomain !== websiteDomain) {
                console.log('⚠️ Domain mismatch (warning only)');
                // Just log warning, don't return error
                // return `Email domain (${emailDomain}) should match your website domain (${websiteDomain}) for faster verification`;
              }
            } catch (domainError) {
              console.log('⚠️ Domain validation error (ignoring):', domainError);
              // Ignore domain validation errors
            }
          }
          
          console.log('✅ Email validation passed');
          return null;
        },
        employerTitle: () => {
          console.log('🔍 Validating employerTitle:', formData.employerTitle);
          
          if (!formData.employerTitle || !formData.employerTitle.trim()) {
            console.log('❌ Title is empty');
            return 'Your job title is required';
          }
          
          if (formData.employerTitle.trim().length < 2) {
            console.log('❌ Title too short');
            return 'Please enter a valid job title';
          }
          
          console.log('✅ Title validation passed');
          return null;
        }
      }
    };

    const stepValidations = validations[step];
    if (stepValidations) {
      Object.entries(stepValidations).forEach(([field, validate]) => {
        const error = validate();
        if (error) {
          newErrors[field] = error;
          console.log(`❌ Validation error for ${field}:`, error);
        } else {
          console.log(`✅ Field ${field} passed validation`);
        }
      });
    }

    console.log('🏁 Final validation result:', {
      step,
      errorsFound: Object.keys(newErrors).length,
      errors: newErrors,
      isValid: Object.keys(newErrors).length === 0
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // 🔧 FIXED: Enhanced input handlers with better error clearing
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => {
      if (name.includes('.')) {
        const [parent, child] = name.split('.');
        return {
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: type === 'checkbox' ? checked : value
          }
        };
      }
      return {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
    });

    // 🔧 FIX: Clear errors more aggressively
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        
        // Also clear submit errors when user starts typing
        if (newErrors.submit) {
          delete newErrors.submit;
        }
        
        return newErrors;
      });
    }
  }, [errors]);

  const handleBenefitToggle = useCallback((benefit) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.includes(benefit)
        ? prev.benefits.filter(b => b !== benefit)
        : [...prev.benefits, benefit]
    }));
  }, []);

  // Step navigation - KEEP EXISTING LOGIC
  const nextStep = useCallback(() => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 5));
    }
  }, [currentStep, validateStep]);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }, []);

  const goToStep = useCallback((step) => {
    if (step <= currentStep || validateStep(currentStep)) {
      setCurrentStep(step);
    }
  }, [currentStep, validateStep]);

  // 🔧 FIXED: Improved submit function with better error handling
  const handleSubmit = async () => {
    console.log('🚀 Starting form submission...');
    
    // Clear any previous errors
    setErrors({});
    
    // Force validation of current form state
    console.log('📋 Current form data before validation:', {
      employerEmail: formData.employerEmail,
      employerTitle: formData.employerTitle,
      companyName: formData.companyName
    });
    
    // 🔧 FIX: Add delay to ensure state is synced
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const isValid = validateStep(5);
    console.log('✅ Validation result:', isValid);
    
    if (!isValid) {
      console.log('❌ Validation failed, stopping submission');
      console.log('❌ Current errors:', errors);
      
      // 🔧 FIX: Scroll to errors for better UX
      const errorElement = document.querySelector('[style*="border-red"], [style*="border-left-color"]');
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 🔧 FIX: More robust data preparation
      const profileData = {
        companyName: formData.companyName?.trim(),
        industry: formData.industry,
        companySize: formData.companySize,
        foundedYear: formData.yearFounded,
        website: formData.website?.trim(),
        headquarters: formData.headquarters?.trim(),
        contactEmail: formData.contactEmail?.trim(),
        contactPhone: formData.contactPhone?.trim(),
        contactPerson: formData.contactPerson?.trim(),
        description: formData.description?.trim(),
        mission: formData.mission?.trim(),
        vision: formData.vision?.trim(),
        companyValues: formData.companyValues?.trim(),
        workEnvironment: formData.workEnvironment?.trim(),
        benefits: formData.benefits || [],
        socialMedia: formData.socialMedia || {},
        logoUrl: formData.logoUrl?.trim(),
        coverImageUrl: formData.coverImageUrl?.trim(),
        employerEmail: formData.employerEmail?.trim(),
        employerTitle: formData.employerTitle?.trim(),
        verificationStatus: 'pending',
        verificationMethod: 'email_domain'
      };

      console.log('📤 Sending profile data to API:', profileData);

      // 🔧 FIX: Better error handling for API call
      let response;
      try {
        if (typeof companyAPI?.createProfile !== 'function') {
          throw new Error('companyAPI.createProfile is not available. Check your API imports.');
        }
        
        response = await companyAPI.createProfile(profileData);
      } catch (apiError) {
        console.error('❌ API call failed:', apiError);
        
        if (apiError.name === 'TypeError' && apiError.message.includes('fetch')) {
          throw new Error('Network error. Please check your internet connection and try again.');
        }
        
        if (apiError.response?.status === 401) {
          throw new Error('Authentication expired. Please log in again.');
        }
        
        if (apiError.response?.status === 400) {
          throw new Error('Invalid data submitted. Please check all fields and try again.');
        }
        
        throw new Error(`API Error: ${apiError.message || 'Unknown error occurred'}`);
      }
      
      console.log('📥 API Response:', response);
      
      if (response?.success) {
        console.log('✅ Profile created successfully');
        setShowSuccess(true);
        
        // Clear the draft
        localStorage.removeItem('companyProfileDraft');
        
        setTimeout(() => {
          navigate('/employer-dashboard');
        }, 3000);
      } else {
        throw new Error(response?.message || 'Failed to create profile');
      }
      
    } catch (error) {
      console.error('❌ Error creating profile:', error);
      setErrors({ 
        submit: `Submission failed: ${error.message}. Please try again or contact support if the problem persists.` 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Predefined options - KEEP EXISTING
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
    'Health Insurance', 'Dental Insurance', 'Vision Insurance', 'RRSP Matching',
    'Flexible Hours', 'Remote Work', 'Paid Time Off', 'Sick Leave',
    'Professional Development', 'Gym Membership', 'Free Lunch', 'Stock Options',
    'Life Insurance', 'Disability Insurance', 'Parental Leave', 'Mental Health Support',
    'Education Reimbursement', 'Conference Attendance', 'Home Office Stipend'
  ];

  const steps = [
    { number: 1, title: 'Basic Information', icon: Building, required: true },
    { number: 2, title: 'Location & Contact', icon: MapPin, required: true },
    { number: 3, title: 'Company Details', icon: FileText, required: true },
    { number: 4, title: 'Benefits & Culture', icon: Award, required: false },
    { number: 5, title: 'Verification', icon: Shield, required: true }
  ];

  // 🔧 FIX: Updated loading state check
  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">
            {authLoading ? 'Loading authentication...' : 'Loading company profile...'}
          </p>
          <p className="text-xs mt-2 text-gray-400">
            Auth: {authLoading ? 'Loading' : 'Complete'} | 
            User: {user ? 'Loaded' : 'None'} | 
            Type: {user?.userType || 'Unknown'}
          </p>
        </div>
      </div>
    );
  }

  // 🔧 FIX: Additional check for non-employers
  if (!isEmployer) {
    return (
      <div className="min-h-screen py-8 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center">
            <div className="rounded-lg shadow-sm border p-8 bg-white">
              <AlertCircle className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
              <h1 className="text-2xl font-bold mb-4 text-gray-900">
                Employer Access Required
              </h1>
              <p className="text-lg mb-6 text-gray-600">
                You need employer access to create a company profile.
              </p>
              <p className="text-xs mb-4 text-gray-400">
                Current user type: {user?.userType || 'Unknown'}
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => navigate('/employer-dashboard')}
                  className="px-6 py-3 rounded-lg font-medium bg-blue-600 text-white"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-3 rounded-lg font-medium border border-blue-600 text-blue-600"
                >
                  Login as Employer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success screen - KEEP EXISTING
  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-lg mx-auto p-8 rounded-lg border text-center bg-white">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          
          <h1 className="text-2xl font-bold mb-4 text-gray-900">
            Company Profile Created Successfully! 🎉
          </h1>
          
          <p className="mb-6 text-gray-600">
            Your company profile has been submitted for verification. You can now start posting jobs while we review your information.
          </p>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm">Profile submitted for verification</span>
            </div>
            
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
              <Zap className="h-5 w-5 text-blue-600" />
              <span className="text-sm">Ready to post your first job</span>
            </div>
            
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
              <Mail className="h-5 w-5 text-blue-600" />
              <span className="text-sm">Verification email sent</span>
            </div>
          </div>
          
          <p className="text-sm mt-6 text-gray-500">
            Redirecting to dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/employer-dashboard')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:shadow-sm transition-all text-gray-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </button>
            
            <div className="text-center">
              <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
                <Brain className="h-6 w-6 text-blue-600" />
                AI-Enhanced Company Profile
              </h1>
              <p className="text-gray-600">
                Create a compelling profile with AI assistance to attract top talent
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  Profile Completion
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {completionScore}%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-100">
                <TrendingUp className="h-6 w-6 text-blue-600" />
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
                        backgroundColor: isCompleted ? '#10B981' : isActive ? '#3B82F6' : '#FFFFFF',
                        borderColor: isCompleted ? '#10B981' : isActive ? '#3B82F6' : '#D1D5DB',
                        color: isCompleted || isActive ? '#FFFFFF' : '#6B7280'
                      }}
                    >
                      {isCompleted ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                    </button>
                    
                    <div className="ml-3 hidden sm:block">
                      <p className={`text-sm font-medium ${
                        isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500' 
                      }`}>
                        {step.title}
                        {step.required && <span className="text-red-500">*</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        Step {step.number}
                      </p>
                    </div>
                    
                    {index < steps.length - 1 && (
                      <div className={`hidden sm:block w-12 h-0.5 ml-4 ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-300'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Main Form */}
          <div className="flex-1 rounded-lg border p-8 bg-white">
            {/* DEBUG TOOLS - DEVELOPMENT ONLY */}
            {process.env.NODE_ENV === 'development' && currentStep === 5 && (
              <div className="bg-yellow-100 border border-yellow-400 p-4 rounded mb-6">
                <h4 className="font-bold text-yellow-800 mb-2">🔧 Debug Tools (Development Only)</h4>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => {
                      console.log('=== EMERGENCY DEBUG ===');
                      console.log('Form Data:', formData);
                      console.log('Current Errors:', errors);
                      console.log('Email Value:', `"${formData.employerEmail}"`);
                      console.log('Title Value:', `"${formData.employerTitle}"`);
                      
                      // Test validation manually
                      const step5Valid = validateStep(5);
                      console.log('Step 5 Valid:', step5Valid);
                    }}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🆘 Debug Form
                  </button>
                  
                  <button
                    onClick={() => {
                      console.log('🧪 Field Tests:', {
                        email: {
                          value: formData.employerEmail,
                          trimmed: formData.employerEmail?.trim(),
                          isValid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.employerEmail || '')
                        },
                        title: {
                          value: formData.employerTitle,
                          trimmed: formData.employerTitle?.trim(),
                          length: formData.employerTitle?.trim()?.length,
                          isValid: (formData.employerTitle?.trim()?.length || 0) >= 2
                        }
                      });
                    }}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🧪 Test Fields
                  </button>
                  
                  <button
                    onClick={() => {
                      setErrors({});
                      console.log('🧹 Cleared all errors');
                    }}
                    className="bg-green-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🧹 Clear Errors
                  </button>
                </div>
              </div>
            )}

            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Building className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">
                    Tell us about your company
                  </h2>
                  <p className="text-gray-600">
                    Start with the basic information that job seekers will see first
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="e.g. TechCorp Inc."
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.companyName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.companyName && (
                      <p className="text-sm mt-1 text-red-500">{errors.companyName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Industry *
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.industry ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select industry</option>
                        {industries.map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                      {errors.industry && (
                        <p className="text-sm mt-1 text-red-500">{errors.industry}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Company Size *
                      </label>
                      <select
                        name="companySize"
                        value={formData.companySize}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.companySize ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select company size</option>
                        {companySizes.map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                      {errors.companySize && (
                        <p className="text-sm mt-1 text-red-500">{errors.companySize}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Website *
                      </label>
                      <input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://yourcompany.com"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.website ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.website && (
                        <p className="text-sm mt-1 text-red-500">{errors.website}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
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
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Location & Contact */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <MapPin className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">
                    Where can candidates find you?
                  </h2>
                  <p className="text-gray-600">
                    Provide location and contact information for interested candidates
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      Headquarters Location *
                    </label>
                    <input
                      type="text"
                      name="headquarters"
                      value={formData.headquarters}
                      onChange={handleChange}
                      placeholder="e.g. Toronto, Ontario, Canada"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.headquarters ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.headquarters && (
                      <p className="text-sm mt-1 text-red-500">{errors.headquarters}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Contact Email *
                      </label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleChange}
                        placeholder="careers@yourcompany.com"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.contactEmail ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.contactEmail && (
                        <p className="text-sm mt-1 text-red-500">{errors.contactEmail}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        name="contactPerson"
                        value={formData.contactPerson}
                        onChange={handleChange}
                        placeholder="HR Manager / Hiring Manager name"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          errors.contactPerson ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.contactPerson && (
                        <p className="text-sm mt-1 text-red-500">{errors.contactPerson}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Company Details with AI */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Brain className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">
                    Tell your company story with AI
                  </h2>
                  <p className="text-gray-600">
                    Create compelling content that showcases your company culture and mission
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Company Description *
                      </label>
                      <button
                        type="button"
                        onClick={() => generateAIContent('description')}
                        disabled={isLoadingAI.description}
                        className="flex items-center gap-2 px-3 py-2 border border-blue-600 rounded-lg transition-all hover:shadow-md text-blue-600"
                      >
                        {isLoadingAI.description ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Wand2 className="h-4 w-4" />
                        )}
                        AI Generate
                      </button>
                    </div>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe your company, what you do, your mission, and what makes you unique..."
                      rows="5"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.description ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {showAISuggestions.description && aiSuggestions.description.length > 0 && (
                      <div className="mt-3 p-4 border border-blue-600 rounded-lg bg-blue-50">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm text-blue-600">
                            ✨ AI Generated Descriptions
                          </h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, description: false }))}
                            className="text-gray-500"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {aiSuggestions.description.map((suggestion, index) => (
                            <div
                              key={index}
                              className="p-3 border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all bg-white"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, description: suggestion }));
                                setShowAISuggestions(prev => ({ ...prev, description: false }));
                              }}
                            >
                              <p className="text-sm text-gray-900">
                                {suggestion}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {errors.description && (
                      <p className="text-sm mt-1 text-red-500">{errors.description}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Mission Statement
                      </label>
                      <button
                        type="button"
                        onClick={() => generateAIContent('mission')}
                        disabled={isLoadingAI.mission}
                        className="flex items-center gap-2 px-3 py-2 border border-blue-600 rounded-lg transition-all hover:shadow-md text-blue-600"
                      >
                        {isLoadingAI.mission ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Target className="h-4 w-4" />
                        )}
                        AI Mission
                      </button>
                    </div>
                    <textarea
                      name="mission"
                      value={formData.mission}
                      onChange={handleChange}
                      placeholder="What is your company's mission and purpose?"
                      rows="3"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                    />
                    {showAISuggestions.mission && aiSuggestions.mission.length > 0 && (
                      <div className="mt-3 p-4 border border-blue-600 rounded-lg bg-blue-50">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm text-blue-600">
                            ✨ AI Generated Mission Statements
                          </h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, mission: false }))}
                            className="text-gray-500"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {aiSuggestions.mission.map((suggestion, index) => (
                            <div
                              key={index}
                              className="p-3 border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all bg-white"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, mission: suggestion }));
                                setShowAISuggestions(prev => ({ ...prev, mission: false }));
                              }}
                            >
                              <p className="text-sm text-gray-900">
                                {suggestion}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      Vision Statement
                    </label>
                    <textarea
                      name="vision"
                      value={formData.vision}
                      onChange={handleChange}
                      placeholder="What is your company's vision for the future?"
                      rows="3"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Benefits & Culture */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Award className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">
                    What makes you stand out?
                  </h2>
                  <p className="text-gray-600">
                    Showcase your benefits and company culture to attract top talent
                  </p>
                </div>

                <div className="max-w-4xl mx-auto">
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">
                      Benefits & Perks
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {benefitOptions.map((benefit) => (
                        <label
                          key={benefit}
                          className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={formData.benefits.includes(benefit)}
                            onChange={() => handleBenefitToggle(benefit)}
                            className="rounded text-blue-600"
                          />
                          <span className="text-sm text-gray-900">{benefit}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">
                      Social Media
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">
                          LinkedIn Company Page
                        </label>
                        <input
                          type="url"
                          name="socialMedia.linkedin"
                          value={formData.socialMedia.linkedin}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/company/yourcompany"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">
                          Company Logo URL
                        </label>
                        <input
                          type="url"
                          name="logoUrl"
                          value={formData.logoUrl}
                          onChange={handleChange}
                          placeholder="https://example.com/logo.png"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Verification */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Shield className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">
                    Verify your identity
                  </h2>
                  <p className="text-gray-600">
                    We need to verify you're authorized to post jobs for this company
                  </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  {/* Show all validation errors at the top */}
                  {Object.keys(errors).length > 0 && (
                    <div className="p-4 rounded-lg border-l-4 border-red-500 bg-red-50">
                      <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 mt-0.5 mr-3 text-red-500" />
                        <div>
                          <h4 className="font-medium mb-2 text-red-500">
                            Please fix the following errors:
                          </h4>
                          <ul className="text-sm space-y-1 text-red-500">
                            {Object.entries(errors).map(([field, message]) => (
                              <li key={field}>• {message}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      Your Work Email *
                    </label>
                    <input
                      type="email"
                      name="employerEmail"
                      value={formData.employerEmail}
                      onChange={handleChange}
                      placeholder="your.name@yourcompany.com"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.employerEmail ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {errors.employerEmail && (
                      <div className="flex items-center gap-2 mt-2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <p className="text-sm text-red-500">
                          {errors.employerEmail}
                        </p>
                      </div>
                    )}
                    {formData.employerEmail && formData.website && (
                      <p className="text-xs mt-1 text-gray-500">
                        💡 Tip: Use an email from your company domain ({formData.website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]}) for faster verification
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      Your Job Title *
                    </label>
                    <input
                      type="text"
                      name="employerTitle"
                      value={formData.employerTitle}
                      onChange={handleChange}
                      placeholder="e.g. HR Manager, Hiring Manager, CEO"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.employerTitle ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {errors.employerTitle && (
                      <div className="flex items-center gap-2 mt-2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <p className="text-sm text-red-500">
                          {errors.employerTitle}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Better submit error display */}
                  {errors.submit && (
                    <div className="p-4 rounded-lg border-l-4 border-red-500 bg-red-50">
                      <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 mt-0.5 mr-3 text-red-500" />
                        <div>
                          <h4 className="font-medium mb-1 text-red-500">
                            Submission Failed
                          </h4>
                          <p className="text-sm text-red-500">
                            {errors.submit}
                          </p>
                          <div className="mt-2 text-xs text-gray-600">
                            💡 Try checking your internet connection and try again. If the problem persists, contact support.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="px-8 py-6 border-t border-gray-200 flex justify-between items-center">
              <button
                type="button"
                onClick={prevStep}
                className={`flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg font-medium transition-colors text-gray-700 ${
                  currentStep === 1 ? 'cursor-not-allowed opacity-50' : 'hover:bg-gray-50'
                }`}
                disabled={currentStep === 1}
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>

              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  Step {currentStep} of 5
                </span>

                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors bg-blue-600 text-white"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 bg-green-600 text-white"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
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

          {/* Sidebar */}
          <div className="w-80 space-y-6">
            {/* Completion Score */}
            <div className="rounded-lg border p-6 bg-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Profile Completion</h3>
                <div className={`text-2xl font-bold ${
                  completionScore >= 80 ? 'text-green-600' : completionScore >= 60 ? 'text-yellow-500' : 'text-red-500'
                }`}>
                  {completionScore}%
                </div>
              </div>
              <div className="w-full rounded-full h-3 mb-4 bg-gray-200">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${
                    completionScore >= 80 ? 'bg-green-600' : completionScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${completionScore}%` }}
                />
              </div>
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${
                    completionScore >= 60 ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  <span className="text-gray-600">Basic Info Complete</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${
                    completionScore >= 80 ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  <span className="text-gray-600">Ready to Post Jobs</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className={`h-4 w-4 ${
                    completionScore >= 95 ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  <span className="text-gray-600">Optimized Profile</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-lg border p-6 bg-white">
              <h3 className="font-semibold mb-4 text-gray-900">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    const draftData = { ...formData, lastSaved: new Date().toISOString() };
                    localStorage.setItem('companyProfileDraft', JSON.stringify(draftData));
                    alert('Draft saved!');
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:shadow-sm transition-all text-gray-700"
                >
                  <Save className="h-4 w-4" />
                  Save Draft
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="rounded-lg border border-blue-600 p-6 bg-blue-50">
              <h3 className="font-semibold mb-2 flex items-center gap-2 text-blue-600">
                <Lightbulb className="h-5 w-5" />
                Pro Tips
              </h3>
              <ul className="text-sm space-y-1 text-blue-600">
                <li>• Use AI to create compelling company descriptions</li>
                <li>• Add company photos to increase engagement</li>
                <li>• Complete all sections for better visibility</li>
                <li>• Verify your domain for instant credibility</li>
                <li>• Showcase unique benefits and culture</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;