// src/constants/jobPosting.js - Centralized constants for job posting

export const JOB_TYPES = [
  { value: 'Full-time', label: 'Full-time' },
  { value: 'Part-time', label: 'Part-time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Internship', label: 'Internship' },
  { value: 'Temporary', label: 'Temporary' }
];

export const CURRENCIES = [
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' }
];

export const SALARY_PERIODS = [
  { value: 'yearly', label: 'Per Year' },
  { value: 'monthly', label: 'Per Month' },
  { value: 'hourly', label: 'Per Hour' }
];

export const CANADIAN_PROVINCES = [
  { value: 'Alberta', label: 'Alberta' },
  { value: 'British Columbia', label: 'British Columbia' },
  { value: 'Manitoba', label: 'Manitoba' },
  { value: 'New Brunswick', label: 'New Brunswick' },
  { value: 'Newfoundland and Labrador', label: 'Newfoundland and Labrador' },
  { value: 'Northwest Territories', label: 'Northwest Territories' },
  { value: 'Nova Scotia', label: 'Nova Scotia' },
  { value: 'Nunavut', label: 'Nunavut' },
  { value: 'Ontario', label: 'Ontario' },
  { value: 'Prince Edward Island', label: 'Prince Edward Island' },
  { value: 'Quebec', label: 'Quebec' },
  { value: 'Saskatchewan', label: 'Saskatchewan' },
  { value: 'Yukon', label: 'Yukon' }
];

export const INDUSTRIES = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Finance', label: 'Finance & Banking' },
  { value: 'Education', label: 'Education' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Retail', label: 'Retail & Consumer Goods' },
  { value: 'Construction', label: 'Construction' },
  { value: 'Transportation', label: 'Transportation & Logistics' },
  { value: 'Energy', label: 'Energy & Utilities' },
  { value: 'Real Estate', label: 'Real Estate' },
  { value: 'Media', label: 'Media & Communications' },
  { value: 'Government', label: 'Government & Public Sector' },
  { value: 'Non-Profit', label: 'Non-Profit' },
  { value: 'Hospitality', label: 'Hospitality & Tourism' },
  { value: 'Agriculture', label: 'Agriculture' },
  { value: 'Professional Services', label: 'Professional Services' },
  { value: 'Arts', label: 'Arts & Entertainment' },
  { value: 'Other', label: 'Other' }
];

export const JOB_CATEGORIES = [
  { value: 'Software Development', label: 'Software Development' },
  { value: 'Data Science', label: 'Data Science & Analytics' },
  { value: 'Product Management', label: 'Product Management' },
  { value: 'Design', label: 'Design & UX/UI' },
  { value: 'Marketing', label: 'Marketing & Advertising' },
  { value: 'Sales', label: 'Sales & Business Development' },
  { value: 'Customer Success', label: 'Customer Success & Support' },
  { value: 'Human Resources', label: 'Human Resources' },
  { value: 'Finance', label: 'Finance & Accounting' },
  { value: 'Operations', label: 'Operations & Supply Chain' },
  { value: 'Legal', label: 'Legal & Compliance' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Research', label: 'Research & Development' },
  { value: 'Quality Assurance', label: 'Quality Assurance' },
  { value: 'Project Management', label: 'Project Management' },
  { value: 'Consulting', label: 'Consulting' },
  { value: 'Administrative', label: 'Administrative & Clerical' },
  { value: 'Management', label: 'Management & Executive' },
  { value: 'Other', label: 'Other' }
];

export const EXPERIENCE_LEVELS = [
  { min: 0, max: 1, label: 'Entry Level (0-1 years)' },
  { min: 1, max: 3, label: 'Junior (1-3 years)' },
  { min: 3, max: 5, label: 'Mid-Level (3-5 years)' },
  { min: 5, max: 8, label: 'Senior (5-8 years)' },
  { min: 8, max: 15, label: 'Expert (8-15 years)' },
  { min: 15, max: 30, label: 'Executive (15+ years)' }
];

export const FIELD_PLACEHOLDERS = {
  title: 'e.g. Senior Software Engineer',
  description: 'Describe the role, responsibilities, and what makes this position exciting...',
  requirements: 'List the education, experience, skills, and qualifications needed...',
  city: 'e.g. Toronto',
  skills: 'Enter a skill (e.g. JavaScript, React, Node.js)',
  benefits: 'Enter a benefit (e.g. Health Insurance, Remote Work)',
  minSalary: '50000',
  maxSalary: '80000',
  minExperience: '0',
  maxExperience: '5'
};

export const FIELD_LABELS = {
  title: 'Job Title',
  company: 'Company',
  description: 'Job Description',
  requirements: 'Requirements',
  city: 'City',
  province: 'Province',
  country: 'Country',
  isRemote: 'This is a remote-friendly position',
  jobType: 'Job Type',
  industry: 'Industry',
  category: 'Category',
  applicationDeadline: 'Application Deadline',
  minSalary: 'Minimum Salary',
  maxSalary: 'Maximum Salary',
  currency: 'Currency',
  period: 'Period',
  minExperience: 'Minimum Years',
  maxExperience: 'Maximum Years',
  skills: 'Required Skills',
  benefits: 'Benefits & Perks',
  isFeatured: 'Featured Job',
  isUrgent: 'Urgent Hiring'
};

export const HELP_TEXT = {
  company: 'Company information is automatically filled from your profile',
  remote: 'Check if candidates can work remotely for this position',
  featured: 'Highlight this job for increased visibility',
  urgent: 'Mark as urgent to attract immediate applications',
  skills: 'Add relevant technical and soft skills required for this role',
  benefits: 'List compensation, perks, and benefits offered',
  deadline: 'Last date to accept applications for this position'
};

export const API_ENDPOINTS = {
  AI_BASE: '/api/employer/ai',
  AI_GENERATE_DESCRIPTION: '/api/employer/ai/generate-description',
  AI_GENERATE_REQUIREMENTS: '/api/employer/ai/generate-requirements',
  AI_SUGGEST_SKILLS: '/api/employer/ai/suggest-skills',
  AI_SUGGEST_SALARY: '/api/employer/ai/suggest-salary',
  AI_ANALYZE_CONTENT: '/api/employer/ai/analyze-content',
  AI_MATCHING_PREVIEW: '/api/employer/ai/matching-preview'
};

export const DEFAULT_FORM_VALUES = {
  title: '',
  description: '',
  requirements: '',
  company: '',
  companyName: '',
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
};

export const VALIDATION_LIMITS = {
  TITLE_MIN_LENGTH: 5,
  TITLE_MAX_LENGTH: 100,
  DESCRIPTION_MIN_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 5000,
  REQUIREMENTS_MIN_LENGTH: 20,
  REQUIREMENTS_MAX_LENGTH: 3000,
  MIN_SALARY: 0,
  MAX_SALARY: 10000000,
  MIN_EXPERIENCE: 0,
  MAX_EXPERIENCE: 50,
  MAX_SKILLS: 20,
  MAX_BENEFITS: 15,
  DAYS_AHEAD_MIN: 1,
  DAYS_AHEAD_MAX: 365
};