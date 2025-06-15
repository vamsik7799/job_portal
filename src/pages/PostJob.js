//  src/pages/PostJob.js - COMPLETE Enhanced Version
import React, { useState, useEffect } from 'react';
import {
  Building, MapPin, DollarSign, FileText, Users, Award,
  Clock, Globe, Plus, X, Save, Eye, AlertCircle, CheckCircle, LogIn,
  Sparkles, Download, Edit, Copy, Share2, BarChart3, Zap, 
  FileX, RefreshCw, BookOpen, Target, TrendingUp, Lightbulb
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
  const [formErrors, setFormErrors] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  // NEW AI & PROFESSIONAL FEATURES STATE
  const [aiSuggestions, setAiSuggestions] = useState({
    description: [],
    requirements: [],
    responsibilities: [],
    skills: [],
    benefits: [],
    salaryRange: null
  });
  const [isLoadingAI, setIsLoadingAI] = useState({
    description: false,
    requirements: false,
    responsibilities: false,
    skills: false,
    salary: false
  });
  const [showAISuggestions, setShowAISuggestions] = useState({
    description: false,
    requirements: false,
    responsibilities: false,
    skills: false
  });
  const [jobTemplates, setJobTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [seoScore, setSeoScore] = useState(0);
  const [drafts, setDrafts] = useState([]);
  const [showDraftModal, setShowDraftModal] = useState(false);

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

  // COMPREHENSIVE VALIDATION FUNCTION
  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'title':
        if (!value || value.trim() === '') {
          error = 'Job title is required';
        } else if (value.includes('Job Title') || value.trim() === 'Job Title') {
          error = 'Please enter an actual job title, not placeholder text';
        } else if (value.trim().length < 3) {
          error = 'Job title must be at least 3 characters long';
        }
        break;
        
      case 'location.city':
        if (!value || value.trim() === '') {
          error = 'City is required';
        } else if (value.trim() === 'City' || value.includes('City ')) {
          error = 'Please enter a valid city name, not placeholder text';
        }
        break;
        
      case 'location.province':
        if (!value || value.trim() === '') {
          error = 'Province is required';
        } else if (value.trim() === 'Province' || value.includes('Province ')) {
          error = 'Please enter a valid province/state, not placeholder text';
        }
        break;
        
      case 'description':
        if (!value || value.trim() === '') {
          error = 'Job description is required';
        } else if (
          value.includes('Job Description Job Description') ||
          value.match(/^(Job Description\s*){2,}$/i) ||
          value.trim() === 'Job Description'
        ) {
          error = 'Please provide a detailed job description instead of repeating "Job Description"';
        } else if (value.trim().length < 100) {
          error = 'Job description should be at least 100 characters long';
        }
        break;
        
      case 'requirements':
        if (!value || value.trim() === '') {
          error = 'Job requirements are required';
        } else if (
          value.includes('Requirements Requirements') ||
          value.match(/^(Requirements\s*){2,}$/i) ||
          value.trim() === 'Requirements'
        ) {
          error = 'Please specify actual job requirements instead of repeating "Requirements"';
        } else if (value.trim().length < 20) {
          error = 'Job requirements should be at least 20 characters long';
        }
        break;
        
      case 'responsibilities':
        if (value && (
          value.includes('Key Responsibilities Key Responsibilities') ||
          value.match(/^(Key Responsibilities\s*){2,}$/i) ||
          value.trim() === 'Key Responsibilities'
        )) {
          error = 'Please describe actual responsibilities instead of repeating "Key Responsibilities"';
        }
        break;
        
      case 'jobType':
        if (!value) {
          error = 'Please select a job type';
        }
        break;
        
      case 'industry':
        if (!value || value.trim() === '') {
          error = 'Industry is required';
        }
        break;
        
      case 'category':
        if (!value || value.trim() === '') {
          error = 'Job category is required';
        }
        break;
        
      case 'salary.min':
      case 'salary.max':
        if (value && (isNaN(value) || parseInt(value) < 0)) {
          error = 'Please enter a valid salary amount';
        }
        break;
    }
    
    return error;
  };

  // VALIDATE ENTIRE FORM
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Define all fields to validate
    const fieldsToValidate = [
      { name: 'title', value: formData.title },
      { name: 'location.city', value: formData.location.city },
      { name: 'location.province', value: formData.location.province },
      { name: 'description', value: formData.description },
      { name: 'requirements', value: formData.requirements },
      { name: 'responsibilities', value: formData.responsibilities },
      { name: 'jobType', value: formData.jobType },
      { name: 'industry', value: formData.industry },
      { name: 'category', value: formData.category }
    ];
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field.name, field.value);
      if (error) {
        newErrors[field.name] = error;
        isValid = false;
      }
    });
    
    // Salary range validation
    if (formData.salary.min && formData.salary.max) {
      if (parseInt(formData.salary.min) > parseInt(formData.salary.max)) {
        newErrors['salary.range'] = 'Minimum salary cannot be higher than maximum salary';
        isValid = false;
      }
    }
    
    // Experience range validation
    if (formData.experience.min && formData.experience.max) {
      if (parseInt(formData.experience.min) > parseInt(formData.experience.max)) {
        newErrors['experience.range'] = 'Minimum experience cannot be higher than maximum experience';
        isValid = false;
      }
    }
    
    setErrors(newErrors);
    
    // Create form-level errors array
    const errorList = Object.entries(newErrors).map(([key, message]) => ({
      field: key.replace('.', ' '),
      message
    }));
    setFormErrors(errorList);
    
    return isValid;
  };

  // AI CONTENT GENERATION FUNCTIONS
  const generateAIContent = async (field, context = {}) => {
    setIsLoadingAI(prev => ({ ...prev, [field]: true }));
    
    try {
      // Mock AI API call - replace with your actual AI service
      const prompt = buildPrompt(field, context);
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, field, context })
      });
      
      if (response.ok) {
        const data = await response.json();
        setAiSuggestions(prev => ({
          ...prev,
          [field]: data.suggestions
        }));
        setShowAISuggestions(prev => ({ ...prev, [field]: true }));
      } else {
        // Fallback to mock suggestions for demo
        generateMockSuggestions(field, context);
      }
    } catch (error) {
      console.log('AI service unavailable, using mock suggestions');
      generateMockSuggestions(field, context);
    } finally {
      setIsLoadingAI(prev => ({ ...prev, [field]: false }));
    }
  };

  const buildPrompt = (field, context) => {
    const baseContext = `Job Title: ${formData.title}, Industry: ${formData.industry}, Category: ${formData.category}, Job Type: ${formData.jobType}`;
    
    switch (field) {
      case 'description':
        return `Generate a compelling job description for ${baseContext}. Include company culture, role overview, and what makes this position exciting.`;
      case 'requirements':
        return `List specific requirements for ${baseContext}. Include education, experience, skills, and certifications needed.`;
      case 'responsibilities':
        return `Outline key responsibilities and daily tasks for ${baseContext}.`;
      case 'skills':
        return `Suggest relevant technical and soft skills for ${baseContext}.`;
      case 'salary':
        return `Suggest salary range for ${baseContext} in ${formData.location.city}, ${formData.location.province}`;
      default:
        return '';
    }
  };

  const generateMockSuggestions = (field, context) => {
    // Mock AI suggestions for demo (replace with actual AI integration)
    const mockSuggestions = {
      description: [
        `Join our dynamic team as a ${formData.title} where you'll drive innovation and make a meaningful impact. We're looking for passionate professionals who thrive in collaborative environments and are excited about cutting-edge technology.`,
        `We're seeking a talented ${formData.title} to join our growing team. This role offers the opportunity to work on exciting projects, collaborate with industry experts, and contribute to our company's continued success.`,
        `As a ${formData.title}, you'll be at the forefront of our technology initiatives, working with modern tools and methodologies while enjoying a culture that values creativity, growth, and work-life balance.`
      ],
      requirements: [
        `• Bachelor's degree in ${formData.category} or related field\n• 3+ years of professional experience\n• Strong problem-solving and analytical skills\n• Excellent communication and teamwork abilities\n• Experience with relevant technologies and tools`,
        `• Proven track record in ${formData.category}\n• Strong technical foundation and continuous learning mindset\n• Experience working in agile environments\n• Portfolio demonstrating relevant skills\n• Passion for innovation and quality`,
        `• Relevant degree or equivalent experience\n• ${formData.experience.min}+ years in similar role\n• Industry certifications preferred\n• Strong project management skills\n• Bilingual capabilities an asset`
      ],
      responsibilities: [
        `• Design and implement solutions that meet business requirements\n• Collaborate with cross-functional teams to deliver high-quality products\n• Participate in code reviews and maintain coding standards\n• Mentor junior team members and share knowledge\n• Stay updated with industry trends and best practices`,
        `• Lead project initiatives from conception to completion\n• Analyze requirements and provide technical recommendations\n• Ensure deliverables meet quality and timeline expectations\n• Document processes and maintain technical documentation\n• Contribute to team planning and estimation activities`,
        `• Drive innovation through research and development\n• Build and maintain strong client relationships\n• Optimize workflows and improve team efficiency\n• Present findings and recommendations to stakeholders\n• Support continuous improvement initiatives`
      ],
      skills: [
        formData.category === 'Software Development' 
          ? ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git', 'AWS', 'Docker']
          : formData.category === 'Data Science'
          ? ['Python', 'R', 'SQL', 'Machine Learning', 'TensorFlow', 'Pandas', 'Statistics', 'Tableau']
          : ['Project Management', 'Communication', 'Leadership', 'Problem Solving', 'Team Collaboration', 'Strategic Thinking']
      ]
    };

    setAiSuggestions(prev => ({
      ...prev,
      [field]: mockSuggestions[field] || []
    }));
    setShowAISuggestions(prev => ({ ...prev, [field]: true }));
  };

  const applySuggestion = (field, suggestion) => {
    if (field === 'skills') {
      setFormData(prev => ({
        ...prev,
        skills: [...new Set([...prev.skills, ...suggestion])]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: suggestion
      }));
    }
    setShowAISuggestions(prev => ({ ...prev, [field]: false }));
  };

  // SEO SCORE CALCULATION
  const calculateSEOScore = () => {
    let score = 0;
    const factors = {
      title: formData.title.length >= 10 && formData.title.length <= 60 ? 15 : 0,
      description: formData.description.length >= 150 && formData.description.length <= 300 ? 20 : 0,
      keywords: formData.skills.length >= 5 ? 15 : formData.skills.length * 3,
      location: formData.location.city && formData.location.province ? 10 : 0,
      salary: (formData.salary.min || formData.salary.max) ? 10 : 0,
      benefits: formData.benefits.length >= 3 ? 10 : 0,
      requirements: formData.requirements.length >= 100 ? 10 : 0,
      jobType: formData.jobType ? 5 : 0,
      deadline: formData.applicationDeadline ? 5 : 0
    };
    
    score = Object.values(factors).reduce((sum, val) => sum + val, 0);
    setSeoScore(score);
    return score;
  };

  useEffect(() => {
    calculateSEOScore();
  }, [formData]);

  // DRAFT MANAGEMENT
  const saveDraft = () => {
    const draft = {
      id: Date.now(),
      title: formData.title || 'Untitled Job',
      data: formData,
      createdAt: new Date().toISOString(),
      step: currentStep
    };
    
    const existingDrafts = JSON.parse(localStorage.getItem('jobDrafts') || '[]');
    const updatedDrafts = [draft, ...existingDrafts.slice(0, 9)]; // Keep last 10 drafts
    
    localStorage.setItem('jobDrafts', JSON.stringify(updatedDrafts));
    setDrafts(updatedDrafts);
    
    alert('✅ Draft saved successfully!');
  };

  const loadDraft = (draft) => {
    setFormData(draft.data);
    setCurrentStep(draft.step);
    setShowDraftModal(false);
  };

  const deleteDraft = (draftId) => {
    const updatedDrafts = drafts.filter(d => d.id !== draftId);
    localStorage.setItem('jobDrafts', JSON.stringify(updatedDrafts));
    setDrafts(updatedDrafts);
  };

  // PDF GENERATION
  const generatePDF = () => {
    const content = `
      JOB POSTING
      
      Title: ${formData.title}
      Company: ${user?.companyName || `${user?.firstName} ${user?.lastName}`}
      Location: ${formData.location.city}, ${formData.location.province}
      Type: ${formData.jobType}
      
      DESCRIPTION:
      ${formData.description}
      
      REQUIREMENTS:
      ${formData.requirements}
      
      RESPONSIBILITIES:
      ${formData.responsibilities}
      
      SKILLS: ${formData.skills.join(', ')}
      BENEFITS: ${formData.benefits.join(', ')}
    `;
    
    // Simple PDF generation (replace with proper PDF library like jsPDF)
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.title || 'job-posting'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // TEMPLATE SYSTEM
  const jobTemplatesByCategory = {
    'Software Development': {
      title: 'Senior Frontend Developer',
      description: 'Join our innovative team to build cutting-edge web applications...',
      requirements: 'Bachelor\'s degree in Computer Science, 5+ years React experience...',
      skills: ['React', 'JavaScript', 'CSS', 'HTML', 'Git']
    },
    'Data Science': {
      title: 'Data Scientist',
      description: 'Analyze complex datasets to drive business insights...',
      requirements: 'Master\'s in Data Science, Python/R expertise...',
      skills: ['Python', 'R', 'SQL', 'Machine Learning', 'Statistics']
    }
  };

  const applyTemplate = (template) => {
    setFormData(prev => ({
      ...prev,
      title: template.title,
      description: template.description,
      requirements: template.requirements,
      skills: template.skills
    }));
    setSelectedTemplate(null);
  };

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

  // ENHANCED FIELD ERROR COMPONENT
  const FieldError = ({ error, show = true }) => {
    if (!show || !error) return null;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-1 flex items-start"
      >
        <AlertCircle className="h-4 w-4 mr-1 flex-shrink-0 mt-0.5" style={{ color: colors.error }} />
        <p className="text-sm" style={{ color: colors.error }}>{error}</p>
      </motion.div>
    );
  };

  // FORM-LEVEL ERRORS COMPONENT
  const FormErrors = ({ errors, show = true }) => {
    if (!show || !errors || errors.length === 0) return null;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 p-4 border rounded-lg"
        style={{
          backgroundColor: `${colors.error}10`,
          borderColor: colors.error
        }}
      >
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircle className="h-5 w-5" style={{ color: colors.error }} />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium" style={{ color: colors.error }}>
              Please fix the following {errors.length} error{errors.length !== 1 ? 's' : ''} before submitting:
            </h3>
            <div className="mt-2 text-sm">
              <ul className="list-disc pl-5 space-y-1" style={{ color: colors.error }}>
                {errors.map((error, index) => (
                  <li key={index}>
                    <strong>{error.field}:</strong> {error.message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // ENHANCED UI COMPONENTS
  const AIButton = ({ field, context = {}, children }) => (
    <button
      type="button"
      onClick={() => generateAIContent(field, context)}
      disabled={isLoadingAI[field]}
      className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg transition-all hover:shadow-md"
      style={{
        borderColor: colors.primary,
        color: colors.primary,
        backgroundColor: colors.background
      }}
    >
      {isLoadingAI[field] ? (
        <RefreshCw className="h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="h-4 w-4" />
      )}
      {children}
    </button>
  );

  const SuggestionCard = ({ suggestions, field, onApply, onClose }) => (
    <AnimatePresence>
      {showAISuggestions[field] && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mt-3 p-4 border rounded-lg"
          style={{
            backgroundColor: `${colors.primary}05`,
            borderColor: colors.primary
          }}
        >
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-medium text-sm" style={{ color: colors.primary }}>
              ✨ AI Suggestions
            </h4>
            <button onClick={onClose} style={{ color: colors.gray500 }}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                className="p-3 border rounded cursor-pointer hover:shadow-sm transition-all"
                style={{ 
                  backgroundColor: colors.background,
                  borderColor: colors.gray200 
                }}
                onClick={() => onApply(suggestion)}
              >
                <p className="text-sm" style={{ color: colors.text }}>
                  {Array.isArray(suggestion) ? suggestion.join(', ') : suggestion}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const SEOIndicator = () => (
    <div className="mt-4 p-4 border rounded-lg" style={{
      backgroundColor: seoScore >= 80 ? `${colors.success}10` : seoScore >= 50 ? `${colors.warning}10` : `${colors.error}10`,
      borderColor: seoScore >= 80 ? colors.success : seoScore >= 50 ? colors.warning : colors.error
    }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium" style={{ 
          color: seoScore >= 80 ? colors.success : seoScore >= 50 ? colors.warning : colors.error 
        }}>
          SEO Score: {seoScore}/100
        </span>
        <TrendingUp className="h-4 w-4" style={{ 
          color: seoScore >= 80 ? colors.success : seoScore >= 50 ? colors.warning : colors.error 
        }} />
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="h-2 rounded-full transition-all duration-300"
          style={{ 
            width: `${seoScore}%`,
            backgroundColor: seoScore >= 80 ? colors.success : seoScore >= 50 ? colors.warning : colors.error
          }}
        />
      </div>
      <p className="text-xs mt-2" style={{ color: colors.gray600 }}>
        {seoScore >= 80 ? '🎉 Excellent! Your job posting is well-optimized.' :
         seoScore >= 50 ? '👍 Good! Add more details to improve visibility.' :
         '💡 Add salary range, benefits, and more keywords to improve ranking.'}
      </p>
    </div>
  );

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
    
    // Clear form-level errors when user makes changes
    if (formErrors.length > 0) {
      setFormErrors([]);
    }
  };

  // HANDLE FIELD BLUR - REAL-TIME VALIDATION
  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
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

  // ENHANCED STEP VALIDATION
  const validateStep = (step) => {
    const newErrors = {};

    switch (step) {
      case 1: // Basic Information
        const titleError = validateField('title', formData.title);
        const cityError = validateField('location.city', formData.location.city);
        const provinceError = validateField('location.province', formData.location.province);
        
        if (titleError) newErrors.title = titleError;
        if (cityError) newErrors['location.city'] = cityError;
        if (provinceError) newErrors['location.province'] = provinceError;
        
        // Salary validation
        if (formData.salary.min && formData.salary.max) {
          if (parseInt(formData.salary.min) > parseInt(formData.salary.max)) {
            newErrors['salary.range'] = 'Minimum salary cannot be higher than maximum salary';
          }
        }
        break;
      
      case 2: // Job Details
        const jobTypeError = validateField('jobType', formData.jobType);
        const industryError = validateField('industry', formData.industry);
        const categoryError = validateField('category', formData.category);
        
        if (jobTypeError) newErrors.jobType = jobTypeError;
        if (industryError) newErrors.industry = industryError;
        if (categoryError) newErrors.category = categoryError;
        
        // Experience validation
        if (formData.experience.min && formData.experience.max) {
          if (parseInt(formData.experience.min) > parseInt(formData.experience.max)) {
            newErrors['experience.range'] = 'Minimum experience cannot be higher than maximum experience';
          }
        }
        break;
      
      case 3: // Description
        const descError = validateField('description', formData.description);
        const reqError = validateField('requirements', formData.requirements);
        const respError = validateField('responsibilities', formData.responsibilities);
        
        if (descError) newErrors.description = descError;
        if (reqError) newErrors.requirements = reqError;
        if (respError) newErrors.responsibilities = respError;
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ENHANCED SUBMIT HANDLER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowErrors(true);
    
    // Check authentication first
    if (!isAuthenticated) {
      setAuthError('Please login to post a job.');
      return;
    }

    if (user.userType !== 'employer') {
      setAuthError('Only employers can post jobs.');
      return;
    }
    
    // Validate entire form
    const isValid = validateForm();
    
    if (!isValid) {
      // Scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.querySelector(`[name="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }
      
      // Set current step to step with errors
      if (errors.title || errors['location.city'] || errors['location.province'] || errors['salary.range']) {
        setCurrentStep(1);
      } else if (errors.jobType || errors.industry || errors.category || errors['experience.range']) {
        setCurrentStep(2);
      } else if (errors.description || errors.requirements || errors.responsibilities) {
        setCurrentStep(3);
      }
      
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage('');
    setErrors({});
    setFormErrors([]);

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
          setShowErrors(false);
          setErrors({});
          setFormErrors([]);
          
          // Optionally redirect to employer dashboard
          // navigate('/employer-dashboard');
        }, 3000);
      } else {
        throw new Error(response.message || 'Failed to post job');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      
      // Handle backend validation errors
      if (error.response && error.response.data && error.response.data.errors) {
        const backendErrors = error.response.data.errors.map(err => ({
          field: err.field || 'general',
          message: err.message || err
        }));
        setFormErrors(backendErrors);
      } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        setAuthError('Your session has expired. Please login again.');
      } else {
        setFormErrors([{
          field: 'submit',
          message: error.message || 'Failed to post job. Please try again.'
        }]);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step navigation
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    } else {
      setShowErrors(true);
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

  // Load drafts on component mount
  useEffect(() => {
    const savedDrafts = JSON.parse(localStorage.getItem('jobDrafts') || '[]');
    setDrafts(savedDrafts);
  }, []);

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
        {/* Enhanced Header with Draft Button */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-3xl font-bold" style={{ color: colors.text }}>Post a New Job</h1>
            <button
              onClick={() => setShowDraftModal(true)}
              className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
              style={{ borderColor: colors.gray300, color: colors.gray600 }}
            >
              <FileX className="h-4 w-4" />
              Load Draft ({drafts.length})
            </button>
          </div>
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

        {/* Form-Level Error Messages */}
        <FormErrors errors={formErrors} show={showErrors} />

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
                        onBlur={handleBlur}
                        placeholder="e.g. Senior Software Engineer"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors.title ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      <FieldError error={errors.title} show={showErrors} />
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
                        onBlur={handleBlur}
                        placeholder="e.g. Toronto"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors['location.city'] ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      <FieldError error={errors['location.city']} show={showErrors} />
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
                        onBlur={handleBlur}
                        placeholder="e.g. Ontario"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                        style={{
                          borderColor: errors['location.province'] ? colors.error : colors.gray300,
                          backgroundColor: colors.background,
                          color: colors.text
                        }}
                      />
                      <FieldError error={errors['location.province']} show={showErrors} />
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
                          onBlur={handleBlur}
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
                          onBlur={handleBlur}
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

                    <FieldError error={errors['salary.range']} show={showErrors} />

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
                        onBlur={handleBlur}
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
                      <FieldError error={errors.jobType} show={showErrors} />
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
                        onBlur={handleBlur}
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
                      <FieldError error={errors.industry} show={showErrors} />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
                        Category *
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        onBlur={handleBlur}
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
                      <FieldError error={errors.category} show={showErrors} />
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

                  <FieldError error={errors['experience.range']} show={showErrors} />

                  {/* Skills Section */}
                  <div className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium flex items-center gap-2" style={{ color: colors.text }}>
                        <Award className="h-5 w-5" />
                        Skills & Technologies
                      </h3>
                      <AIButton field="skills" context={{ category: formData.category }}>
                        AI Skill Suggestions
                      </AIButton>
                    </div>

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
                      
                      <SuggestionCard 
                        suggestions={aiSuggestions.skills}
                        field="skills"
                        onApply={(suggestion) => applySuggestion('skills', suggestion)}
                        onClose={() => setShowAISuggestions(prev => ({ ...prev, skills: false }))}
                      />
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

            {/* Step 3: Description & Requirements - ENHANCED WITH AI */}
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
                    <span className="text-sm font-normal px-2 py-1 rounded-full" style={{
                      backgroundColor: `${colors.primary}20`,
                      color: colors.primary
                    }}>
                      ✨ AI-Powered
                    </span>
                  </h2>

                  {/* Template Selection */}
                  {formData.category && jobTemplatesByCategory[formData.category] && (
                    <div className="mb-6 p-4 border rounded-lg" style={{ backgroundColor: `${colors.info}10`, borderColor: colors.info }}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium" style={{ color: colors.info }}>
                            <BookOpen className="h-4 w-4 inline mr-2" />
                            Quick Start Template Available
                          </h4>
                          <p className="text-sm mt-1" style={{ color: colors.gray600 }}>
                            Use our {formData.category} template to get started quickly
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => applyTemplate(jobTemplatesByCategory[formData.category])}
                          className="px-4 py-2 rounded-lg text-sm font-medium"
                          style={{ backgroundColor: colors.info, color: colors.background }}
                        >
                          Use Template
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Job Description with AI */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: colors.gray700 }}>
                        Job Description *
                      </label>
                      <AIButton field="description" context={{ title: formData.title, industry: formData.industry }}>
                        Generate with AI
                      </AIButton>
                    </div>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Write a compelling job description that attracts the right candidates. Describe the role, responsibilities, company culture, and what makes this position exciting..."
                      rows="6"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                      style={{
                        borderColor: errors.description ? colors.error : colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                    <SuggestionCard 
                      suggestions={aiSuggestions.description}
                      field="description"
                      onApply={(suggestion) => applySuggestion('description', suggestion)}
                      onClose={() => setShowAISuggestions(prev => ({ ...prev, description: false }))}
                    />
                    <div className="flex justify-between items-center mt-1">
                      <FieldError error={errors.description} show={showErrors} />
                      <p className="text-sm ml-auto" style={{ color: colors.gray500 }}>
                        {formData.description.length} characters
                      </p>
                    </div>
                  </div>

                  {/* Requirements with AI */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: colors.gray700 }}>
                        Requirements *
                      </label>
                      <AIButton field="requirements">
                        AI Suggestions
                      </AIButton>
                    </div>
                    <textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="List the key requirements for this position. Include education, experience, skills, and any certifications needed..."
                      rows="4"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors`}
                      style={{
                        borderColor: errors.requirements ? colors.error : colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                    <SuggestionCard 
                      suggestions={aiSuggestions.requirements}
                      field="requirements"
                      onApply={(suggestion) => applySuggestion('requirements', suggestion)}
                      onClose={() => setShowAISuggestions(prev => ({ ...prev, requirements: false }))}
                    />
                    <FieldError error={errors.requirements} show={showErrors} />
                  </div>

                  {/* Responsibilities with AI */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium" style={{ color: colors.gray700 }}>
                        Key Responsibilities
                      </label>
                      <AIButton field="responsibilities">
                        AI Suggestions
                      </AIButton>
                    </div>
                    <textarea
                      name="responsibilities"
                      value={formData.responsibilities}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Describe the main responsibilities and duties for this role..."
                      rows="4"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors"
                      style={{
                        borderColor: errors.responsibilities ? colors.error : colors.gray300,
                        backgroundColor: colors.background,
                        color: colors.text
                      }}
                    />
                    <SuggestionCard 
                      suggestions={aiSuggestions.responsibilities}
                      field="responsibilities"
                      onApply={(suggestion) => applySuggestion('responsibilities', suggestion)}
                      onClose={() => setShowAISuggestions(prev => ({ ...prev, responsibilities: false }))}
                    />
                    <FieldError error={errors.responsibilities} show={showErrors} />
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

            {/* Step 4: Enhanced Review & Post */}
            {currentStep === 4 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Action Buttons Row */}
                <div className="flex flex-wrap gap-3 p-4 border rounded-lg" style={{ backgroundColor: colors.gray50 }}>
                  <button
                    type="button"
                    onClick={saveDraft}
                    className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                  >
                    <Save className="h-4 w-4" />
                    Save Draft
                  </button>
                  
                  <button
                    type="button"
                    onClick={generatePDF}
                    className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                  >
                    <Edit className="h-4 w-4" />
                    Edit Details
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      navigator.share?.({
                        title: formData.title,
                        text: formData.description.substring(0, 200) + '...',
                        url: window.location.href
                      }) || alert('Share feature available on supported devices');
                    }}
                    className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => alert('Analytics preview would show expected reach, views, and application rates')}
                    className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:shadow-sm transition-all"
                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                  >
                    <BarChart3 className="h-4 w-4" />
                    Preview Analytics
                  </button>
                </div>

                {/* SEO Score */}
                <SEOIndicator />

                {/* Job Preview with Edit Buttons */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                    <Eye className="h-5 w-5" />
                    Review Your Job Posting
                  </h2>

                  {/* Enhanced Job Preview */}
                  <div className="border rounded-lg overflow-hidden" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                    {/* Header Section */}
                    <div className="p-6 border-b" style={{ borderColor: colors.gray200 }}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-2xl font-bold" style={{ color: colors.text }}>{formData.title}</h3>
                            <button 
                              type="button"
                              onClick={() => setCurrentStep(1)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit basic information"
                            >
                              <Edit className="h-4 w-4" style={{ color: colors.gray500 }} />
                            </button>
                          </div>
                          <p className="text-lg mb-3" style={{ color: colors.gray600 }}>
                            {user?.companyName || `${user?.firstName} ${user?.lastName}`}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: colors.gray500 }}>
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
                    </div>

                    {/* Content Sections */}
                    <div className="p-6 space-y-6">
                      {/* Skills */}
                      {formData.skills.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <h4 className="font-semibold" style={{ color: colors.text }}>Required Skills</h4>
                            <button 
                              type="button"
                              onClick={() => setCurrentStep(2)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit skills"
                            >
                              <Edit className="h-3 w-3" style={{ color: colors.gray500 }} />
                            </button>
                          </div>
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
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <h4 className="font-semibold" style={{ color: colors.text }}>Job Description</h4>
                            <button 
                              type="button"
                              onClick={() => setCurrentStep(3)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit description"
                            >
                              <Edit className="h-3 w-3" style={{ color: colors.gray500 }} />
                            </button>
                          </div>
                          <p className="whitespace-pre-line leading-relaxed" style={{ color: colors.gray700 }}>
                            {formData.description}
                          </p>
                        </div>
                      )}

                      {/* Requirements */}
                      {formData.requirements && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <h4 className="font-semibold" style={{ color: colors.text }}>Requirements</h4>
                            <button 
                              type="button"
                              onClick={() => setCurrentStep(3)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit requirements"
                            >
                              <Edit className="h-3 w-3" style={{ color: colors.gray500 }} />
                            </button>
                          </div>
                          <p className="whitespace-pre-line leading-relaxed" style={{ color: colors.gray700 }}>
                            {formData.requirements}
                          </p>
                        </div>
                      )}

                      {/* Responsibilities */}
                      {formData.responsibilities && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <h4 className="font-semibold" style={{ color: colors.text }}>Key Responsibilities</h4>
                            <button 
                              type="button"
                              onClick={() => setCurrentStep(3)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit responsibilities"
                            >
                              <Edit className="h-3 w-3" style={{ color: colors.gray500 }} />
                            </button>
                          </div>
                          <p className="whitespace-pre-line leading-relaxed" style={{ color: colors.gray700 }}>
                            {formData.responsibilities}
                          </p>
                        </div>
                      )}

                      {/* Benefits */}
                      {formData.benefits.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <h4 className="font-semibold" style={{ color: colors.text }}>Benefits & Perks</h4>
                            <button 
                              type="button"
                              onClick={() => setCurrentStep(2)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit benefits"
                            >
                              <Edit className="h-3 w-3" style={{ color: colors.gray500 }} />
                            </button>
                          </div>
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
                    </div>

                    {/* Footer Details */}
                    <div className="p-6 border-t" style={{ borderColor: colors.gray200, backgroundColor: colors.gray50 }}>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm" style={{ color: colors.gray600 }}>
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

        {/* Enhanced Tips */}
        <div className="mt-8 border rounded-lg p-6" style={{
          backgroundColor: `${colors.primary}10`,
          borderColor: colors.primary
        }}>
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2" style={{ color: colors.primary }}>
            <Lightbulb className="h-5 w-5" />
            AI-Powered Job Posting Tips
          </h3>
          <ul className="text-sm space-y-1" style={{ color: colors.primary }}>
            <li>• ✨ Use AI suggestions to create compelling descriptions that attract top talent</li>
            <li>• 🎯 Optimize your SEO score to increase visibility on job boards</li>
            <li>• 📊 Preview analytics show expected reach and application rates</li>
            <li>• 💾 Save drafts and collaborate with your team before publishing</li>
            <li>• 📄 Download as PDF for internal reviews and approvals</li>
            <li>• 🔄 Use templates to maintain consistency across all job postings</li>
            <li>• 🔍 Replace any placeholder text with actual job information</li>
          </ul>
        </div>

        {/* Draft Modal */}
        {showDraftModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Load Draft</h3>
                <button onClick={() => setShowDraftModal(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              {drafts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No drafts found</p>
              ) : (
                <div className="space-y-3">
                  {drafts.map(draft => (
                    <div key={draft.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{draft.title}</h4>
                        <p className="text-sm text-gray-500">
                          {new Date(draft.createdAt).toLocaleDateString()} • Step {draft.step}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => loadDraft(draft)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => deleteDraft(draft.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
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