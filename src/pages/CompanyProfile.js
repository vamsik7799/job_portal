import React, { useState, useEffect, useCallback } from 'react';
import {
  Building, Save, Edit, Trash2, Plus, X, Upload, Download, 
  CheckCircle, AlertCircle, Info, RefreshCw, FileText,
  Mail, Phone, Globe, MapPin, Linkedin, Twitter, Facebook,
  Award, Users, Calendar, DollarSign, Settings, Star
} from 'lucide-react';
import { useTheme,ThemeProvider } from '../components/common/ColorPalette';

// Configuration
const FORM_CONFIG = {
  autoSaveDelay: 2000,
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
};

// Options for dropdowns
const INDUSTRY_OPTIONS = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'Retail',
  'Manufacturing', 'Consulting', 'Media & Entertainment', 'Real Estate',
  'Transportation', 'Energy', 'Non-Profit', 'Government', 'Other'
];

const SIZE_OPTIONS = [
  '1-10 employees', '11-50 employees', '51-200 employees', 
  '201-500 employees', '501-1000 employees', '1001-5000 employees', '5000+ employees'
];

const BENEFIT_OPTIONS = [
  { id: 'health_insurance', label: 'Health Insurance' },
  { id: 'dental_coverage', label: 'Dental Coverage' },
  { id: 'vision_coverage', label: 'Vision Coverage' },
  { id: 'retirement_401k', label: '401(k) / Retirement Plan' },
  { id: 'paid_time_off', label: 'Paid Time Off' },
  { id: 'remote_work', label: 'Remote Work Options' },
  { id: 'flexible_hours', label: 'Flexible Hours' },
  { id: 'professional_development', label: 'Professional Development' },
  { id: 'gym_membership', label: 'Gym Membership' },
  { id: 'free_meals', label: 'Free Meals/Snacks' },
  { id: 'commuter_benefits', label: 'Commuter Benefits' },
  { id: 'stock_options', label: 'Stock Options/Equity' },
  { id: 'maternity_paternity', label: 'Maternity/Paternity Leave' },
  { id: 'life_insurance', label: 'Life Insurance' },
  { id: 'disability_insurance', label: 'Disability Insurance' }
];

// CRUD Operations Hook
const useCompanyProfileCRUD = () => {
  const [profiles, setProfiles] = useState([]);

  // Load all profiles from localStorage
  const loadProfiles = useCallback(() => {
    try {
      const saved = localStorage.getItem('companyProfiles');
      const parsedProfiles = saved ? JSON.parse(saved) : [];
      setProfiles(parsedProfiles);
      return parsedProfiles;
    } catch (error) {
      console.error('Error loading profiles:', error);
      return [];
    }
  }, []);

  // Save profile (Create/Update)
  const saveProfile = useCallback(async (profileData) => {
    try {
      const timestamp = new Date().toISOString();
      const profile = {
        ...profileData,
        id: profileData.id || `profile_${Date.now()}`,
        createdAt: profileData.createdAt || timestamp,
        updatedAt: timestamp
      };

      const existingProfiles = JSON.parse(localStorage.getItem('companyProfiles') || '[]');
      const profileIndex = existingProfiles.findIndex(p => p.id === profile.id);

      if (profileIndex >= 0) {
        existingProfiles[profileIndex] = profile;
      } else {
        existingProfiles.push(profile);
      }

      localStorage.setItem('companyProfiles', JSON.stringify(existingProfiles));
      setProfiles(existingProfiles);

      return { success: true, data: profile };
    } catch (error) {
      console.error('Error saving profile:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Delete profile
  const deleteProfile = useCallback(async (profileId) => {
    try {
      const existingProfiles = JSON.parse(localStorage.getItem('companyProfiles') || '[]');
      const updatedProfiles = existingProfiles.filter(p => p.id !== profileId);
      
      localStorage.setItem('companyProfiles', JSON.stringify(updatedProfiles));
      setProfiles(updatedProfiles);

      return { success: true };
    } catch (error) {
      console.error('Error deleting profile:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Get single profile
  const getProfile = useCallback((profileId) => {
    const existingProfiles = JSON.parse(localStorage.getItem('companyProfiles') || '[]');
    return existingProfiles.find(p => p.id === profileId);
  }, []);

  return { profiles, loadProfiles, saveProfile, deleteProfile, getProfile };
};

// Main Component
const CompanyProfile = () => {
  const { colors } = useTheme();
  const { profiles, loadProfiles, saveProfile, deleteProfile, getProfile } = useCompanyProfileCRUD();

  // Form state
  const [formData, setFormData] = useState({
    id: null,
    companyName: '',
    industry: '',
    companySize: '',
    foundedYear: '',
    headquarters: '',
    description: '',
    website: '',
    contactEmail: '',
    contactPhone: '',
    businessAddress: '',
    linkedinUrl: '',
    twitterUrl: '',
    facebookUrl: '',
    benefits: [],
    mission: '',
    vision: '',
    values: '',
    logoUrl: '',
    coverImageUrl: ''
  });

  // UI state
  const [currentView, setCurrentView] = useState('form'); // 'form' or 'list'
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [errors, setErrors] = useState({});

  // Load profiles on mount
  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // Auto-save
  useEffect(() => {
    if (!editingId || !formData.companyName.trim()) return;

    const timer = setTimeout(() => {
      handleSave(true);
    }, FORM_CONFIG.autoSaveDelay);

    return () => clearTimeout(timer);
  }, [formData, editingId]);

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required';
    if (!formData.industry) newErrors.industry = 'Industry is required';
    if (!formData.companySize) newErrors.companySize = 'Company size is required';
    if (!formData.headquarters.trim()) newErrors.headquarters = 'Headquarters is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.description.length < 50) newErrors.description = 'Description must be at least 50 characters';
    if (formData.website && !formData.website.match(/^https?:\/\/.+/)) {
      newErrors.website = 'Website must start with http:// or https://';
    }
    if (formData.contactEmail && !formData.contactEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.contactEmail = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Event handlers
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleBenefitToggle = (benefitId) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.includes(benefitId)
        ? prev.benefits.filter(b => b !== benefitId)
        : [...prev.benefits, benefitId]
    }));
  };

  const handleSave = async (isAutoSave = false) => {
    if (!isAutoSave && !validateForm()) {
      setMessage({ type: 'error', text: 'Please fix validation errors before saving' });
      return;
    }

    setIsSaving(true);
    const result = await saveProfile(formData);

    if (result.success) {
      setFormData(result.data);
      setEditingId(result.data.id);
      setMessage({ 
        type: 'success', 
        text: isAutoSave ? 'Auto-saved' : 'Company profile saved successfully!' 
      });
    } else {
      setMessage({ type: 'error', text: result.error || 'Failed to save profile' });
    }

    setIsSaving(false);
    if (!isAutoSave) {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  // ENHANCED: Load profile with confirmation
  const handleLoad = (profileId) => {
    // Check if there are unsaved changes
    if (editingId && formData.companyName.trim()) {
      const confirmEdit = window.confirm(
        'UNSAVED CHANGES DETECTED\n\nYou have unsaved changes in the current profile. Loading another profile will discard these changes.\n\nDo you want to continue and lose your unsaved changes?'
      );
      if (!confirmEdit) {
        return;
      }
    }

    const profile = getProfile(profileId);
    if (profile) {
      const confirmLoad = window.confirm(
        `LOAD PROFILE FOR EDITING\n\nProfile: "${profile.companyName}"\nIndustry: ${profile.industry}\nLast Updated: ${new Date(profile.updatedAt).toLocaleDateString()}\n\nThis will replace the current form data. Continue?`
      );
      
      if (!confirmLoad) {
        return;
      }

      setFormData(profile);
      setEditingId(profile.id);
      setCurrentView('form');
      setMessage({ type: 'info', text: `Profile "${profile.companyName}" loaded for editing. Auto-save is now active.` });
    }
  };

  // ENHANCED: Delete with triple confirmation
  const handleDelete = async (profileId) => {
    const profile = getProfile(profileId);
    if (!profile) {
      setMessage({ type: 'error', text: 'Profile not found' });
      return;
    }

    // First confirmation
    const firstConfirm = window.confirm(
      `DELETE COMPANY PROFILE\n\nYou are about to delete:\n\nCompany: ${profile.companyName}\nIndustry: ${profile.industry}\nCreated: ${new Date(profile.createdAt).toLocaleDateString()}\n\n⚠️ This action cannot be undone!\n\nDo you want to continue?`
    );
    
    if (!firstConfirm) {
      return;
    }

    // Second confirmation for safety
    const secondConfirm = window.confirm(
      `FINAL WARNING \n\nYou are about to PERMANENTLY delete the company profile for "${profile.companyName}".\n\nAll profile data including:\n• Company information\n• Contact details\n• Benefits selection\n• Culture information\n\nWill be lost forever!\n\nAre you absolutely sure?`
    );

    if (!secondConfirm) {
      return;
    }

    // Third confirmation requiring text input
    const deleteConfirmation = window.prompt(
      `SECURITY CONFIRMATION\n\nTo permanently delete "${profile.companyName}", please type exactly:\n\nDELETE ${profile.companyName.toUpperCase()}\n\n(This prevents accidental deletions)`
    );

    const expectedText = `DELETE ${profile.companyName.toUpperCase()}`;
    if (deleteConfirmation !== expectedText) {
      setMessage({ 
        type: 'info', 
        text: 'Profile deletion cancelled - security confirmation text did not match exactly' 
      });
      return;
    }

    const result = await deleteProfile(profileId);
    if (result.success) {
      if (editingId === profileId) {
        handleNew();
      }
      setMessage({ type: 'success', text: `Company profile "${profile.companyName}" has been permanently deleted` });
    } else {
      setMessage({ type: 'error', text: result.error || 'Failed to delete profile' });
    }
  };

  // ENHANCED: Post job with confirmation
  const handlePostJob = () => {
    if (!editingId || !formData.companyName.trim()) {
      setMessage({ type: 'error', text: 'Please save your company profile before posting jobs' });
      return;
    }

    const confirmPostJob = window.confirm(
      `POST NEW JOB\n\nCompany: ${formData.companyName}\nIndustry: ${formData.industry}\nLocation: ${formData.headquarters}\n\nThis will redirect you to the job posting form with your company information pre-filled.\n\nContinue to post a new job?`
    );

    if (confirmPostJob) {
      setMessage({ 
        type: 'success', 
        text: `Preparing job posting form for ${formData.companyName}...` 
      });
      
      // Simulate redirect (you would use router.push or window.location in real app)
      setTimeout(() => {
        setMessage({ 
          type: 'info', 
          text: 'Job posting feature will be available once the job posting page is implemented' 
        });
      }, 2000);
    }
  };

  // ENHANCED: New profile with confirmation
  const handleNew = () => {
    // Check if there are unsaved changes
    if (editingId && formData.companyName.trim()) {
      const confirmNew = window.confirm(
        'CREATE NEW PROFILE\n\nYou have unsaved changes in the current profile. Creating a new profile will discard these changes.\n\nDo you want to continue and lose your unsaved changes?'
      );
      if (!confirmNew) {
        return;
      }
    }

    setFormData({
      id: null,
      companyName: '',
      industry: '',
      companySize: '',
      foundedYear: '',
      headquarters: '',
      description: '',
      website: '',
      contactEmail: '',
      contactPhone: '',
      businessAddress: '',
      linkedinUrl: '',
      twitterUrl: '',
      facebookUrl: '',
      benefits: [],
      mission: '',
      vision: '',
      values: '',
      logoUrl: '',
      coverImageUrl: ''
    });
    setEditingId(null);
    setErrors({});
    setMessage({ type: 'info', text: 'New profile form ready. Fill in your company details and save when ready.' });
    setCurrentView('form');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(formData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `company-profile-${formData.companyName.replace(/\s+/g, '-').toLowerCase() || 'untitled'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // ENHANCED: View change with confirmation
  const handleViewChange = (newView) => {
    // Check if there are unsaved changes when leaving form view
    if (currentView === 'form' && newView === 'list' && editingId && formData.companyName.trim()) {
      const confirmViewChange = window.confirm(
        'UNSAVED CHANGES\n\nYou have unsaved changes in the current profile. Switching to the profiles list will not save these changes.\n\nDo you want to continue without saving?'
      );
      if (!confirmViewChange) {
        return;
      }
    }
    
    setCurrentView(newView);
    if (newView === 'list') {
      loadProfiles(); // Refresh the list
    }
  };

  // Render form input with error handling
  const renderInput = (field, label, type = 'text', placeholder = '', required = false, rows = null) => {
    const InputComponent = rows ? 'textarea' : 'input';
    
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
          {label} {required && <span style={{ color: colors.error }}>*</span>}
        </label>
        <InputComponent
          type={rows ? undefined : type}
          value={formData[field] || ''}
          onChange={(e) => handleInputChange(field, e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            errors[field] ? 'border-red-500' : ''
          } ${rows ? 'resize-vertical' : ''}`}
          style={{ 
            backgroundColor: colors.background, 
            borderColor: errors[field] ? colors.error : colors.gray300,
            color: colors.text
          }}
        />
        {errors[field] && (
          <p className="text-sm mt-1" style={{ color: colors.error }}>
            {errors[field]}
          </p>
        )}
      </div>
    );
  };

  const renderSelect = (field, label, options, required = false) => (
    <div className="mb-4">
      <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
        {label} {required && <span style={{ color: colors.error }}>*</span>}
      </label>
      <select
        value={formData[field] || ''}
        onChange={(e) => handleInputChange(field, e.target.value)}
        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
          errors[field] ? 'border-red-500' : ''
        }`}
        style={{ 
          backgroundColor: colors.background, 
          borderColor: errors[field] ? colors.error : colors.gray300,
          color: colors.text
        }}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      {errors[field] && (
        <p className="text-sm mt-1" style={{ color: colors.error }}>
          {errors[field]}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.gray50 }}>
      {/* Header */}
      <div className="bg-white border-b" style={{ borderColor: colors.gray200 }}>
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3" style={{ color: colors.text }}>
                Company Profile
                {editingId && (
                  <span className="text-sm px-3 py-1 rounded-full font-medium flex items-center gap-2"
                        style={{ backgroundColor: `${colors.warning}20`, color: colors.warning }}>
                    <Edit className="h-3 w-3" />
                    Editing: {formData.companyName || 'Untitled'}
                  </span>
                )}
              </h1>
              <p className="mt-1" style={{ color: colors.gray600 }}>
                Create and manage your company profile information
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleViewChange('list')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'list' ? 'text-white' : 'border'
                }`}
                style={{
                  backgroundColor: currentView === 'list' ? colors.primary : 'transparent',
                  color: currentView === 'list' ? 'white' : colors.gray700,
                  borderColor: currentView === 'list' ? colors.primary : colors.gray300
                }}
              >
                <FileText className="h-4 w-4" />
                Saved Profiles ({profiles.length})
              </button>
              
              <button
                onClick={handleNew}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors"
                style={{ backgroundColor: colors.primary, color: 'white' }}
              >
                <Plus className="h-4 w-4" />
                New Profile
              </button>
            </div>
          </div>
          
          {/* Message Display */}
          {message && (
            <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
              message.type === 'success' ? 'bg-green-50 text-green-700' :
              message.type === 'error' ? 'bg-red-50 text-red-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> :
               message.type === 'error' ? <AlertCircle className="h-4 w-4" /> :
               <Info className="h-4 w-4" />}
              {message.text}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Form View */}
        {currentView === 'form' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-3">
              {/* Basic Company Information */}
              <div className="p-6 rounded-lg border mb-6" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                  <Building className="h-5 w-5" style={{ color: colors.primary }} />
                  Basic Company Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    {renderInput('companyName', 'Company Name', 'text', 'Enter your company name', true)}
                  </div>
                  
                  {renderSelect('industry', 'Industry', INDUSTRY_OPTIONS, true)}
                  {renderSelect('companySize', 'Company Size', SIZE_OPTIONS, true)}
                  
                  {renderInput('foundedYear', 'Founded Year', 'number', '2020')}
                  {renderInput('headquarters', 'Headquarters Location', 'text', 'City, State/Province, Country', true)}
                  
                  <div className="md:col-span-2">
                    {renderInput('description', 'Company Description', 'text', 'Describe your company, mission, and what makes you unique (minimum 50 characters)', true, 5)}
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="p-6 rounded-lg border mb-6" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                  <Mail className="h-5 w-5" style={{ color: colors.primary }} />
                  Contact Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderInput('website', 'Website', 'url', 'https://yourcompany.com')}
                  {renderInput('contactEmail', 'Contact Email', 'email', 'contact@yourcompany.com')}
                  {renderInput('contactPhone', 'Contact Phone', 'tel', '+1 (555) 123-4567')}
                  
                  <div className="md:col-span-2">
                    {renderInput('businessAddress', 'Business Address', 'text', 'Full business address including postal code', false, 3)}
                  </div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="p-6 rounded-lg border mb-6" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                  <Globe className="h-5 w-5" style={{ color: colors.primary }} />
                  Social Media Links
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Linkedin className="h-5 w-5 flex-shrink-0" style={{ color: '#0077B5' }} />
                    {renderInput('linkedinUrl', 'LinkedIn Company Page', 'url', 'https://linkedin.com/company/yourcompany')}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Twitter className="h-5 w-5 flex-shrink-0" style={{ color: '#1DA1F2' }} />
                    {renderInput('twitterUrl', 'Twitter Profile', 'url', 'https://twitter.com/yourcompany')}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Facebook className="h-5 w-5 flex-shrink-0" style={{ color: '#1877F2' }} />
                    {renderInput('facebookUrl', 'Facebook Page', 'url', 'https://facebook.com/yourcompany')}
                  </div>
                </div>
              </div>

              {/* Benefits & Perks */}
              <div className="p-6 rounded-lg border mb-6" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                  <Award className="h-5 w-5" style={{ color: colors.primary }} />
                  Benefits & Perks
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {BENEFIT_OPTIONS.map((benefit) => (
                    <label key={benefit.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                           style={{ borderColor: colors.gray200 }}>
                      <input
                        type="checkbox"
                        checked={formData.benefits.includes(benefit.id)}
                        onChange={() => handleBenefitToggle(benefit.id)}
                        className="rounded"
                        style={{ accentColor: colors.primary }}
                      />
                      <span className="text-sm" style={{ color: colors.text }}>{benefit.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Company Culture */}
              <div className="p-6 rounded-lg border mb-6" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                  <Users className="h-5 w-5" style={{ color: colors.primary }} />
                  Company Culture
                </h3>
                
                <div className="space-y-4">
                  {renderInput('mission', 'Mission Statement', 'text', 'Our mission statement and purpose...', false, 3)}
                  {renderInput('vision', 'Vision Statement', 'text', 'Our vision for the future...', false, 3)}
                  {renderInput('values', 'Core Values', 'text', 'Our core values and principles...', false, 4)}
                </div>
              </div>

              {/* Image URLs */}
              <div className="p-6 rounded-lg border mb-6" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                  <Upload className="h-5 w-5" style={{ color: colors.primary }} />
                  Company Images
                </h3>
                
                <div className="space-y-4">
                  {renderInput('logoUrl', 'Company Logo URL', 'url', 'https://example.com/logo.png')}
                  {renderInput('coverImageUrl', 'Cover Image URL', 'url', 'https://example.com/cover.jpg')}
                  
                  <div className="text-sm p-3 rounded-lg" style={{ backgroundColor: colors.gray50, color: colors.gray600 }}>
                    <p><strong>Tip:</strong> Upload your images to a service like Imgur, Google Drive, or Dropbox and paste the direct image URLs here.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Action Buttons */}
              <div className="p-6 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="font-bold mb-4" style={{ color: colors.text }}>Actions</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => handleSave(false)}
                    disabled={isSaving}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50"
                    style={{ backgroundColor: colors.primary, color: 'white' }}
                  >
                    {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isSaving ? 'Saving...' : 'Save Profile'}
                  </button>
                  
                  {editingId && (
                    <button
                      onClick={handlePostJob}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors"
                      style={{ backgroundColor: colors.success, color: 'white' }}
                    >
                      <Plus className="h-4 w-4" />
                      Post New Job
                    </button>
                  )}
                  
                  <button
                    onClick={handleNew}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 border rounded-lg font-medium transition-colors hover:bg-gray-50"
                    style={{ borderColor: colors.gray300, color: colors.gray700 }}
                  >
                    <Plus className="h-4 w-4" />
                    New Profile
                  </button>
                  
                  {formData.companyName && (
                    <button
                      onClick={handleExport}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 border rounded-lg font-medium transition-colors hover:bg-gray-50"
                      style={{ borderColor: colors.gray300, color: colors.gray700 }}
                    >
                      <Download className="h-4 w-4" />
                      Export JSON
                    </button>
                  )}
                </div>
                
                {editingId && (
                  <div className="mt-4 pt-4 border-t space-y-3" style={{ borderColor: colors.gray200 }}>
                    <button
                      onClick={() => handleDelete(editingId)}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 border rounded-lg font-medium transition-colors hover:bg-red-50"
                      style={{ borderColor: colors.error, color: colors.error }}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete Profile
                    </button>
                  </div>
                )}
              </div>

              {/* Profile Status */}
              {editingId && (
                <div className="p-6 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                  <h3 className="font-bold mb-4" style={{ color: colors.text }}>Profile Status</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span style={{ color: colors.gray600 }}>Status:</span>
                      <span className="flex items-center gap-1" style={{ color: colors.success }}>
                        <CheckCircle className="h-3 w-3" />
                        Saved
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: colors.gray600 }}>Profile ID:</span>
                      <span style={{ color: colors.text, fontSize: '11px' }}>{editingId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: colors.gray600 }}>Auto-save:</span>
                      <span className="flex items-center gap-1" style={{ color: colors.primary }}>
                        <RefreshCw className="h-3 w-3" />
                        Active
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: `${colors.warning}20` }}>
                    <p className="text-xs" style={{ color: colors.warning }}>
                      Editing Mode Active: Changes are auto-saved every 2 seconds. Make sure to complete your edits before navigating away.
                    </p>
                  </div>
                </div>
              )}

              {/* Form Help */}
              <div className="p-6 rounded-lg border" style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                <h3 className="font-bold mb-4" style={{ color: colors.text }}>Help & Tips</h3>
                <div className="space-y-3 text-sm" style={{ color: colors.gray600 }}>
                  <p>• Fill out all required fields marked with *</p>
                  <p>• Company description should be at least 50 characters</p>
                  <p>• Use valid URLs for website and social media links</p>
                  <p>• Select relevant benefits that you offer employees</p>
                  <p>• Auto-save occurs every 2 seconds while editing</p>
                  <p>• Export your data as JSON for backup</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Saved Profiles List View */}
        {currentView === 'list' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold" style={{ color: colors.text }}>
                Saved Company Profiles
              </h2>
              <button
                onClick={handleNew}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors"
                style={{ backgroundColor: colors.primary, color: 'white' }}
              >
                <Plus className="h-4 w-4" />
                Create New Profile
              </button>
            </div>

            {profiles.length > 0 ? (
              <div className="space-y-4">
                {profiles.map((profile) => (
                  <div key={profile.id} className="p-6 rounded-lg border hover:shadow-md transition-all"
                       style={{ backgroundColor: colors.background, borderColor: colors.gray200 }}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text }}>
                          {profile.companyName}
                        </h3>
                        <div className="flex items-center gap-4 text-sm mb-3" style={{ color: colors.gray600 }}>
                          <span>{profile.industry}</span>
                          <span>{profile.companySize}</span>
                          <span>{profile.headquarters}</span>
                        </div>
                        <p className="text-sm mb-3 line-clamp-2" style={{ color: colors.gray700 }}>
                          {profile.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs" style={{ color: colors.gray500 }}>
                          <span>Created: {new Date(profile.createdAt).toLocaleDateString()}</span>
                          <span>Updated: {new Date(profile.updatedAt).toLocaleDateString()}</span>
                          <span>{profile.benefits.length} benefits selected</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleLoad(profile.id)}
                          className="flex items-center gap-1 px-3 py-2 rounded-lg transition-colors"
                          style={{ backgroundColor: colors.primary, color: 'white' }}
                        >
                          <Edit className="h-4 w-4" />
                          Edit
                        </button>
                        
                        <button
                          onClick={() => {
                            const confirmPostJob = window.confirm(
                              `POST JOB FOR ${profile.companyName.toUpperCase()}\n\nThis will load the company profile and redirect you to the job posting form.\n\nContinue?`
                            );
                            if (confirmPostJob) {
                              handleLoad(profile.id);
                              setTimeout(() => handlePostJob(), 500);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-2 rounded-lg transition-colors"
                          style={{ backgroundColor: colors.success, color: 'white' }}
                        >
                          <Plus className="h-4 w-4" />
                          Post Job
                        </button>
                        
                        <button
                          onClick={() => handleDelete(profile.id)}
                          className="flex items-center gap-1 px-3 py-2 rounded-lg transition-colors hover:bg-red-50"
                          style={{ color: colors.error, border: `1px solid ${colors.error}` }}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Building className="h-16 w-16 mx-auto mb-4" style={{ color: colors.gray300 }} />
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text }}>
                  No company profiles saved
                </h3>
                <p className="mb-6" style={{ color: colors.gray600 }}>
                  Create your first company profile to get started
                </p>
                <button
                  onClick={handleNew}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors mx-auto"
                  style={{ backgroundColor: colors.primary, color: 'white' }}
                >
                  <Plus className="h-5 w-5" />
                  Create Your First Profile
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyProfile;