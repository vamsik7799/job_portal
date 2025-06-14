// src/pages/Signup.js
import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
//import { motion } from 'framer-motion';
import { useTheme,ThemeProvider } from '../components/common/ColorPalette';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Building,
  ArrowRight,
  Check,
  AlertCircle,
  Github,
  Briefcase,
  GraduationCap,
  MapPin
} from 'lucide-react';

// Step Components - Moved outside to prevent re-creation
const PersonalInfoStep = ({ 
  colors, 
  userType, 
  setUserType, 
  formData, 
  errors, 
  handleInputChange, 
  handleNext, 
  handleSocialSignup, 
  ssoLoading, 
  successMessage,
  getInputClassName,
  getInputWithIconClassName,
  getMessageColors
}) => (
  <div className="space-y-6">
    <div className="text-center">
      <h2 className="text-3xl font-bold" style={{ color: colors.text }}>Create Your Account</h2>
      <p className="mt-2" style={{ color: colors.gray600 }}>Let's start with your basic information</p>
    </div>

    {/* Success Message */}
    {successMessage && (
      <div 
        className="p-4 rounded-lg border"
        style={getMessageColors('success')}
      >
        {successMessage}
      </div>
    )}
    {/* Error Message */}
    {errors.submit && (
      <div 
        className="p-4 rounded-lg border"
        style={getMessageColors('error')}
      >
        {errors.submit}
      </div>
    )}

    {/* User Type Selector */}
    <div className="flex space-x-1 p-1 rounded-lg" style={{ backgroundColor: colors.gray100 }}>
      <button
        type="button"
        onClick={() => setUserType('jobseeker')}
        className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
          userType === 'jobseeker'
            ? 'bg-white shadow-sm transform scale-105'
            : 'hover:bg-white/50'
        }`}
        style={{ 
          color: userType === 'jobseeker' ? colors.primary : colors.gray600,
          backgroundColor: userType === 'jobseeker' ? colors.background : 'transparent'
        }}
      >
        <User className="h-4 w-4 mr-2" />
        Job Seeker
      </button>
      <button
        type="button"
        onClick={() => setUserType('employer')}
        className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
          userType === 'employer'
            ? 'bg-white shadow-sm transform scale-105'
            : 'hover:bg-white/50'
        }`}
        style={{ 
          color: userType === 'employer' ? colors.primary : colors.gray600,
          backgroundColor: userType === 'employer' ? colors.background : 'transparent'
        }}
      >
        <Building className="h-4 w-4 mr-2" />
        Employer
      </button>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div>
        <label htmlFor="firstName" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
          First Name *
        </label>
        <input
          id="firstName"
          name="firstName"
          type="text"
          value={formData.firstName || ''}
          onChange={handleInputChange}
          className={getInputClassName(errors.firstName)}
          placeholder="John"
          aria-describedby={errors.firstName ? 'firstName-error' : undefined}
          aria-invalid={errors.firstName ? 'true' : 'false'}
        />
        {errors.firstName && (
          <p id="firstName-error" className="mt-1 text-sm text-red-600">{errors.firstName}</p>
        )}
      </div>

      <div>
        <label htmlFor="lastName" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
          Last Name *
        </label>
        <input
          id="lastName"
          name="lastName"
          type="text"
          value={formData.lastName || ''}
          onChange={handleInputChange}
          className={getInputClassName(errors.lastName)}
          placeholder="Doe"
          aria-describedby={errors.lastName ? 'lastName-error' : undefined}
          aria-invalid={errors.lastName ? 'true' : 'false'}
        />
        {errors.lastName && (
          <p id="lastName-error" className="mt-1 text-sm text-red-600">{errors.lastName}</p>
        )}
      </div>
    </div>
    
    <div>
      <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
        Email Address *
      </label>
      <div className="relative">
        <Mail className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email || ''}
          onChange={handleInputChange}
          className={getInputWithIconClassName(errors.email)}
          placeholder="john.doe@example.com"
          aria-describedby={errors.email ? 'email-error' : undefined}
          aria-invalid={errors.email ? 'true' : 'false'}
        />
      </div>
      {errors.email && (
        <p id="email-error" className="mt-1 text-sm text-red-600 flex items-center">
          <AlertCircle className="h-4 w-4 mr-1" />
          {errors.email}
        </p>
      )}
    </div>
    
    <div>
      <label htmlFor="phone" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
        Phone Number *
      </label>
      <input
        id="phone"
        name="phone"
        type="tel"
        value={formData.phone || ''}
        onChange={handleInputChange}
        className={getInputClassName(errors.phone)}
        placeholder="+1 (555) 123-4567"
        aria-describedby={errors.phone ? 'phone-error' : undefined}
        aria-invalid={errors.phone ? 'true' : 'false'}
      />
      {errors.phone && (
        <p id="phone-error" className="mt-1 text-sm text-red-600">{errors.phone}</p>
      )}
    </div>
    
    <button
      type="button"
      onClick={handleNext}
      className="w-full flex items-center justify-center py-3 px-4 rounded-lg shadow-sm text-white font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-200"
      style={{ backgroundColor: colors.primary }}
    >
      Continue
      <ArrowRight className="ml-2 h-5 w-5" />
    </button>
    
    {/* Social Signup */}
    <div className="mt-6">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t" style={{ borderColor: colors.gray300 }} />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white" style={{ color: colors.gray500 }}>Or sign up with</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3">
        <button
          type="button"
          onClick={() => handleSocialSignup('google')}
          disabled={ssoLoading === 'google'}
          className="flex items-center justify-center px-4 py-3 border rounded-lg shadow-sm text-sm font-medium hover:shadow-md transition-all duration-200 disabled:opacity-50"
          style={{ 
            borderColor: colors.gray300,
            color: colors.gray700,
            backgroundColor: colors.background 
          }}
        >
          {ssoLoading === 'google' ? (
            <div className="animate-spin h-5 w-5 border-2 border-gray-300 border-t-red-500 rounded-full mr-2"></div>
          ) : (
            <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          )}
          {ssoLoading === 'google' ? 'Connecting to Google...' : 'Sign up with Google'}
        </button>
      </div>
      
      {/* Additional SSO options */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSocialSignup('github')}
          disabled={ssoLoading !== null}
          className="flex items-center justify-center px-4 py-3 border rounded-lg shadow-sm text-sm font-medium hover:shadow-md transition-all duration-200 disabled:opacity-50"
          style={{ 
            borderColor: colors.gray300,
            color: colors.gray700,
            backgroundColor: colors.background 
          }}
        >
          <Github className="h-5 w-5 mr-2" />
          GitHub
        </button>
        <button
          type="button"
          onClick={() => handleSocialSignup('linkedin')}
          disabled={ssoLoading !== null}
          className="flex items-center justify-center px-4 py-3 border rounded-lg shadow-sm text-sm font-medium hover:shadow-md transition-all duration-200 disabled:opacity-50"
          style={{ 
            borderColor: colors.gray300,
            color: colors.gray700,
            backgroundColor: colors.background 
          }}
        >
          <svg className="h-5 w-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          LinkedIn
        </button>
      </div>
    </div>
  </div>
);

const ProfessionalInfoStep = ({ 
  colors, 
  userType, 
  formData, 
  errors, 
  handleInputChange, 
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  handleNext,
  setCurrentStep,
  getInputWithIconClassName,
  getPasswordInputClassName
}) => (
  <div className="space-y-6">
    <div className="text-center">
      <h2 className="text-3xl font-bold" style={{ color: colors.text }}>Professional Details</h2>
      <p className="mt-2" style={{ color: colors.gray600 }}>
        {userType === 'employer' ? 'Tell us about your company' : 'Help us understand your career goals'}
      </p>
    </div>

    {/* Password Fields */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
          Password *
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password || ''}
            onChange={handleInputChange}
            className={getPasswordInputClassName(errors.password)}
            placeholder="Create a strong password"
            aria-describedby={errors.password ? 'password-error' : undefined}
            aria-invalid={errors.password ? 'true' : 'false'}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3.5 hover:opacity-70"
            style={{ color: colors.gray400 }}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && (
          <p id="password-error" className="mt-1 text-sm text-red-600">{errors.password}</p>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
          Confirm Password *
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={formData.confirmPassword || ''}
            onChange={handleInputChange}
            className={getPasswordInputClassName(errors.confirmPassword)}
            placeholder="Confirm your password"
            aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
            aria-invalid={errors.confirmPassword ? 'true' : 'false'}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-3.5 hover:opacity-70"
            style={{ color: colors.gray400 }}
            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
          >
            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p id="confirmPassword-error" className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
        )}
      </div>
    </div>

    {userType === 'employer' ? (
      <>
        <div>
          <label htmlFor="companyName" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
            Company Name *
          </label>
          <div className="relative">
            <Building className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
            <input
              id="companyName"
              name="companyName"
              type="text"
              value={formData.companyName || ''}
              onChange={handleInputChange}
              className={getInputWithIconClassName(errors.companyName)}
              placeholder="Your company name"
              aria-describedby={errors.companyName ? 'companyName-error' : undefined}
              aria-invalid={errors.companyName ? 'true' : 'false'}
            />
          </div>
          {errors.companyName && (
            <p id="companyName-error" className="mt-1 text-sm text-red-600">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label htmlFor="organization" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
            Organization *
          </label>
          <div className="relative">
            <Building className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
            <input
              id="organization"
              name="organization"
              type="text"
              value={formData.organization || ''}
              onChange={handleInputChange}
              className={getInputWithIconClassName(errors.organization)}
              placeholder="Department or organization unit"
              aria-describedby={errors.organization ? 'organization-error' : undefined}
              aria-invalid={errors.organization ? 'true' : 'false'}
            />
          </div>
          {errors.organization && (
            <p id="organization-error" className="mt-1 text-sm text-red-600">{errors.organization}</p>
          )}
        </div>
      </>
    ) : (
      <>
        <div>
          <label htmlFor="jobTitle" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
            Current/Desired Job Title *
          </label>
          <div className="relative">
            <Briefcase className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
            <input
              id="jobTitle"
              name="jobTitle"
              type="text"
              value={formData.jobTitle || ''}
              onChange={handleInputChange}
              className={getInputWithIconClassName(errors.jobTitle)}
              placeholder="e.g., Software Developer, Marketing Manager"
              aria-describedby={errors.jobTitle ? 'jobTitle-error' : undefined}
              aria-invalid={errors.jobTitle ? 'true' : 'false'}
            />
          </div>
          {errors.jobTitle && (
            <p id="jobTitle-error" className="mt-1 text-sm text-red-600">{errors.jobTitle}</p>
          )}
        </div>

        <div>
          <label htmlFor="experience" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
            Experience Level *
          </label>
          <div className="relative">
            <GraduationCap className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
            <select
              id="experience"
              name="experience"
              value={formData.experience || ''}
              onChange={handleInputChange}
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 appearance-none ${
                errors.experience ? 'border-red-500' : 'border-gray-300'
              }`}
              aria-describedby={errors.experience ? 'experience-error' : undefined}
              aria-invalid={errors.experience ? 'true' : 'false'}
            >
              <option value="">Select experience level</option>
              <option value="entry">Entry Level (0-2 years)</option>
              <option value="mid">Mid Level (2-5 years)</option>
              <option value="senior">Senior Level (5-10 years)</option>
              <option value="executive">Executive (10+ years)</option>
            </select>
          </div>
          {errors.experience && (
            <p id="experience-error" className="mt-1 text-sm text-red-600">{errors.experience}</p>
          )}
        </div>
      </>
    )}

    <div>
      <label htmlFor="location" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
        Location
      </label>
      <div className="relative">
        <MapPin className="absolute left-3 top-3.5 h-5 w-5" style={{ color: colors.gray400 }} />
        <input
          id="location"
          name="location"
          type="text"
          value={formData.location || ''}
          onChange={handleInputChange}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          placeholder="City, State/Country"
        />
      </div>
    </div>

    <div className="flex space-x-4">
      <button
        type="button"
        onClick={() => setCurrentStep(1)}
        className="flex-1 py-3 px-4 rounded-lg border font-medium hover:shadow-md transition-all duration-200"
        style={{ 
          borderColor: colors.gray300,
          color: colors.gray700,
          backgroundColor: colors.background 
        }}
      >
        Back
      </button>
      <button
        type="button"
        onClick={handleNext}
        className="flex-1 py-3 px-4 rounded-lg shadow-sm text-white font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-200"
        style={{ backgroundColor: colors.primary }}
      >
        Continue
        <ArrowRight className="ml-2 h-5 w-5 inline" />
      </button>
    </div>
  </div>
);

const FinalStep = ({ 
  colors, 
  userType, 
  formData, 
  errors, 
  handleInputChange, 
  isLoading,
  setCurrentStep
}) => (
  <div className="space-y-6">
    <div className="text-center">
      <h2 className="text-3xl font-bold" style={{ color: colors.text }}>Almost Done!</h2>
      <p className="mt-2" style={{ color: colors.gray600 }}>Just a few more details to complete your registration</p>
    </div>

    {userType === 'jobseeker' && (
      <div>
        <label htmlFor="skills" className="block text-sm font-medium mb-2" style={{ color: colors.gray700 }}>
          Key Skills (Optional)
        </label>
        <textarea
          id="skills"
          name="skills"
          value={formData.skills || ''}
          onChange={handleInputChange}
          rows="3"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          placeholder="e.g., JavaScript, React, Project Management, Marketing"
        />
        <p className="mt-1 text-xs" style={{ color: colors.gray500 }}>
          Separate skills with commas. This helps us match you with relevant opportunities.
        </p>
      </div>
    )}

    <div className="space-y-4">
      <label className="flex items-start space-x-3">
        <input
          type="checkbox"
          name="agreeToTerms"
          checked={formData.agreeToTerms}
          onChange={handleInputChange}
          className={`mt-0.5 rounded border-gray-300 focus:ring-2 ${
            errors.agreeToTerms ? 'border-red-500' : ''
          }`}
          style={{ accentColor: colors.primary }}
          aria-describedby={errors.agreeToTerms ? 'agreeToTerms-error' : undefined}
          aria-invalid={errors.agreeToTerms ? 'true' : 'false'}
        />
        <span className="text-sm" style={{ color: colors.gray700 }}>
          I agree to the{' '}
          <a href="#" className="font-medium hover:underline" style={{ color: colors.primary }}>
            Terms of Service
          </a>
          {' '}and{' '}
          <a href="#" className="font-medium hover:underline" style={{ color: colors.primary }}>
            Privacy Policy
          </a>
        </span>
      </label>
      {errors.agreeToTerms && (
        <p id="agreeToTerms-error" className="text-sm text-red-600">{errors.agreeToTerms}</p>
      )}

      <label className="flex items-start space-x-3">
        <input
          type="checkbox"
          name="newsletterSubscribe"
          checked={formData.newsletterSubscribe}
          onChange={handleInputChange}
          className="mt-0.5 rounded border-gray-300"
          style={{ accentColor: colors.primary }}
        />
        <span className="text-sm" style={{ color: colors.gray700 }}>
          Subscribe to our newsletter for job alerts and career tips
        </span>
      </label>
    </div>

    <div className="flex space-x-4">
      <button
        type="button"
        onClick={() => setCurrentStep(2)}
        className="flex-1 py-3 px-4 rounded-lg border font-medium hover:shadow-md transition-all duration-200"
        style={{ 
          borderColor: colors.gray300,
          color: colors.gray700,
          backgroundColor: colors.background 
        }}
      >
        Back
      </button>
      <button
        type="submit"
        disabled={isLoading}
        className="flex-1 flex items-center justify-center py-3 px-4 rounded-lg shadow-sm text-white font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        style={{ backgroundColor: colors.primary }}
      >
        {isLoading ? (
          <div className="flex items-center">
            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
            Creating Account...
          </div>
        ) : (
          <>
            Create Account
            <Check className="ml-2 h-5 w-5" />
          </>
        )}
      </button>
    </div>
  </div>
);

const Signup = () => {
  const { colors } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [userType, setUserType] = useState('jobseeker');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    organization: '', // New field for employers
    jobTitle: '',
    experience: '',
    skills: '',
    location: '',
    agreeToTerms: false,
    newsletterSubscribe: true
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Navigation functions
  const navigateToLogin = () => { window.location.href = '/login'; };
  const navigateToDashboard = () => { window.location.href = '/dashboard'; };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Invalid email format';
      }
      if (!formData.phone.trim()) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s|-|\(|\)/g, ''))) {
        newErrors.phone = 'Invalid phone number format';
      }
    }
    
    if (step === 2) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
        newErrors.password = 'Password must contain uppercase, lowercase, and number';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
      
      if (userType === 'employer') {
        if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required';
        if (!formData.organization.trim()) newErrors.organization = 'Organization is required';
      } else {
        if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Current/desired job title is required';
        if (!formData.experience) newErrors.experience = 'Experience level is required';
      }
    }
    
    if (step === 3) {
      if (!formData.agreeToTerms) {
        newErrors.agreeToTerms = 'You must agree to the terms and conditions';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;
    
    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');
    
    try {
      const response = await fetch('http://localhost:3001/api/save-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...formData, 
          userType,
          provider: 'email' 
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setSuccessMessage('Registration successful! Redirecting to dashboard...');
        setTimeout(() => window.location.href = '/signup', 1500);
      } else {
        setErrors({ submit: data.message || 'Registration failed' });
      }
    } catch (error) {
      // Demo fallback - remove in production
      if (formData.email && formData.password) {
        const demoUser = {
          id: Date.now(),
          email: formData.email,
          name: `${formData.firstName} ${formData.lastName}`,
          role: userType,
          provider: 'email'
        };
        
        localStorage.setItem('authToken', `demo-token-${Date.now()}`);
        localStorage.setItem('user', JSON.stringify(demoUser));
        setSuccessMessage('Registration successful! (Demo mode) Redirecting...');
        setTimeout(() => window.location.href = '/signup', 5000);
      } else {
        setErrors({ submit: 'Registration failed. Please check your details or start the backend server.' });
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  
  // Google SSO Integration (matching your login pattern)
  const googleSignup = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setSsoLoading('google');
      try {
        const res = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });
        
        const profile = res.data;
        
        // Auto-fill form data from Google profile
        setFormData(prev => ({
          ...prev,
          email: profile.email,
          firstName: profile.given_name || '',
          lastName: profile.family_name || '',
        }));
        
        // Try to register via backend
        try {
          const response = await fetch('http://localhost:3001/api/auth/google-register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              googleToken: tokenResponse.access_token,
              userType,
              profile: profile
            })
          });
          
          const data = await response.json();
          
          if (data.success) {
            localStorage.setItem('authToken', data.token || tokenResponse.access_token);
            localStorage.setItem('user', JSON.stringify(data.user));
            setSuccessMessage('Google registration successful! Redirecting...');
            setTimeout(() => window.location.href = '/dashboard', 1500);
          } else {
            // Move to step 2 with pre-filled data
            setCurrentStep(2);
            setSuccessMessage('Google account connected! Please complete your registration.');
          }
        } catch {
          // Demo fallback
          localStorage.setItem('authToken', tokenResponse.access_token);
          localStorage.setItem('user', JSON.stringify({
            email: profile.email,
            name: profile.name,
            picture: profile.picture,
            provider: 'google',
            role: userType
          }));
          setSuccessMessage('Google registration successful! (Demo mode) Redirecting...');
          setTimeout(() => window.location.href = '/dashboard', 1500);
        }
      } catch (err) {
        setErrors({ submit: 'Failed to fetch Google user info' });
      } finally {
        setSsoLoading(null);
      }
    },
    onError: () => {
      setErrors({ submit: 'Google registration failed. Please try again.' });
      setSsoLoading(null);
    },
  });
  
  const handleSocialSignup = async (provider) => {
    setSsoLoading(provider);
    setErrors({});
    
    try {
      if (provider === 'google') {
        googleSignup();
        return; // Google login will handle the loading state
      } else if (provider === 'github') {
        // GitHub SSO implementation - placeholder
        console.log('GitHub SSO not implemented yet');
        setErrors({ submit: 'GitHub registration coming soon!' });
      } else if (provider === 'linkedin') {
        // LinkedIn SSO implementation - placeholder  
        console.log('LinkedIn SSO not implemented yet');
        setErrors({ submit: 'LinkedIn registration coming soon!' });
      }
    } catch (error) {
      console.error(`${provider} SSO failed:`, error);
      setErrors({ submit: `Failed to sign up with ${provider}. Please try again.` });
    } finally {
      if (provider !== 'google') {
        setSsoLoading(null);
      }
    }
  };
 
  // Get dynamic colors with fallbacks
  const getMessageColors = (type) => {
    if (type === 'success') {
      return {
        backgroundColor: colors.successBg || '#dcfce7',
        borderColor: colors.success || '#10b981',
        color: colors.success || '#10b981'
      };
    } else {
      return {
        backgroundColor: colors.errorBg || '#fef2f2',
        borderColor: colors.error || '#ef4444',
        color: colors.error || '#ef4444'
      };
    }
  };

  // Common input className with focus states
  const getInputClassName = (hasError) => {
    return `w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-colors ${
      hasError ? 'border-red-500' : 'border-gray-300'
    }`;
  };

  const getInputWithIconClassName = (hasError) => {
    return `w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-colors ${
      hasError ? 'border-red-500' : 'border-gray-300'
    }`;
  };

  const getPasswordInputClassName = (hasError) => {
    return `w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-colors ${
      hasError ? 'border-red-500' : 'border-gray-300'
    }`;
  };



  // Render current step content
  const renderStepContent = () => {
    const stepProps = {
      colors,
      userType,
      setUserType,
      formData,
      errors,
      handleInputChange,
      ssoLoading,
      successMessage,
      getInputClassName,
      getInputWithIconClassName,
      getPasswordInputClassName,
      getMessageColors,
      handleSocialSignup
    };

    switch(currentStep) {
      case 1:
        return (
          <PersonalInfoStep 
            {...stepProps}
            handleNext={handleNext}
          />
        );
      case 2:
        return (
          <ProfessionalInfoStep 
            {...stepProps}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            showConfirmPassword={showConfirmPassword}
            setShowConfirmPassword={setShowConfirmPassword}
            handleNext={handleNext}
            setCurrentStep={setCurrentStep}
          />
        );
      case 3:
        return (
          <FinalStep 
            {...stepProps}
            isLoading={isLoading}
            setCurrentStep={setCurrentStep}
          />
        );
      default:
        return (
          <PersonalInfoStep 
            {...stepProps}
            handleNext={handleNext}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8" style={{ backgroundColor: colors.gray50 }}>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Progress Indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 ${
                    step <= currentStep 
                      ? 'text-white transform scale-110' 
                      : 'border-2'
                  }`}
                  style={{
                    backgroundColor: step <= currentStep ? colors.primary : 'transparent',
                    borderColor: step <= currentStep ? colors.primary : colors.gray300,
                    color: step <= currentStep ? 'white' : colors.gray400
                  }}
                >
                  {step < currentStep ? <Check className="h-4 w-4" /> : step}
                </div>
                {step < 3 && (
                  <div 
                    className="w-16 h-0.5 ml-4 transition-colors duration-200"
                    style={{ 
                      backgroundColor: step < currentStep ? colors.primary : colors.gray300 
                    }}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: colors.gray500 }}>
            <span>Personal</span>
            <span>Professional</span>
            <span>Complete</span>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-xl sm:px-10">
          <form onSubmit={handleSubmit} key={currentStep}>
            {renderStepContent()}
          </form>

          {/* Login Link */}
          <div className="text-center mt-6">
            <span className="text-sm" style={{ color: colors.gray600 }}>
              Already have an account?{' '}
            </span>
            <button
              type="button"
              onClick={navigateToLogin}
              className="text-sm font-medium hover:underline"
              style={{ color: colors.primary }}
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;