//src/pages/CompanyProfile.js - COMPLETE IMPLEMENTATION WITH PREVIEW WORKFLOW
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ColorPalette from '../components/common/ColorPalette';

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
  Download, Share2, BookOpen, HelpCircle, Settings,
  Trash2, AlertTriangle, Monitor, ChevronRight, ArrowUp
} from 'lucide-react';

const CompanyProfile = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Mode detection
  const mode = searchParams.get('mode') || 'create';
  const isCreateMode = mode === 'create';
  const isEditMode = mode === 'edit';
  const isViewMode = mode === 'view';
  const isDeleteMode = mode === 'delete';

  const { user, isAuthenticated, isEmployer, loading: authLoading } = useAuth();

  // Enhanced state management
  const [existingProfile, setExistingProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState(null);
  const [operationResult, setOperationResult] = useState(null);

  // Delete confirmation state
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // 🎨 NEW: Preview workflow state
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    companySize: '',
    foundedYear: '',
    website: '',
    description: '',
    location: '',
    headquarters: '',
    contactEmail: '',
    contactPhone: '',
    contactPerson: '',
    mission: '',
    vision: '',
    companyValues: '',
    workEnvironment: '',
    benefits: [],
    socialMedia: {
      linkedin: '',
      twitter: '',
      facebook: '',
      instagram: ''
    },
    logoUrl: '',
    verificationStatus: 'pending',
    verificationMethod: 'email_domain',
    isActive: true,
    subscriptionPlan: 'free'
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completionScore, setCompletionScore] = useState(0);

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

  // Advanced Features States
  const [previewMode, setPreviewMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [realTimeValidation, setRealTimeValidation] = useState(true);

  // 🔧 Fetch existing profile data
  const fetchExistingProfile = useCallback(async () => {
    if (isCreateMode) return;
    
    setIsLoadingProfile(true);
    setProfileLoadError(null);
    
    try {
      console.log(`🔍 Fetching existing company profile for ${mode} mode...`);
      
      const response = await companyAPI.getProfile();
      console.log('📥 Profile fetch response:', response);
      
      if (response.success && (response.profile || response.data)) {
        const profileData = response.profile || response.data;
        setExistingProfile(profileData);
        
        if (isEditMode) {
          setFormData({
            companyName: profileData.companyName || '',
            industry: profileData.industry || '',
            companySize: profileData.companySize || '',
            foundedYear: profileData.foundedYear || '',
            website: profileData.website || '',
            description: profileData.description || '',
            location: profileData.location || '',
            headquarters: profileData.headquarters || profileData.location || '',
            contactEmail: profileData.contactEmail || user?.email || '',
            contactPhone: profileData.contactPhone || '',
            contactPerson: profileData.contactPerson || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
            mission: profileData.mission || '',
            vision: profileData.vision || '',
            companyValues: profileData.companyValues || '',
            workEnvironment: profileData.workEnvironment || '',
            benefits: profileData.benefits || [],
            socialMedia: {
              linkedin: profileData.socialMedia?.linkedin || '',
              twitter: profileData.socialMedia?.twitter || '',
              facebook: profileData.socialMedia?.facebook || '',
              instagram: profileData.socialMedia?.instagram || ''
            },
            logoUrl: profileData.logoUrl || '',
            verificationStatus: profileData.verificationStatus || 'pending',
            verificationMethod: profileData.verificationMethod || 'email_domain',
            isActive: profileData.isActive !== undefined ? profileData.isActive : true,
            subscriptionPlan: profileData.subscriptionPlan || 'free'
          });
        }
        
        console.log(`✅ Profile loaded for ${mode} mode`);
      } else {
        if (isEditMode || isViewMode || isDeleteMode) {
          console.log('❌ No existing profile found, redirecting to create mode');
          navigate('/company-profile?mode=create', { replace: true });
        }
      }
    } catch (error) {
      console.error('❌ Error fetching existing profile:', error);
      setProfileLoadError(error.message);
      
      if (error.message.includes('404') || error.message.includes('not found')) {
        if (isEditMode || isViewMode || isDeleteMode) {
          navigate('/company-profile?mode=create', { replace: true });
        }
      }
    } finally {
      setIsLoadingProfile(false);
    }
  }, [mode, isCreateMode, isEditMode, isViewMode, isDeleteMode, user, navigate]);

  // Authentication and data loading
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    
    if (!isEmployer) {
      navigate('/employer-dashboard', { replace: true });
      return;
    }

    console.log('✅ Auth verified, mode:', mode.toUpperCase());
    
    if (isCreateMode && user) {
      setFormData(prev => ({
        ...prev,
        contactEmail: user.email || '',
        contactPerson: `${user.firstName || ''} ${user.lastName || ''}`.trim()
      }));
    }
    
    if (!isCreateMode) {
      fetchExistingProfile();
    }
  }, [authLoading, isAuthenticated, isEmployer, user, navigate, mode, isCreateMode, fetchExistingProfile]);

  // Calculate completion score
  const calculateCompletionScore = useCallback(() => {
    const requiredFields = [
      formData.companyName,
      formData.industry, 
      formData.companySize,
      formData.website,
      formData.description,
      formData.location,
      formData.contactEmail,
      formData.contactPerson
    ];
    
    const optionalFields = [
      formData.logoUrl,
      formData.headquarters,
      formData.foundedYear,
      formData.companyValues,
      formData.mission,
      formData.benefits && formData.benefits.length > 0,
      formData.socialMedia && (formData.socialMedia.linkedin || formData.socialMedia.twitter)
    ];
    
    const filledRequired = requiredFields.filter(field => field && field.toString().trim()).length;
    const filledOptional = optionalFields.filter(field => 
      field && (typeof field === 'boolean' ? field : field.toString().trim())
    ).length;
    
    const requiredScore = (filledRequired / requiredFields.length) * 70;
    const optionalScore = (filledOptional / optionalFields.length) * 30;
    
    setCompletionScore(Math.round(requiredScore + optionalScore));
  }, [formData]);

  useEffect(() => {
    calculateCompletionScore();
  }, [calculateCompletionScore]);

  // Auto-save functionality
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

  // Validation function
  const validateStep = useCallback((step) => {
    const newErrors = {};
    
    console.log(`🔍 Validating step ${step} against CompanyProfile schema`);

    const validations = {
      1: {
        companyName: () => {
          if (!formData.companyName || !formData.companyName.trim()) {
            return 'Company name is required (backend requires this)';
          }
          return null;
        },
        industry: () => {
          if (!formData.industry) {
            return 'Industry is required (backend requires this)';
          }
          return null;
        },
        companySize: () => {
          if (!formData.companySize) {
            return 'Company size is required (backend requires this)';
          }
          return null;
        },
        website: () => {
          if (!formData.website || !formData.website.trim()) {
            return 'Website URL is required (backend requires this)';
          }
          if (!formData.website.match(/^https?:\/\/.+\..+/)) {
            return 'Please enter a valid website URL';
          }
          return null;
        }
      },
      2: {
        location: () => {
          if (!formData.location || !formData.location.trim()) {
            return 'Location is required (backend schema requirement)';
          }
          return null;
        },
        contactEmail: () => {
          if (!formData.contactEmail || !formData.contactEmail.trim()) {
            return 'Contact email is required (backend requires this)';
          }
          if (!formData.contactEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            return 'Please enter a valid email address';
          }
          return null;
        },
        contactPerson: () => {
          if (!formData.contactPerson || !formData.contactPerson.trim()) {
            return 'Contact person is required (backend requires this)';
          }
          return null;
        }
      },
      3: {
        description: () => {
          if (!formData.description || !formData.description.trim()) {
            return 'Company description is required (backend requires this)';
          }
          if (formData.description.trim().length < 100) {
            return `Description must be at least 100 characters (backend requirement, currently ${formData.description.trim().length})`;
          }
          return null;
        }
      },
      5: {
        userAuthentication: () => {
          if (!user || !user.id) {
            return 'User authentication required (backend needs userId)';
          }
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

    console.log('🏁 Validation result:', {
      step,
      errorsFound: Object.keys(newErrors).length,
      errors: newErrors,
      isValid: Object.keys(newErrors).length === 0
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, user]);

  // Prepare profile data
  const prepareProfileData = () => {
    const profileData = {
      companyName: formData.companyName?.trim(),
      industry: formData.industry,
      companySize: formData.companySize,
      website: formData.website?.trim(),
      description: formData.description?.trim(),
      location: formData.location?.trim() || formData.headquarters?.trim(),
      contactEmail: formData.contactEmail?.trim(),
      contactPerson: formData.contactPerson?.trim(),
      foundedYear: formData.foundedYear ? parseInt(formData.foundedYear) : undefined,
      headquarters: formData.headquarters?.trim(),
      contactPhone: formData.contactPhone?.trim(),
      logoUrl: formData.logoUrl?.trim(),
      mission: formData.mission?.trim(),
      vision: formData.vision?.trim(),
      companyValues: formData.companyValues?.trim(),
      workEnvironment: formData.workEnvironment?.trim(),
      benefits: formData.benefits || [],
      socialMedia: formData.socialMedia || {},
      isActive: true
    };

    // Remove undefined/empty values
    Object.keys(profileData).forEach(key => {
      if (profileData[key] === undefined || profileData[key] === null || profileData[key] === '') {
        delete profileData[key];
      }
    });

    return profileData;
  };

  // 🎨 NEW: Enhanced submission with preview workflow
  const handleSubmitToPreview = () => {
    console.log('🔍 Preparing profile preview...');
    
    setErrors({});
    const isValid = validateStep(5);
    
    if (!isValid) {
      console.log('❌ Validation failed, cannot show preview');
      return;
    }
    
    // Prepare data for preview
    const profileData = prepareProfileData();
    setPreviewData(profileData);
    setShowPreview(true);
    
    console.log('✅ Showing profile preview:', profileData);
  };

  // 🎨 NEW: Final submission after preview confirmation
  const handleFinalSubmit = async () => {
    console.log(`🚀 Starting final ${isEditMode ? 'UPDATE' : 'CREATE'} operation...`);
    
    setIsSubmitting(true);
    
    try {
      let profileData = { ...previewData };
      
      // Preserve existing verification status for updates
      if (isEditMode) {
        profileData.verificationStatus = existingProfile?.verificationStatus || 'pending';
        profileData.verificationMethod = existingProfile?.verificationMethod || 'email_domain';
        profileData.subscriptionPlan = existingProfile?.subscriptionPlan || 'free';
      }
      
      console.log(`📤 Final submission data:`, profileData);

      let response;
      if (isEditMode) {
        response = await companyAPI.updateProfile(profileData);
      } else {
        response = await companyAPI.createProfile(profileData);
      }
      
      if (response?.success) {
        console.log(`✅ Profile ${isEditMode ? 'updated' : 'created'} successfully`);
        setOperationResult({ type: 'success', operation: isEditMode ? 'update' : 'create' });
        localStorage.removeItem('companyProfileDraft');
        
        setTimeout(() => {
          navigate('/employer-dashboard', { 
            state: { 
              message: `Company profile ${isEditMode ? 'updated' : 'created'} successfully!`,
              type: 'success'
            }
          });
        }, 3000);
      } else {
        throw new Error(response?.message || `Failed to ${isEditMode ? 'update' : 'create'} profile`);
      }
      
    } catch (error) {
      console.error(`❌ Error ${isEditMode ? 'updating' : 'creating'} profile:`, error);
      setErrors({ submit: `${isEditMode ? 'Update' : 'Creation'} failed: ${error.message}` });
      setShowPreview(false); // Go back to form on error
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete operation
  const handleDelete = async () => {
    if (deleteConfirmText !== existingProfile?.companyName) {
      setErrors({ 
        delete: `Please type "${existingProfile?.companyName}" to confirm deletion` 
      });
      return;
    }
    
    setIsDeleting(true);
    setErrors({});
    
    try {
      console.log('📤 Deleting profile...');

      const response = await companyAPI.deleteProfile();
      console.log('📥 DELETE Response:', response);
      
      if (response?.success) {
        console.log('✅ Profile deleted successfully');
        setOperationResult({ type: 'success', operation: 'delete' });
        
        setTimeout(() => {
          navigate('/employer-dashboard', { 
            state: { 
              message: 'Company profile deleted successfully',
              type: 'success'
            }
          });
        }, 2000);
      } else {
        throw new Error(response?.message || 'Failed to delete profile');
      }
      
    } catch (error) {
      console.error('❌ Error deleting profile:', error);
      setErrors({ delete: `Deletion failed: ${error.message}` });
    } finally {
      setIsDeleting(false);
    }
  };

  // Input handlers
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
      
      if (name === 'headquarters') {
        return {
          ...prev,
          headquarters: value,
          location: value
        };
      }
      
      return {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
    });

    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        if (newErrors.submit) delete newErrors.submit;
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

  // Navigation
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

  // AI Content Generation
  const generateAIContent = useCallback(async (field, context = {}) => {
    setIsLoadingAI(prev => ({ ...prev, [field]: true }));
    
    try {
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
        ]
      };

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
    'Health Insurance', 'Dental Insurance', 'Vision Insurance', 'RRSP Matching',
    'Flexible Hours', 'Remote Work', 'Paid Time Off', 'Sick Leave',
    'Professional Development', 'Gym Membership', 'Free Lunch', 'Stock Options',
    'Life Insurance', 'Disability Insurance', 'Parental Leave', 'Mental Health Support'
  ];

  const steps = [
    { number: 1, title: 'Basic Information', icon: Building, required: true },
    { number: 2, title: 'Location & Contact', icon: MapPin, required: true },
    { number: 3, title: 'Company Details', icon: FileText, required: true },
    { number: 4, title: 'Benefits & Culture', icon: Award, required: false },
    { number: 5, title: 'Review & Submit', icon: Shield, required: true }
  ];

  // Loading states
  if (authLoading || isLoadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">
            {authLoading ? 'Loading authentication...' : `Loading company profile...`}
          </p>
        </div>
      </div>
    );
  }

  // Handle profile load error
  if (profileLoadError && !isCreateMode) {
    return (
      <div className="min-h-screen py-8 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center">
            <div className="rounded-lg shadow-sm border p-8 bg-white">
              <AlertCircle className="h-16 w-16 mx-auto mb-4 text-red-500" />
              <h1 className="text-2xl font-bold mb-4 text-gray-900">Error Loading Profile</h1>
              <p className="text-lg mb-6 text-gray-600">{profileLoadError}</p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => navigate('/employer-dashboard')}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:shadow-sm transition-all text-gray-700"
                >
                  Back to Dashboard
                </button>
                <button
                  onClick={() => navigate('/company-profile?mode=create')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create New Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success screen
  if (operationResult?.type === 'success') {
    const { operation } = operationResult;
    const messages = {
      create: 'Company Profile Created Successfully! 🎉',
      update: 'Company Profile Updated Successfully! ✅',
      delete: 'Company Profile Deleted Successfully! 🗑️'
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-lg mx-auto p-8 rounded-lg border text-center bg-white">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold mb-4 text-gray-900">
            {messages[operation]}
          </h1>
          <p className="mb-6 text-gray-600">
            {operation === 'create' && 'Your company profile has been submitted for verification.'}
            {operation === 'update' && 'Your company profile has been updated.'}
            {operation === 'delete' && 'Your company profile has been permanently deleted.'}
          </p>
        </div>
      </div>
    );
  }

  // Main render based on mode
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
                {isCreateMode && <><Brain className="h-6 w-6 text-blue-600" />Create Company Profile</>}
                {isEditMode && <><Edit3 className="h-6 w-6 text-blue-600" />Update Company Profile</>}
                {isViewMode && <><Eye className="h-6 w-6 text-blue-600" />View Company Profile</>}
                {isDeleteMode && <><Trash2 className="h-6 w-6 text-red-600" />Delete Company Profile</>}
              </h1>
              <p className="text-gray-600">
                {isCreateMode && 'Create a compelling profile to attract top talent'}
                {isEditMode && 'Update your company information'}
                {isViewMode && 'Review your company profile details'}
                {isDeleteMode && 'Permanently delete your company profile'}
              </p>
              {(isEditMode || isViewMode || isDeleteMode) && existingProfile && (
                <div className="mt-2 flex items-center justify-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-green-700">Profile loaded</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-4">
              {(isCreateMode || isEditMode) && !showPreview && (
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">Completion</div>
                  <div className="text-2xl font-bold text-blue-600">{completionScore}%</div>
                </div>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          {(isCreateMode || isEditMode) && !showPreview && (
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
                        <p className="text-xs text-gray-500">Step {step.number}</p>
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
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* 🎨 NEW: PREVIEW MODE */}
        {showPreview && previewData && (
          <div className="bg-white rounded-lg border p-8">
            <div className="text-center mb-8">
              <Eye className="h-12 w-12 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold mb-2 text-gray-900">
                Review Your Profile
              </h2>
              <p className="text-gray-600">
                Please review all information before {isEditMode ? 'updating' : 'creating'} your profile
              </p>
            </div>

            {/* Profile Preview */}
            <div className="max-w-3xl mx-auto space-y-8">
              
              {/* Company Header */}
              <div className="text-center border-b border-gray-200 pb-6">
                {previewData.logoUrl && (
                  <img 
                    src={previewData.logoUrl} 
                    alt="Company Logo" 
                    className="w-20 h-20 mx-auto mb-4 rounded-lg object-cover"
                  />
                )}
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {previewData.companyName}
                </h3>
                <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {previewData.companySize}
                  </div>
                  <div className="flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    {previewData.industry}
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {previewData.location}
                  </div>
                </div>
              </div>

              {/* Company Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Left Column */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold mb-3 text-gray-900">Company Information</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Website</label>
                        <p className="text-blue-600 hover:underline">
                          <a href={previewData.website} target="_blank" rel="noopener noreferrer">
                            {previewData.website}
                          </a>
                        </p>
                      </div>
                      {previewData.foundedYear && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">Founded</label>
                          <p className="text-gray-900">{previewData.foundedYear}</p>
                        </div>
                      )}
                      <div>
                        <label className="text-sm font-medium text-gray-700">Description</label>
                        <p className="text-gray-900 text-sm leading-relaxed">{previewData.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mission & Vision */}
                  {(previewData.mission || previewData.vision) && (
                    <div>
                      <h4 className="text-lg font-semibold mb-3 text-gray-900">Mission & Vision</h4>
                      <div className="space-y-3">
                        {previewData.mission && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Mission</label>
                            <p className="text-gray-900 text-sm">{previewData.mission}</p>
                          </div>
                        )}
                        {previewData.vision && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Vision</label>
                            <p className="text-gray-900 text-sm">{previewData.vision}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold mb-3 text-gray-900">Contact Information</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Contact Email</label>
                        <p className="text-gray-900">{previewData.contactEmail}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Contact Person</label>
                        <p className="text-gray-900">{previewData.contactPerson}</p>
                      </div>
                      {previewData.contactPhone && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">Phone</label>
                          <p className="text-gray-900">{previewData.contactPhone}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Benefits */}
                  {previewData.benefits && previewData.benefits.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold mb-3 text-gray-900">Benefits & Perks</h4>
                      <div className="flex flex-wrap gap-2">
                        {previewData.benefits.map((benefit, index) => (
                          <span 
                            key={index}
                            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                          >
                            {benefit}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Social Media */}
                  {previewData.socialMedia && Object.values(previewData.socialMedia).some(url => url) && (
                    <div>
                      <h4 className="text-lg font-semibold mb-3 text-gray-900">Social Media</h4>
                      <div className="space-y-2">
                        {previewData.socialMedia.linkedin && (
                          <div className="flex items-center gap-2">
                            <Linkedin className="h-4 w-4 text-blue-600" />
                            <a href={previewData.socialMedia.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                              LinkedIn
                            </a>
                          </div>
                        )}
                        {previewData.socialMedia.twitter && (
                          <div className="flex items-center gap-2">
                            <Twitter className="h-4 w-4 text-blue-400" />
                            <a href={previewData.socialMedia.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                              Twitter
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit error display */}
            {errors.submit && (
              <div className="mt-6 p-4 rounded-lg border-l-4 border-red-500 bg-red-50">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 mt-0.5 mr-3 text-red-500" />
                  <div>
                    <h4 className="font-medium mb-1 text-red-500">Submission Failed</h4>
                    <p className="text-sm text-red-500">{errors.submit}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Preview Action Buttons */}
            <div className="border-t border-gray-200 pt-6 mt-8 flex justify-between items-center">
              <button
                onClick={() => setShowPreview(false)}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg font-medium transition-colors text-gray-700 hover:bg-gray-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Edit
              </button>

              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  Ready to {isEditMode ? 'update' : 'create'} your profile?
                </span>
                
                <button
                  onClick={handleFinalSubmit}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 bg-green-600 text-white hover:bg-green-700"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      {isEditMode ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Confirm & {isEditMode ? 'Update' : 'Create'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW MODE */}
        {isViewMode && existingProfile && !showPreview && (
          <div className="bg-white rounded-lg border p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Company Profile Details</h2>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/company-profile?mode=edit')}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Profile
                </button>
                <button
                  onClick={() => navigate('/company-profile?mode=delete')}
                  className="flex items-center gap-2 px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Basic Information */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Building className="h-5 w-5 text-blue-600" />
                    Basic Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Company Name</label>
                      <p className="text-gray-900">{existingProfile.companyName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Industry</label>
                      <p className="text-gray-900">{existingProfile.industry}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Company Size</label>
                      <p className="text-gray-900">{existingProfile.companySize}</p>
                    </div>
                    {existingProfile.foundedYear && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Founded</label>
                        <p className="text-gray-900">{existingProfile.foundedYear}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-medium text-gray-700">Website</label>
                      <a 
                        href={existingProfile.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        {existingProfile.website}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    Contact Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Location</label>
                      <p className="text-gray-900">{existingProfile.location}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Contact Email</label>
                      <p className="text-gray-900">{existingProfile.contactEmail}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Contact Person</label>
                      <p className="text-gray-900">{existingProfile.contactPerson}</p>
                    </div>
                    {existingProfile.contactPhone && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Phone</label>
                        <p className="text-gray-900">{existingProfile.contactPhone}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Company Details */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    Company Details
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Description</label>
                      <p className="text-gray-900 text-sm leading-relaxed">{existingProfile.description}</p>
                    </div>
                    {existingProfile.mission && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Mission</label>
                        <p className="text-gray-900 text-sm">{existingProfile.mission}</p>
                      </div>
                    )}
                    {existingProfile.vision && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Vision</label>
                        <p className="text-gray-900 text-sm">{existingProfile.vision}</p>
                      </div>
                    )}
                    {existingProfile.companyValues && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Values</label>
                        <p className="text-gray-900 text-sm">{existingProfile.companyValues}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Benefits */}
                {existingProfile.benefits && existingProfile.benefits.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Award className="h-5 w-5 text-blue-600" />
                      Benefits & Perks
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {existingProfile.benefits.map((benefit, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                        >
                          {benefit}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    Status
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Verification Status</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        existingProfile.verificationStatus === 'verified' 
                          ? 'bg-green-100 text-green-800'
                          : existingProfile.verificationStatus === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {existingProfile.verificationStatus}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Profile Completion</span>
                      <span className="text-sm font-bold text-blue-600">{existingProfile.profileCompletionScore || 0}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Profile Views</span>
                      <span className="text-sm text-gray-900">{existingProfile.profileViews || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DELETE MODE */}
        {isDeleteMode && existingProfile && !showPreview && (
          <div className="bg-white rounded-lg border p-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-red-100">
                <AlertTriangle className="h-10 w-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4 text-gray-900">Delete Company Profile</h2>
              <p className="text-gray-600 mb-6">
                This action cannot be undone. This will permanently delete your company profile 
                and remove all associated data from our servers.
              </p>
            </div>

            <div className="max-w-lg mx-auto space-y-6">
              {/* Company Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Profile to be deleted:</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Company:</span> {existingProfile.companyName}</p>
                  <p><span className="font-medium">Industry:</span> {existingProfile.industry}</p>
                  <p><span className="font-medium">Location:</span> {existingProfile.location}</p>
                </div>
              </div>

              {/* Confirmation Input */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Type <span className="font-bold text-red-600">{existingProfile.companyName}</span> to confirm deletion:
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder={existingProfile.companyName}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                    errors.delete ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.delete && (
                  <p className="text-sm mt-1 text-red-500">{errors.delete}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => navigate('/company-profile?mode=view')}
                  disabled={isDeleting}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting || deleteConfirmText !== existingProfile.companyName}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Delete Profile
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CREATE/EDIT MODE - Form */}
        {(isCreateMode || isEditMode) && !showPreview && (
          <div className="rounded-lg border p-8 bg-white">
            {/* DEBUG TOOLS - DEVELOPMENT ONLY */}
            {process.env.NODE_ENV === 'development' && currentStep === 5 && (
              <div className="bg-yellow-100 border border-yellow-400 p-4 rounded mb-6">
                <h4 className="font-bold text-yellow-800 mb-2">🔧 Debug Tools (Development Only)</h4>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => {
                      console.log('=== COMPREHENSIVE DEBUG ===');
                      console.log('1. Form Data:', formData);
                      console.log('2. Current Errors:', errors);
                      console.log('3. Auth User:', user);
                      console.log('4. API Available:', typeof companyAPI?.createProfile);
                      
                      const requiredFields = ['companyName', 'industry', 'companySize', 'website', 'description', 'location', 'contactEmail', 'contactPerson'];
                      const missingRequired = requiredFields.filter(field => !formData[field] || !formData[field].toString().trim());
                      console.log('5. Missing Required Fields:', missingRequired);
                      
                      const testData = {
                        companyName: formData.companyName?.trim(),
                        industry: formData.industry,
                        companySize: formData.companySize,
                        website: formData.website?.trim(),
                        description: formData.description?.trim(),
                        location: formData.location?.trim() || formData.headquarters?.trim(),
                        contactEmail: formData.contactEmail?.trim(),
                        contactPerson: formData.contactPerson?.trim()
                      };
                      console.log('6. Data for API:', testData);
                      console.log('==================');
                    }}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🆘 Full Debug
                  </button>
                </div>
              </div>
            )}

            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Building className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">Tell us about your company</h2>
                  <p className="text-gray-600">Basic information that matches our database requirements</p>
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
                      <label className="block text-sm font-medium mb-2 text-gray-700">Industry *</label>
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
                      <label className="block text-sm font-medium mb-2 text-gray-700">Company Size *</label>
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
                      <label className="block text-sm font-medium mb-2 text-gray-700">Website *</label>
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
                      <label className="block text-sm font-medium mb-2 text-gray-700">Year Founded</label>
                      <input
                        type="number"
                        name="foundedYear"
                        value={formData.foundedYear}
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
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">Where can candidates find you?</h2>
                  <p className="text-gray-600">Location and contact information for your company</p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      Company Location * 
                      <span className="text-xs text-gray-500">(Required by backend as 'location' field)</span>
                    </label>
                    <input
                      type="text"
                      name="headquarters"
                      value={formData.headquarters}
                      onChange={handleChange}
                      placeholder="e.g. Toronto, Ontario, Canada"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.location ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.location && (
                      <p className="text-sm mt-1 text-red-500">{errors.location}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">Contact Email *</label>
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
                      <label className="block text-sm font-medium mb-2 text-gray-700">Contact Person *</label>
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

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Contact Phone</label>
                    <input
                      type="tel"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                      placeholder="+1 (555) 123-4567"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Company Details */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Brain className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">Tell your company story</h2>
                  <p className="text-gray-600">Create compelling content with AI assistance</p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Company Description *</label>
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
                      placeholder="Describe your company (minimum 100 characters required by backend)..."
                      rows="5"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.description ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {showAISuggestions.description && aiSuggestions.description.length > 0 && (
                      <div className="mt-3 p-4 border border-blue-600 rounded-lg bg-blue-50">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm text-blue-600">✨ AI Generated Descriptions</h4>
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
                              <p className="text-sm text-gray-900">{suggestion}</p>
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
                      <label className="block text-sm font-medium text-gray-700">Mission Statement</label>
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
                          <h4 className="font-medium text-sm text-blue-600">✨ AI Generated Missions</h4>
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
                              <p className="text-sm text-gray-900">{suggestion}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Vision Statement</label>
                      <button
                        type="button"
                        onClick={() => generateAIContent('vision')}
                        disabled={isLoadingAI.vision}
                        className="flex items-center gap-2 px-3 py-2 border border-blue-600 rounded-lg transition-all hover:shadow-md text-blue-600"
                      >
                        {isLoadingAI.vision ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Target className="h-4 w-4" />
                        )}
                        AI Vision
                      </button>
                    </div>
                    <textarea
                      name="vision"
                      value={formData.vision}
                      onChange={handleChange}
                      placeholder="What is your company's vision for the future?"
                      rows="3"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                    />
                    {showAISuggestions.vision && aiSuggestions.vision.length > 0 && (
                      <div className="mt-3 p-4 border border-blue-600 rounded-lg bg-blue-50">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm text-blue-600">✨ AI Generated Visions</h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, vision: false }))}
                            className="text-gray-500"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {aiSuggestions.vision.map((suggestion, index) => (
                            <div
                              key={index}
                              className="p-3 border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all bg-white"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, vision: suggestion }));
                                setShowAISuggestions(prev => ({ ...prev, vision: false }));
                              }}
                            >
                              <p className="text-sm text-gray-900">{suggestion}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Company Values</label>
                    <textarea
                      name="companyValues"
                      value={formData.companyValues}
                      onChange={handleChange}
                      placeholder="What values guide your company?"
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
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">What makes you stand out?</h2>
                  <p className="text-gray-600">Showcase benefits and company culture</p>
                </div>

                <div className="max-w-4xl mx-auto">
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Benefits & Perks</h3>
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
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Social Media & Branding</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">LinkedIn Company Page</label>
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
                        <label className="block text-sm font-medium mb-2 text-gray-700">Twitter/X Profile</label>
                        <input
                          type="url"
                          name="socialMedia.twitter"
                          value={formData.socialMedia.twitter}
                          onChange={handleChange}
                          placeholder="https://twitter.com/yourcompany"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">Company Logo URL</label>
                        <input
                          type="url"
                          name="logoUrl"
                          value={formData.logoUrl}
                          onChange={handleChange}
                          placeholder="https://example.com/logo.png"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2 text-gray-700">Facebook Page</label>
                        <input
                          type="url"
                          name="socialMedia.facebook"
                          value={formData.socialMedia.facebook}
                          onChange={handleChange}
                          placeholder="https://facebook.com/yourcompany"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Review & Submit */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <Shield className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">Ready to Preview</h2>
                  <p className="text-gray-600">Review your information and see how it will look</p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                  {/* Show validation errors */}
                  {Object.keys(errors).length > 0 && (
                    <div className="p-4 rounded-lg border-l-4 border-red-500 bg-red-50">
                      <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 mt-0.5 mr-3 text-red-500" />
                        <div>
                          <h4 className="font-medium mb-2 text-red-500">Please fix the following errors:</h4>
                          <ul className="text-sm space-y-1 text-red-500">
                            {Object.entries(errors).map(([field, message]) => (
                              <li key={field}>• {message}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Company Summary */}
                  <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Company Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Company:</span>
                        <span className="ml-2 text-gray-900">{formData.companyName || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Industry:</span>
                        <span className="ml-2 text-gray-900">{formData.industry || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Size:</span>
                        <span className="ml-2 text-gray-900">{formData.companySize || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Location:</span>
                        <span className="ml-2 text-gray-900">{formData.headquarters || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Website:</span>
                        <span className="ml-2 text-gray-900">{formData.website || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Contact:</span>
                        <span className="ml-2 text-gray-900">{formData.contactEmail || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Next Step Info */}
                  <div className="bg-blue-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-3">Next: Profile Preview</h3>
                    <div className="flex items-center gap-3">
                      <Eye className="h-5 w-5 text-blue-600" />
                      <span className="text-blue-900">You'll see a complete preview of your profile before final submission</span>
                    </div>
                    <p className="text-sm text-blue-700 mt-3">
                      This allows you to review everything and make final changes if needed.
                    </p>
                  </div>

                  {/* Authentication Status */}
                  <div className="bg-blue-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-3">Authentication Status</h3>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-blue-600" />
                      <span className="text-blue-900">Authenticated as: {user?.email || 'Unknown'}</span>
                    </div>
                    <p className="text-sm text-blue-700 mt-3">
                      Your profile will be {isEditMode ? 'updated' : 'created and linked to your account'}.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="border-t border-gray-200 pt-6 flex justify-between items-center">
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
                <span className="text-sm text-gray-600">Step {currentStep} of 5</span>

                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitToPreview}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 bg-blue-600 text-white hover:bg-blue-700"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        Preview Profile
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyProfile;