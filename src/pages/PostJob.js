import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorPalette from '../components/common/ColorPalette';
import * as api from '../services/api';
import { 
  Building, MapPin, DollarSign, Clock, Users, FileText, 
  Sparkles, Save, ArrowLeft, ArrowRight, CheckCircle, AlertCircle,
  Eye, Brain, TrendingUp, Zap, Target, Lightbulb, RefreshCw,
  BookOpen, Copy, Share2, Download, BarChart3, Globe,
  Award, Calendar, Phone, Mail, Link as LinkIcon,
  Briefcase, Star, Wand2, MessageSquare, ThumbsUp,
  PlusCircle, X, Edit3, Filter, Search, SortAsc
} from 'lucide-react';

const PostJob = () => {
  const navigate = useNavigate();
  
  // Get user from localStorage or API
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Check authentication and get user data
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          setIsAuthenticated(true);
          
          // Update company name in form if available
          setFormData(prev => ({
            ...prev,
            company: parsedUser.companyName || `${parsedUser.firstName} ${parsedUser.lastName}` || ''
          }));
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  // Enhanced form state with AI capabilities
  const [formData, setFormData] = useState({
    title: '',
    company: '',  // Will be set from user data
    location: {
      city: '',
      province: '',
      country: 'Canada',
      isRemote: false,
      workModel: 'hybrid' // on-site, remote, hybrid
    },
    department: '',
    salary: {
      min: '',
      max: '',
      currency: 'CAD',
      period: 'yearly',
      isNegotiable: false,
      showSalary: true
    },
    jobType: 'Full-time',
    experience: {
      min: 0,
      max: '',
      level: 'Mid-level'
    },
    industry: '',
    category: '',
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: [],
    skills: [],
    applicationDeadline: '',
    applicationMethod: 'email', // email, form, external
    applicationUrl: '',
    urgencyLevel: 'normal', // urgent, normal, flexible
    status: 'active'
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [authError, setAuthError] = useState('');

  // AI Enhancement States
  const [aiSuggestions, setAiSuggestions] = useState({
    title: [],
    description: [],
    requirements: [],
    responsibilities: [],
    skills: [],
    benefits: [],
    salaryRange: null
  });
  const [isLoadingAI, setIsLoadingAI] = useState({});
  const [showAISuggestions, setShowAISuggestions] = useState({});
  const [aiInsights, setAiInsights] = useState({
    competitiveness: 0,
    marketDemand: 0,
    salaryBenchmark: null,
    skillsGap: [],
    suggestions: []
  });

  // Advanced Features States
  const [jobScore, setJobScore] = useState(0);
  const [previewMode, setPreviewMode] = useState(false);
  const [collaborators, setCollaborators] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [realTimeValidation, setRealTimeValidation] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      setAuthError('You must be logged in as an employer to post jobs.');
    } else if (user && user.userType !== 'employer') {
      setAuthError('Only employers can post jobs. Please login with an employer account.');
    } else {
      setAuthError('');
    }
  }, [isAuthenticated, user]);

  // AI Content Generation with Enhanced Capabilities
  const generateAIContent = useCallback(async (field, context = {}) => {
    setIsLoadingAI(prev => ({ ...prev, [field]: true }));
    
    try {
      const prompt = buildEnhancedPrompt(field, { ...context, formData });
      
      // Mock AI API call with realistic delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const suggestions = await generateMockAISuggestions(field, context);
      
      setAiSuggestions(prev => ({
        ...prev,
        [field]: suggestions
      }));
      
      setShowAISuggestions(prev => ({ ...prev, [field]: true }));
      
      // Generate insights
      if (field === 'description' || field === 'title') {
        generateJobInsights();
      }
      
    } catch (error) {
      console.error('AI generation error:', error);
      setErrors(prev => ({ ...prev, [field]: 'AI suggestion failed. Please try again.' }));
    } finally {
      setIsLoadingAI(prev => ({ ...prev, [field]: false }));
    }
  }, [formData]);

  const buildEnhancedPrompt = (field, context) => {
    const baseContext = `
      Job Title: ${context.formData.title}
      Industry: ${context.formData.industry}
      Category: ${context.formData.category}
      Company: ${context.formData.company}
      Location: ${context.formData.location.city}, ${context.formData.location.province}
      Job Type: ${context.formData.jobType}
      Experience Level: ${context.formData.experience.level}
    `;

    const prompts = {
      title: `Generate 5 compelling job titles for a ${context.formData.category} position at ${context.formData.company}. Consider industry trends, SEO optimization, and candidate appeal.`,
      description: `Create a compelling job description that includes company culture, role impact, growth opportunities, and what makes this position unique. Focus on benefits to the candidate and company mission alignment.`,
      requirements: `List specific, realistic requirements including education, experience, technical skills, and soft skills. Avoid over-qualification and focus on must-have vs nice-to-have skills.`,
      responsibilities: `Outline key daily responsibilities, project ownership, team collaboration, and growth opportunities. Make it engaging and specific to the role level.`,
      skills: `Suggest relevant technical and soft skills based on current industry standards and trends for ${context.formData.category} roles.`,
      benefits: `Recommend competitive benefits and perks that would appeal to ${context.formData.category} professionals in ${context.formData.location.city}.`
    };

    return `${baseContext}\n\nTask: ${prompts[field] || ''}`;
  };

  const generateMockAISuggestions = async (field, context) => {
    // Enhanced mock suggestions with more realistic and diverse options
    const suggestions = {
      title: [
        `Senior ${formData.category} Specialist`,
        `Lead ${formData.category} Engineer`,
        `${formData.category} Team Lead`,
        `Principal ${formData.category} Developer`,
        `Staff ${formData.category} Architect`
      ],
      description: [
        `Join our innovative team at ${formData.company} where you'll drive cutting-edge ${formData.category} initiatives. We're looking for passionate professionals who thrive in collaborative environments and want to make a meaningful impact on our industry-leading products. You'll work with modern technologies, contribute to architectural decisions, and have opportunities for continuous learning and career growth.`,
        
        `Are you ready to shape the future of ${formData.category} at ${formData.company}? We're seeking a talented professional to join our dynamic team and lead exciting projects that impact millions of users. You'll enjoy autonomy, mentorship opportunities, and access to cutting-edge tools and technologies in our supportive, innovation-driven culture.`,
        
        `${formData.company} is transforming the ${formData.industry} industry, and we want you to be part of our journey. As our new ${formData.category} team member, you'll work on challenging problems, collaborate with world-class talent, and have the freedom to innovate. We offer competitive compensation, comprehensive benefits, and unlimited growth potential.`
      ],
      requirements: [
        `• Bachelor's degree in ${formData.category} or related field\n• ${formData.experience.min}+ years of professional experience\n• Strong problem-solving and analytical skills\n• Excellent communication and teamwork abilities\n• Experience with modern development practices and tools\n• Passion for continuous learning and innovation`,
        
        `• Proven track record in ${formData.category} development\n• Experience with agile methodologies and CI/CD\n• Strong technical foundation and architectural thinking\n• Leadership experience or mentoring capabilities\n• Portfolio demonstrating relevant skills and projects\n• Commitment to code quality and best practices`,
        
        `• Advanced degree preferred or equivalent experience\n• ${formData.experience.min}-${formData.experience.max || (parseInt(formData.experience.min) + 3)} years in similar roles\n• Industry certifications relevant to ${formData.category}\n• Experience in ${formData.industry} domain\n• Strong project management and delivery skills\n• Multilingual capabilities an asset`
      ],
      responsibilities: [
        `• Design and implement scalable solutions that meet business requirements\n• Collaborate with cross-functional teams to deliver high-quality products\n• Participate in code reviews and maintain coding standards\n• Mentor junior team members and share knowledge\n• Stay updated with industry trends and emerging technologies\n• Drive technical innovation and process improvements`,
        
        `• Lead complex project initiatives from conception to deployment\n• Architect solutions and make technical recommendations\n• Ensure deliverables meet quality, performance, and timeline expectations\n• Document technical processes and maintain system documentation\n• Contribute to team planning, estimation, and sprint activities\n• Present findings and recommendations to stakeholders`,
        
        `• Drive innovation through research and development initiatives\n• Build and maintain strong relationships with internal and external stakeholders\n• Optimize workflows and improve team productivity\n• Conduct technical interviews and participate in hiring decisions\n• Support incident response and system reliability efforts\n• Represent the company at conferences and industry events`
      ],
      skills: getSkillSuggestions(formData.category),
      benefits: getBenefitSuggestions(formData.location.city, formData.category)
    };

    return suggestions[field] || [];
  };

  const getSkillSuggestions = (category) => {
    const skillMaps = {
      'Software Development': [
        'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker', 'Kubernetes',
        'Git', 'CI/CD', 'Microservices', 'REST APIs', 'GraphQL', 'Database Design', 'Testing',
        'Agile', 'Problem Solving', 'Team Collaboration', 'Code Review', 'Technical Writing'
      ],
      'Data Science': [
        'Python', 'R', 'SQL', 'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
        'Statistics', 'Data Visualization', 'Tableau', 'Jupyter', 'Big Data', 'ETL', 'A/B Testing',
        'Statistical Analysis', 'Communication', 'Business Acumen', 'Critical Thinking'
      ],
      'Design': [
        'Figma', 'Adobe Creative Suite', 'Sketch', 'InVision', 'Principle', 'User Research',
        'Wireframing', 'Prototyping', 'Design Systems', 'UI/UX', 'Visual Design', 'Interaction Design',
        'User Testing', 'Information Architecture', 'Accessibility', 'Creative Thinking', 'Empathy'
      ],
      'Marketing': [
        'Google Analytics', 'SEO', 'SEM', 'Social Media Marketing', 'Content Marketing', 'Email Marketing',
        'Marketing Automation', 'CRM', 'A/B Testing', 'Campaign Management', 'Brand Strategy',
        'Digital Marketing', 'Creative Strategy', 'Communication', 'Data Analysis', 'Project Management'
      ]
    };

    return skillMaps[category] || [
      'Communication', 'Problem Solving', 'Team Collaboration', 'Project Management',
      'Leadership', 'Analytical Thinking', 'Adaptability', 'Time Management'
    ];
  };

  const getBenefitSuggestions = (city, category) => {
    const baseBenefits = [
      'Health & Dental Insurance', 'RRSP Matching', 'Flexible Work Hours', 'Remote Work Options',
      'Professional Development Budget', 'Paid Time Off', 'Mental Health Support', 'Life Insurance'
    ];

    const techBenefits = [
      'Stock Options', 'Learning Stipend', 'Conference Attendance', 'Home Office Setup',
      'Latest Equipment', 'Innovation Time', 'Hackathons', 'Tech Talks'
    ];

    const citySpecific = {
      'Toronto': ['TTC Transit Pass', 'Downtown Office Location', 'Gym Membership'],
      'Vancouver': ['BC Transit Pass', 'Outdoor Activity Stipend', 'Bike Storage'],
      'Montreal': ['STM Transit Pass', 'Language Learning Support', 'Cultural Events']
    };

    return [
      ...baseBenefits,
      ...(category.includes('Software') || category.includes('Data') ? techBenefits : []),
      ...(citySpecific[city] || [])
    ].slice(0, 12);
  };

  // Enhanced Job Scoring Algorithm
  const calculateJobScore = useCallback(() => {
    let score = 0;
    const weights = {
      title: { weight: 15, condition: () => formData.title.length >= 10 && formData.title.length <= 60 },
      description: { weight: 20, condition: () => formData.description.length >= 200 && formData.description.length <= 500 },
      salary: { weight: 15, condition: () => formData.salary.min || formData.salary.max },
      location: { weight: 10, condition: () => formData.location.city && formData.location.province },
      skills: { weight: 15, condition: () => formData.skills.length >= 5 },
      benefits: { weight: 10, condition: () => formData.benefits.length >= 3 },
      requirements: { weight: 10, condition: () => formData.requirements.length >= 100 },
      deadline: { weight: 5, condition: () => formData.applicationDeadline }
    };

    Object.values(weights).forEach(({ weight, condition }) => {
      if (condition()) score += weight;
    });

    // Bonus points for AI enhancements
    if (aiSuggestions.description.length > 0) score += 5;
    if (formData.skills.length >= 10) score += 5;
    if (formData.benefits.length >= 6) score += 5;

    setJobScore(Math.min(score, 100));
  }, [formData, aiSuggestions]);

  useEffect(() => {
    calculateJobScore();
  }, [calculateJobScore]);

  // Generate Job Market Insights
  const generateJobInsights = useCallback(async () => {
    try {
      // Mock market data analysis
      const insights = {
        competitiveness: Math.floor(Math.random() * 30) + 70, // 70-100
        marketDemand: Math.floor(Math.random() * 40) + 60, // 60-100
        salaryBenchmark: {
          min: formData.salary.min ? parseInt(formData.salary.min) * 0.9 : 50000,
          max: formData.salary.max ? parseInt(formData.salary.max) * 1.1 : 80000,
          median: 65000
        },
        skillsGap: formData.skills.length < 5 ? ['Cloud Computing', 'AI/ML', 'DevOps'] : [],
        suggestions: [
          'Consider adding remote work options to increase applicant pool by 40%',
          'Include professional development budget to attract top talent',
          'Add specific technologies to improve search visibility'
        ]
      };
      
      setAiInsights(insights);
    } catch (error) {
      console.error('Insights generation error:', error);
    }
  }, [formData.salary, formData.skills]);

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && formData.title) {
      const timeoutId = setTimeout(() => {
        const draftData = {
          ...formData,
          id: Date.now(),
          lastSaved: new Date().toISOString(),
          step: currentStep
        };
        localStorage.setItem('jobPostDraft', JSON.stringify(draftData));
      }, 2000);

      return () => clearTimeout(timeoutId);
    }
  }, [formData, currentStep, autoSave]);

  // Enhanced Validation
  const validateStep = useCallback((step) => {
    const newErrors = {};

    const validations = {
      1: {
        title: () => !formData.title.trim() ? 'Job title is required' : 
               formData.title.length < 3 ? 'Title must be at least 3 characters' : null,
        'location.city': () => !formData.location.city.trim() ? 'City is required' : null,
        'location.province': () => !formData.location.province.trim() ? 'Province is required' : null,
        company: () => !formData.company.trim() ? 'Company name is required' : null
      },
      2: {
        jobType: () => !formData.jobType ? 'Job type is required' : null,
        industry: () => !formData.industry ? 'Industry is required' : null,
        category: () => !formData.category ? 'Category is required' : null
      },
      3: {
        description: () => !formData.description.trim() ? 'Job description is required' :
                     formData.description.length < 100 ? 'Description must be at least 100 characters' : null,
        requirements: () => !formData.requirements.trim() ? 'Requirements are required' :
                      formData.requirements.length < 50 ? 'Requirements must be at least 50 characters' : null
      }
    };

    const stepValidations = validations[step];
    if (stepValidations) {
      Object.entries(stepValidations).forEach(([field, validate]) => {
        const error = validate();
        if (error) newErrors[field] = error;
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // Enhanced input handlers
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

    // Real-time validation
    if (realTimeValidation && errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors, realTimeValidation]);

  const handleArrayChange = useCallback((field, value, action = 'add') => {
    setFormData(prev => ({
      ...prev,
      [field]: action === 'add' 
        ? [...prev[field], value]
        : prev[field].filter((_, i) => i !== value)
    }));
  }, []);

  // Step navigation
  const nextStep = useCallback(() => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  }, [currentStep, validateStep]);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }, []);

  // Enhanced submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated || user?.userType !== 'employer') {
      setAuthError('Authentication required');
      return;
    }

    if (!validateStep(3)) return;

    setIsSubmitting(true);
    try {
      // Transform data for API
      const jobData = {
        title: formData.title,
        description: formData.description,
        requirements: formData.requirements,
        responsibilities: formData.responsibilities,
        location: formData.location,
        salary: formData.salary,
        jobType: formData.jobType,
        experience: formData.experience,
        skills: formData.skills,
        benefits: formData.benefits,
        industry: formData.industry,
        category: formData.category,
        applicationDeadline: formData.applicationDeadline,
        status: formData.status,
        urgencyLevel: formData.urgencyLevel,
        applicationMethod: formData.applicationMethod,
        applicationUrl: formData.applicationUrl
      };

      // Use your enhanced API service
      const response = await api.jobsAPI.createJob(jobData);

      if (response.success) {
        setSuccessMessage(`Job "${formData.title}" posted successfully!`);
        
        // Clear draft
        localStorage.removeItem('jobPostDraft');
        
        // Redirect after success
        setTimeout(() => {
          navigate('/employer-dashboard');
        }, 2000);
      } else {
        throw new Error(response.message || 'Failed to post job');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      setErrors({ submit: error.message || 'Failed to post job. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Predefined options
  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'];
  const experienceLevels = ['Entry Level', 'Mid-level', 'Senior Level', 'Executive'];
  const industries = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
    'Manufacturing', 'Retail', 'Consulting', 'Media', 'Real Estate'
  ];
  const categories = [
    'Software Development', 'Data Science', 'Design', 'Marketing',
    'Sales', 'Finance', 'Human Resources', 'Operations', 'Customer Service'
  ];

  const steps = [
    { number: 1, title: 'Basic Information', icon: Building },
    { number: 2, title: 'Job Details', icon: FileText },
    { number: 3, title: 'Description & AI Enhancement', icon: Brain },
    { number: 4, title: 'Review & Post', icon: CheckCircle }
  ];

  // Authentication check
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: ColorPalette.gray50 }}>
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" style={{ color: ColorPalette.primary }} />
          <p style={{ color: ColorPalette.gray600 }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen py-8" style={{ backgroundColor: ColorPalette.gray50 }}>
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center">
            <div className="rounded-lg shadow-sm border p-8" style={{ backgroundColor: ColorPalette.background }}>
              <AlertCircle className="h-16 w-16 mx-auto mb-4" style={{ color: ColorPalette.warning }} />
              <h1 className="text-2xl font-bold mb-4" style={{ color: ColorPalette.text }}>
                Authentication Required
              </h1>
              <p className="text-lg mb-6" style={{ color: ColorPalette.gray600 }}>
                {authError}
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-3 rounded-lg font-medium"
                  style={{ backgroundColor: ColorPalette.primary, color: ColorPalette.background }}
                >
                  Login as Employer
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-6 py-3 rounded-lg font-medium border"
                  style={{ borderColor: ColorPalette.primary, color: ColorPalette.primary }}
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: ColorPalette.gray50 }}>
      <div className="max-w-6xl mx-auto px-4">
        {/* Enhanced Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Brain className="h-8 w-8" style={{ color: ColorPalette.primary }} />
            <h1 className="text-3xl font-bold" style={{ color: ColorPalette.text }}>
              AI-Powered Job Posting
            </h1>
          </div>
          <p style={{ color: ColorPalette.gray600 }}>
            Create compelling job posts with AI assistance and real-time optimization
          </p>
          {user && (
            <p className="mt-2 text-sm" style={{ color: ColorPalette.gray500 }}>
              Posting as: <span className="font-medium">{user.companyName || `${user.firstName} ${user.lastName}`}</span>
            </p>
          )}
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 border rounded-lg flex items-center gap-2" style={{
            backgroundColor: `${ColorPalette.success}20`,
            borderColor: ColorPalette.success,
            color: ColorPalette.success
          }}>
            <CheckCircle className="h-5 w-5" />
            {successMessage}
          </div>
        )}

        {/* Enhanced Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              
              return (
                <div key={step.number} className="flex items-center">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all"
                    style={{
                      backgroundColor: isCompleted ? ColorPalette.success : isActive ? ColorPalette.primary : ColorPalette.background,
                      borderColor: isCompleted ? ColorPalette.success : isActive ? ColorPalette.primary : ColorPalette.gray300,
                      color: isCompleted || isActive ? ColorPalette.background : ColorPalette.gray500
                    }}
                  >
                    {isCompleted ? <CheckCircle className="h-6 w-6" /> : <Icon className="h-6 w-6" />}
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <p className="text-sm font-medium" style={{ color: isActive ? ColorPalette.primary : ColorPalette.gray500 }}>
                      Step {step.number}
                    </p>
                    <p className="text-xs" style={{ color: isActive ? ColorPalette.primary : ColorPalette.gray500 }}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden sm:block w-16 h-0.5 ml-4"
                      style={{ backgroundColor: isCompleted ? ColorPalette.success : ColorPalette.gray300 }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-8">
          {/* Main Form */}
          <div className="flex-1 rounded-lg shadow-sm border p-6" style={{ backgroundColor: ColorPalette.background }}>
            <form onSubmit={handleSubmit}>
              {/* Step 1: Basic Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                    <Building className="h-5 w-5" />
                    Basic Information
                  </h2>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="lg:col-span-2">
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Job Title *
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          placeholder="e.g. Senior Software Engineer"
                          className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                          style={{
                            borderColor: errors.title ? ColorPalette.error : ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => generateAIContent('title')}
                          disabled={isLoadingAI.title}
                          className="px-4 py-3 border rounded-lg transition-all hover:shadow-md"
                          style={{
                            borderColor: ColorPalette.primary,
                            color: ColorPalette.primary,
                            backgroundColor: ColorPalette.background
                          }}
                        >
                          {isLoadingAI.title ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <Sparkles className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {errors.title && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.title}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Company *
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Company name"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: errors.company ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      />
                      {errors.company && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.company}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        placeholder="e.g. Engineering, Marketing"
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      />
                    </div>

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

                  {/* Enhanced Salary Section */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                      <DollarSign className="h-5 w-5" />
                      Compensation
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Min Salary
                        </label>
                        <input
                          type="number"
                          name="salary.min"
                          value={formData.salary.min}
                          onChange={handleChange}
                          placeholder="50000"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                          style={{
                            borderColor: ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                          Max Salary
                        </label>
                        <input
                          type="number"
                          name="salary.max"
                          value={formData.salary.max}
                          onChange={handleChange}
                          placeholder="80000"
                          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                          style={{
                            borderColor: ColorPalette.gray300,
                            backgroundColor: ColorPalette.background,
                            color: ColorPalette.text
                          }}
                        />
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

                    <div className="mt-4 flex gap-6">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="salary.isNegotiable"
                          checked={formData.salary.isNegotiable}
                          onChange={handleChange}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: ColorPalette.primary }}
                        />
                        <span className="text-sm font-medium" style={{ color: ColorPalette.gray700 }}>Salary is negotiable</span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="salary.showSalary"
                          checked={formData.salary.showSalary}
                          onChange={handleChange}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: ColorPalette.primary }}
                        />
                        <span className="text-sm font-medium" style={{ color: ColorPalette.gray700 }}>Show salary publicly</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Job Details */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                    <FileText className="h-5 w-5" />
                    Job Details
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                          borderColor: errors.jobType ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      >
                        {jobTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      {errors.jobType && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.jobType}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Work Model
                      </label>
                      <select
                        name="location.workModel"
                        value={formData.location.workModel}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      >
                        <option value="on-site">On-site</option>
                        <option value="remote">Remote</option>
                        <option value="hybrid">Hybrid</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Industry *
                      </label>
                      <select
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: errors.industry ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      >
                        <option value="">Select Industry</option>
                        {industries.map(industry => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                      {errors.industry && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.industry}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Category *
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: errors.category ? ColorPalette.error : ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      >
                        <option value="">Select Category</option>
                        {categories.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      {errors.category && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.category}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Experience Level
                      </label>
                      <select
                        name="experience.level"
                        value={formData.experience.level}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      >
                        {experienceLevels.map(level => (
                          <option key={level} value={level}>{level}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
                        Application Deadline
                      </label>
                      <input
                        type="date"
                        name="applicationDeadline"
                        value={formData.applicationDeadline}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          borderColor: ColorPalette.gray300,
                          backgroundColor: ColorPalette.background,
                          color: ColorPalette.text
                        }}
                      />
                    </div>
                  </div>

                  {/* Skills Section with AI */}
                  <div className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium flex items-center gap-2" style={{ color: ColorPalette.text }}>
                        <Award className="h-5 w-5" />
                        Required Skills
                      </h3>
                      <button
                        type="button"
                        onClick={() => generateAIContent('skills')}
                        disabled={isLoadingAI.skills}
                        className="flex items-center gap-2 px-4 py-2 border rounded-lg transition-all hover:shadow-md"
                        style={{
                          borderColor: ColorPalette.primary,
                          color: ColorPalette.primary,
                          backgroundColor: ColorPalette.background
                        }}
                      >
                        {isLoadingAI.skills ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Brain className="h-4 w-4" />
                        )}
                        AI Suggestions
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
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
                            onClick={() => handleArrayChange('skills', index, 'remove')}
                            className="hover:opacity-70"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* AI Skill Suggestions */}
                    {showAISuggestions.skills && aiSuggestions.skills.length > 0 && (
                      <div className="mt-3 p-4 border rounded-lg" style={{
                        backgroundColor: `${ColorPalette.primary}05`,
                        borderColor: ColorPalette.primary
                      }}>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm" style={{ color: ColorPalette.primary }}>
                            ✨ AI Suggested Skills
                          </h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, skills: false }))}
                            style={{ color: ColorPalette.gray500 }}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {aiSuggestions.skills.map((skill, index) => (
                            <button
                              key={index}
                              type="button"
                              onClick={() => {
                                if (!formData.skills.includes(skill)) {
                                  handleArrayChange('skills', skill, 'add');
                                }
                              }}
                              className="px-3 py-1 border rounded-full text-sm hover:shadow-sm transition-all"
                              style={{
                                backgroundColor: formData.skills.includes(skill) ? ColorPalette.gray200 : ColorPalette.background,
                                borderColor: ColorPalette.primary,
                                color: formData.skills.includes(skill) ? ColorPalette.gray500 : ColorPalette.primary
                              }}
                              disabled={formData.skills.includes(skill)}
                            >
                              {formData.skills.includes(skill) ? '✓ ' : '+ '}{skill}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Enhanced Description with AI */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                    <Brain className="h-5 w-5" />
                    Description & AI Enhancement
                  </h2>

                  {/* Job Description with AI */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Job Description *
                      </label>
                      <button
                        type="button"
                        onClick={() => generateAIContent('description')}
                        disabled={isLoadingAI.description}
                        className="flex items-center gap-2 px-4 py-2 border rounded-lg transition-all hover:shadow-md"
                        style={{
                          borderColor: ColorPalette.primary,
                          color: ColorPalette.primary,
                          backgroundColor: ColorPalette.background
                        }}
                      >
                        {isLoadingAI.description ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Wand2 className="h-4 w-4" />
                        )}
                        Generate with AI
                      </button>
                    </div>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the role, responsibilities, company culture, and what makes this position exciting..."
                      rows="6"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: errors.description ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {/* AI Suggestions for Description */}
                    {showAISuggestions.description && aiSuggestions.description.length > 0 && (
                      <div className="mt-3 p-4 border rounded-lg" style={{
                        backgroundColor: `${ColorPalette.primary}05`,
                        borderColor: ColorPalette.primary
                      }}>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm" style={{ color: ColorPalette.primary }}>
                            ✨ AI Generated Descriptions
                          </h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, description: false }))}
                            style={{ color: ColorPalette.gray500 }}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {aiSuggestions.description.map((suggestion, index) => (
                            <div
                              key={index}
                              className="p-3 border rounded cursor-pointer hover:shadow-sm transition-all"
                              style={{ 
                                backgroundColor: ColorPalette.background,
                                borderColor: ColorPalette.gray200 
                              }}
                              onClick={() => {
                                setFormData(prev => ({ ...prev, description: suggestion }));
                                setShowAISuggestions(prev => ({ ...prev, description: false }));
                              }}
                            >
                              <p className="text-sm" style={{ color: ColorPalette.text }}>
                                {suggestion.substring(0, 200)}...
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between mt-1">
                      {errors.description && <p className="text-sm" style={{ color: ColorPalette.error }}>{errors.description}</p>}
                      <p className="text-sm ml-auto" style={{ color: ColorPalette.gray500 }}>
                        {formData.description.length} characters
                      </p>
                    </div>
                  </div>

                  {/* Requirements with AI */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Requirements *
                      </label>
                      <button
                        type="button"
                        onClick={() => generateAIContent('requirements')}
                        disabled={isLoadingAI.requirements}
                        className="flex items-center gap-2 px-4 py-2 border rounded-lg transition-all hover:shadow-md"
                        style={{
                          borderColor: ColorPalette.primary,
                          color: ColorPalette.primary,
                          backgroundColor: ColorPalette.background
                        }}
                      >
                        {isLoadingAI.requirements ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Target className="h-4 w-4" />
                        )}
                        AI Requirements
                      </button>
                    </div>
                    <textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleChange}
                      placeholder="List education, experience, skills, and certifications needed..."
                      rows="4"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: errors.requirements ? ColorPalette.error : ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {/* AI Suggestions for Requirements */}
                    {showAISuggestions.requirements && aiSuggestions.requirements.length > 0 && (
                      <div className="mt-3 p-4 border rounded-lg" style={{
                        backgroundColor: `${ColorPalette.primary}05`,
                        borderColor: ColorPalette.primary
                      }}>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm" style={{ color: ColorPalette.primary }}>
                            ✨ AI Suggested Requirements
                          </h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, requirements: false }))}
                            style={{ color: ColorPalette.gray500 }}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {aiSuggestions.requirements.map((suggestion, index) => (
                            <div
                              key={index}
                              className="p-3 border rounded cursor-pointer hover:shadow-sm transition-all"
                              style={{ 
                                backgroundColor: ColorPalette.background,
                                borderColor: ColorPalette.gray200 
                              }}
                              onClick={() => {
                                setFormData(prev => ({ ...prev, requirements: suggestion }));
                                setShowAISuggestions(prev => ({ ...prev, requirements: false }));
                              }}
                            >
                              <p className="text-sm whitespace-pre-line" style={{ color: ColorPalette.text }}>
                                {suggestion}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {errors.requirements && <p className="text-sm mt-1" style={{ color: ColorPalette.error }}>{errors.requirements}</p>}
                  </div>

                  {/* Responsibilities with AI */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: ColorPalette.gray700 }}>
                        Key Responsibilities
                      </label>
                      <button
                        type="button"
                        onClick={() => generateAIContent('responsibilities')}
                        disabled={isLoadingAI.responsibilities}
                        className="flex items-center gap-2 px-4 py-2 border rounded-lg transition-all hover:shadow-md"
                        style={{
                          borderColor: ColorPalette.primary,
                          color: ColorPalette.primary,
                          backgroundColor: ColorPalette.background
                        }}
                      >
                        {isLoadingAI.responsibilities ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Briefcase className="h-4 w-4" />
                        )}
                        AI Responsibilities
                      </button>
                    </div>
                    <textarea
                      name="responsibilities"
                      value={formData.responsibilities}
                      onChange={handleChange}
                      placeholder="Describe main responsibilities and daily tasks..."
                      rows="4"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        borderColor: ColorPalette.gray300,
                        backgroundColor: ColorPalette.background,
                        color: ColorPalette.text
                      }}
                    />
                    {/* AI Suggestions for Responsibilities */}
                    {showAISuggestions.responsibilities && aiSuggestions.responsibilities.length > 0 && (
                      <div className="mt-3 p-4 border rounded-lg" style={{
                        backgroundColor: `${ColorPalette.primary}05`,
                        borderColor: ColorPalette.primary
                      }}>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-medium text-sm" style={{ color: ColorPalette.primary }}>
                            ✨ AI Suggested Responsibilities
                          </h4>
                          <button 
                            onClick={() => setShowAISuggestions(prev => ({ ...prev, responsibilities: false }))}
                            style={{ color: ColorPalette.gray500 }}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {aiSuggestions.responsibilities.map((suggestion, index) => (
                            <div
                              key={index}
                              className="p-3 border rounded cursor-pointer hover:shadow-sm transition-all"
                              style={{ 
                                backgroundColor: ColorPalette.background,
                                borderColor: ColorPalette.gray200 
                              }}
                              onClick={() => {
                                setFormData(prev => ({ ...prev, responsibilities: suggestion }));
                                setShowAISuggestions(prev => ({ ...prev, responsibilities: false }));
                              }}
                            >
                              <p className="text-sm whitespace-pre-line" style={{ color: ColorPalette.text }}>
                                {suggestion}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Review & Post */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                    <Eye className="h-5 w-5" />
                    Review & Post
                  </h2>

                  {/* Job Preview */}
                  <div className="border rounded-lg overflow-hidden" style={{ backgroundColor: ColorPalette.background, borderColor: ColorPalette.gray200 }}>
                    <div className="p-6 border-b" style={{ borderColor: ColorPalette.gray200 }}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold mb-2" style={{ color: ColorPalette.text }}>{formData.title}</h3>
                          <p className="text-lg mb-3" style={{ color: ColorPalette.gray600 }}>{formData.company}</p>
                          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: ColorPalette.gray500 }}>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {formData.location.city}, {formData.location.province}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formData.jobType}
                            </span>
                            <span className="px-2 py-1 rounded-full text-xs" style={{
                              backgroundColor: `${ColorPalette.primary}20`,
                              color: ColorPalette.primary
                            }}>
                              {formData.location.workModel}
                            </span>
                          </div>
                        </div>
                        
                        {(formData.salary.min || formData.salary.max) && formData.salary.showSalary && (
                          <div className="text-right">
                            <p className="text-xl font-bold" style={{ color: ColorPalette.success }}>
                              {formData.salary.currency} {formData.salary.min && formData.salary.max 
                                ? `${parseInt(formData.salary.min).toLocaleString()} - ${parseInt(formData.salary.max).toLocaleString()}`
                                : formData.salary.max 
                                ? `Up to ${parseInt(formData.salary.max).toLocaleString()}`
                                : `${parseInt(formData.salary.min).toLocaleString()}+`
                              }
                            </p>
                            <p className="text-sm" style={{ color: ColorPalette.gray500 }}>per {formData.salary.period}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-6 space-y-6">
                      {formData.skills.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-3" style={{ color: ColorPalette.text }}>Required Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {formData.skills.map((skill, index) => (
                              <span key={index} className="px-3 py-1 rounded-full text-sm font-medium" style={{
                                backgroundColor: `${ColorPalette.primary}20`,
                                color: ColorPalette.primary
                              }}>
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.description && (
                        <div>
                          <h4 className="font-semibold mb-3" style={{ color: ColorPalette.text }}>Job Description</h4>
                          <p className="whitespace-pre-line leading-relaxed" style={{ color: ColorPalette.gray700 }}>
                            {formData.description}
                          </p>
                        </div>
                      )}

                      {formData.requirements && (
                        <div>
                          <h4 className="font-semibold mb-3" style={{ color: ColorPalette.text }}>Requirements</h4>
                          <p className="whitespace-pre-line leading-relaxed" style={{ color: ColorPalette.gray700 }}>
                            {formData.requirements}
                          </p>
                        </div>
                      )}

                      {formData.responsibilities && (
                        <div>
                          <h4 className="font-semibold mb-3" style={{ color: ColorPalette.text }}>Key Responsibilities</h4>
                          <p className="whitespace-pre-line leading-relaxed" style={{ color: ColorPalette.gray700 }}>
                            {formData.responsibilities}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between items-center pt-8 border-t" style={{ borderColor: ColorPalette.gray200 }}>
                <button
                  type="button"
                  onClick={prevStep}
                  className={`flex items-center gap-2 px-6 py-3 border rounded-lg font-medium transition-colors ${
                    currentStep === 1 ? 'cursor-not-allowed opacity-50' : 'hover:bg-opacity-50'
                  }`}
                  style={{
                    borderColor: ColorPalette.gray300,
                    color: currentStep === 1 ? ColorPalette.gray400 : ColorPalette.gray700,
                    backgroundColor: ColorPalette.background
                  }}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>

                <div className="flex gap-3">
                  {autoSave && (
                    <span className="flex items-center gap-2 text-sm" style={{ color: ColorPalette.gray500 }}>
                      <Save className="h-4 w-4" />
                      Auto-saving...
                    </span>
                  )}

                  {currentStep < 4 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors"
                      style={{
                        backgroundColor: ColorPalette.primary,
                        color: ColorPalette.background,
                      }}
                    >
                      Next
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
                      style={{
                        backgroundColor: ColorPalette.success,
                        color: ColorPalette.background,
                      }}
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4" />
                          Post Job
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Enhanced Sidebar */}
          <div className="w-80 space-y-6">
            {/* Job Score */}
            <div className="rounded-lg border p-6" style={{ backgroundColor: ColorPalette.background }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold" style={{ color: ColorPalette.text }}>Job Post Score</h3>
                <div className="text-2xl font-bold" style={{ 
                  color: jobScore >= 80 ? ColorPalette.success : jobScore >= 60 ? ColorPalette.warning : ColorPalette.error 
                }}>
                  {jobScore}%
                </div>
              </div>
              <div className="w-full rounded-full h-2 mb-4" style={{ backgroundColor: ColorPalette.gray200 }}>
                <div 
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${jobScore}%`,
                    backgroundColor: jobScore >= 80 ? ColorPalette.success : jobScore >= 60 ? ColorPalette.warning : ColorPalette.error
                  }}
                />
              </div>
              <p className="text-sm" style={{ color: ColorPalette.gray600 }}>
                {jobScore >= 80 ? '🎉 Excellent! Your job post is optimized for maximum visibility.' :
                 jobScore >= 60 ? '👍 Good! Add more details to improve attractiveness.' :
                 '💡 Add salary, skills, and detailed descriptions to boost score.'}
              </p>
            </div>

            {/* AI Insights */}
            {aiInsights.competitiveness > 0 && (
              <div className="rounded-lg border p-6" style={{ backgroundColor: ColorPalette.background }}>
                <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: ColorPalette.text }}>
                  <Brain className="h-5 w-5" />
                  AI Market Insights
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span style={{ color: ColorPalette.gray600 }}>Competitiveness</span>
                      <span style={{ color: ColorPalette.primary }}>{aiInsights.competitiveness}%</span>
                    </div>
                    <div className="w-full rounded-full h-2" style={{ backgroundColor: ColorPalette.gray200 }}>
                      <div 
                        className="h-2 rounded-full"
                        style={{ 
                          width: `${aiInsights.competitiveness}%`,
                          backgroundColor: ColorPalette.primary
                        }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span style={{ color: ColorPalette.gray600 }}>Market Demand</span>
                      <span style={{ color: ColorPalette.success }}>{aiInsights.marketDemand}%</span>
                    </div>
                    <div className="w-full rounded-full h-2" style={{ backgroundColor: ColorPalette.gray200 }}>
                      <div 
                        className="h-2 rounded-full"
                        style={{ 
                          width: `${aiInsights.marketDemand}%`,
                          backgroundColor: ColorPalette.success
                        }}
                      />
                    </div>
                  </div>

                  {aiInsights.suggestions.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium mb-2" style={{ color: ColorPalette.text }}>Suggestions</h4>
                      <ul className="text-sm space-y-1" style={{ color: ColorPalette.gray600 }}>
                        {aiInsights.suggestions.slice(0, 3).map((suggestion, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Lightbulb className="h-3 w-3 mt-0.5 flex-shrink-0" style={{ color: ColorPalette.warning }} />
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="rounded-lg border p-6" style={{ backgroundColor: ColorPalette.background }}>
              <h3 className="font-semibold mb-4" style={{ color: ColorPalette.text }}>Quick Actions</h3>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="w-full flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                  style={{ borderColor: ColorPalette.gray300, color: ColorPalette.gray700 }}
                >
                  <Eye className="h-4 w-4" />
                  {previewMode ? 'Edit Mode' : 'Preview Mode'}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    const draftData = { ...formData, lastSaved: new Date().toISOString() };
                    localStorage.setItem('jobPostDraft', JSON.stringify(draftData));
                    alert('Draft saved!');
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                  style={{ borderColor: ColorPalette.gray300, color: ColorPalette.gray700 }}
                >
                  <Save className="h-4 w-4" />
                  Save Draft
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    const content = `${formData.title}\n\n${formData.description}\n\nRequirements:\n${formData.requirements}`;
                    navigator.clipboard.writeText(content);
                    alert('Copied to clipboard!');
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                  style={{ borderColor: ColorPalette.gray300, color: ColorPalette.gray700 }}
                >
                  <Copy className="h-4 w-4" />
                  Copy Content
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="rounded-lg border p-6" style={{
              backgroundColor: `${ColorPalette.primary}10`,
              borderColor: ColorPalette.primary
            }}>
              <h3 className="font-semibold mb-2 flex items-center gap-2" style={{ color: ColorPalette.primary }}>
                <Lightbulb className="h-5 w-5" />
                Pro Tips
              </h3>
              <ul className="text-sm space-y-1" style={{ color: ColorPalette.primary }}>
                <li>• Use AI suggestions to create compelling content</li>
                <li>• Include salary range for 3x more applications</li>
                <li>• Add 5+ relevant skills for better visibility</li>
                <li>• Mention remote work options if available</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostJob;