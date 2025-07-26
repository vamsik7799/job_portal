import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  MapPin, 
  Mail, 
  Phone, 
  Calendar,
  Briefcase,
  GraduationCap,
  Award,
  Upload,
  Camera,
  Save,
  Edit3,
  Plus,
  X,
  DollarSign,
  Clock,
  Building,
  FileText,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Settings,
  Target,
  Star
} from 'lucide-react';

// Theme configuration following ColorPalette.js structure
const theme = {
  colors: {
    primary: '#3B82F6',
    primaryHover: '#2563EB',
    primaryLight: '#DBEAFE',
    secondary: '#64748B',
    secondaryHover: '#475569',
    secondaryLight: '#F1F5F9',
    success: '#10B981',
    successHover: '#059669',
    successLight: '#DCFCE7',
    danger: '#EF4444',
    dangerHover: '#DC2626',
    dangerLight: '#FEE2E2',
    warning: '#F59E0B',
    warningHover: '#D97706',
    warningLight: '#FEF3C7',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
      tertiary: '#94A3B8',
      white: '#FFFFFF'
    }
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem'
  },
  typography: {
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      xxl: '1.5rem',
      xxxl: '2rem'
    }
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    full: '9999px'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
  }
};

// API Configuration
const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  ENDPOINTS: {
    PROFILE: '/profile',
    UPLOAD: '/upload'
  }
};

const JobSeekerProfile = () => {
  const navigate = useNavigate();
  
  // Main profile state
  const [profile, setProfile] = useState({
    personalInfo: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@email.com',
      phone: '+1 (555) 123-4567',
      location: 'Toronto, ON',
      profilePicture: null,
      summary: 'Experienced frontend developer with 5+ years of expertise in React, JavaScript, and modern web technologies.'
    },
    experience: [
      {
        id: 1,
        jobTitle: 'Senior Frontend Developer',
        company: 'TechCorp Inc.',
        location: 'Toronto, ON',
        startDate: '2022-01',
        endDate: null,
        current: true,
        description: 'Lead frontend development team, built responsive web applications using React and TypeScript.'
      }
    ],
    education: [
      {
        id: 1,
        degree: 'Bachelor of Computer Science',
        institution: 'University of Toronto',
        location: 'Toronto, ON',
        graduationYear: '2019'
      }
    ],
    skills: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'CSS', 'HTML'],
    preferences: {
      jobType: 'Full-time',
      salaryMin: 80000,
      salaryMax: 120000,
      locationPreference: 'Toronto, ON',
      remoteWork: true,
      industries: ['Technology', 'Fintech']
    },
    resume: null
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeSection, setActiveSection] = useState('personal');
  const [editMode, setEditMode] = useState({});

  // Calculate profile completion
  const calculateCompletion = () => {
    const checks = [
      profile.personalInfo.firstName && profile.personalInfo.lastName,
      profile.personalInfo.email,
      profile.personalInfo.phone,
      profile.personalInfo.location,
      profile.personalInfo.summary && profile.personalInfo.summary.length > 50,
      profile.experience.length > 0,
      profile.education.length > 0,
      profile.skills.length >= 3,
      profile.preferences.salaryMin && profile.preferences.salaryMax,
      profile.resume !== null
    ];
    
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  };

  // Handle form changes
  const handlePersonalInfoChange = (field, value) => {
    setProfile(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  const handlePreferencesChange = (field, value) => {
    setProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [field]: value
      }
    }));
  };

  // Add/Remove skills
  const addSkill = (skill) => {
    if (skill && !profile.skills.includes(skill)) {
      setProfile(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  const removeSkill = (skillToRemove) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  // Add experience
  const addExperience = () => {
    const newExp = {
      id: Date.now(),
      jobTitle: '',
      company: '',
      location: '',
      startDate: '',
      endDate: null,
      current: false,
      description: ''
    };
    setProfile(prev => ({
      ...prev,
      experience: [...prev.experience, newExp]
    }));
    setEditMode(prev => ({ ...prev, [`exp-${newExp.id}`]: true }));
  };

  // Save profile
  const handleSaveProfile = async () => {
    setSaving(true);
    setError(null);
    
    try {
      // Simulate API call - replace with actual API integration
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const completion = calculateCompletion();

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: theme.colors.background,
      fontFamily: theme.typography.fontFamily
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: theme.colors.surface,
        borderBottom: `1px solid ${theme.colors.border}`,
        padding: `${theme.spacing.md} 0`,
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: `0 ${theme.spacing.lg}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
            <button 
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: theme.spacing.sm,
                borderRadius: theme.borderRadius.md,
                display: 'flex',
                alignItems: 'center',
                color: theme.colors.text.secondary,
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = theme.colors.secondaryLight}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            >
              <ArrowLeft size={20} />
            </button>
            <h1 style={{
              fontSize: theme.typography.fontSize.xxl,
              fontWeight: '600',
              color: theme.colors.text.primary,
              margin: 0
            }}>
              My Profile
            </h1>
          </div>
          
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            style={{
              padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
              backgroundColor: theme.colors.primary,
              color: theme.colors.text.white,
              border: 'none',
              borderRadius: theme.borderRadius.lg,
              fontSize: theme.typography.fontSize.sm,
              fontWeight: '500',
              cursor: saving ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.sm,
              opacity: saving ? 0.7 : 1
            }}
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </header>

      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: theme.spacing.lg,
        display: 'grid',
        gridTemplateColumns: '250px 1fr',
        gap: theme.spacing.xl
      }}>
        {/* Sidebar Navigation */}
        <nav style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.xl,
          padding: theme.spacing.lg,
          boxShadow: theme.shadows.md,
          height: 'fit-content',
          position: 'sticky',
          top: '100px'
        }}>
          {/* Profile Completion */}
          <div style={{
            marginBottom: theme.spacing.xl,
            padding: theme.spacing.md,
            backgroundColor: theme.colors.primaryLight,
            borderRadius: theme.borderRadius.lg
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.sm
            }}>
              <span style={{
                fontSize: theme.typography.fontSize.sm,
                fontWeight: '600',
                color: theme.colors.primary
              }}>
                Profile Completion
              </span>
              <span style={{
                fontSize: theme.typography.fontSize.lg,
                fontWeight: '700',
                color: theme.colors.primary
              }}>
                {completion}%
              </span>
            </div>
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.sm,
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${completion}%`,
                height: '100%',
                backgroundColor: theme.colors.primary,
                transition: 'width 0.3s ease'
              }}></div>
            </div>
          </div>

          {/* Navigation Menu */}
          {[
            { id: 'personal', label: 'Personal Info', icon: User },
            { id: 'experience', label: 'Experience', icon: Briefcase },
            { id: 'education', label: 'Education', icon: GraduationCap },
            { id: 'skills', label: 'Skills', icon: Award },
            { id: 'preferences', label: 'Job Preferences', icon: Target },
            { id: 'resume', label: 'Resume', icon: FileText }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              style={{
                width: '100%',
                padding: theme.spacing.md,
                backgroundColor: activeSection === item.id ? theme.colors.primaryLight : 'transparent',
                color: activeSection === item.id ? theme.colors.primary : theme.colors.text.secondary,
                border: 'none',
                borderRadius: theme.borderRadius.lg,
                fontSize: theme.typography.fontSize.sm,
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm,
                marginBottom: theme.spacing.xs,
                transition: 'all 0.2s'
              }}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main Content */}
        <div>
          {/* Success/Error Messages */}
          {(success || error) && (
            <div style={{
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.lg,
              marginBottom: theme.spacing.lg,
              backgroundColor: success ? theme.colors.successLight : theme.colors.dangerLight,
              color: success ? theme.colors.success : theme.colors.danger,
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.sm
            }}>
              {success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {success || error}
            </div>
          )}

          {/* Personal Information Section */}
          {activeSection === 'personal' && (
            <section style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              padding: theme.spacing.xl,
              boxShadow: theme.shadows.md
            }}>
              <h2 style={{
                fontSize: theme.typography.fontSize.xl,
                fontWeight: '600',
                color: theme.colors.text.primary,
                marginBottom: theme.spacing.lg,
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm
              }}>
                <User size={24} color={theme.colors.primary} />
                Personal Information
              </h2>

              {/* Profile Picture */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.lg,
                marginBottom: theme.spacing.xl
              }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: theme.borderRadius.full,
                  backgroundColor: theme.colors.secondaryLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {profile.personalInfo.profilePicture ? (
                    <img 
                      src={profile.personalInfo.profilePicture} 
                      alt="Profile" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <User size={40} color={theme.colors.text.tertiary} />
                  )}
                  <button style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: '30px',
                    height: '30px',
                    borderRadius: theme.borderRadius.full,
                    backgroundColor: theme.colors.primary,
                    border: `2px solid ${theme.colors.surface}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}>
                    <Camera size={14} color={theme.colors.text.white} />
                  </button>
                </div>
                <div>
                  <h3 style={{
                    fontSize: theme.typography.fontSize.lg,
                    fontWeight: '600',
                    color: theme.colors.text.primary,
                    margin: 0
                  }}>
                    {profile.personalInfo.firstName} {profile.personalInfo.lastName}
                  </h3>
                  <p style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.text.secondary,
                    margin: `${theme.spacing.xs} 0 0 0`
                  }}>
                    Upload a professional photo
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: theme.spacing.lg
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.sm
                  }}>
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profile.personalInfo.firstName}
                    onChange={(e) => handlePersonalInfoChange('firstName', e.target.value)}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: theme.borderRadius.lg,
                      fontSize: theme.typography.fontSize.base,
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.sm
                  }}>
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profile.personalInfo.lastName}
                    onChange={(e) => handlePersonalInfoChange('lastName', e.target.value)}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: theme.borderRadius.lg,
                      fontSize: theme.typography.fontSize.base,
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.sm
                  }}>
                    <Mail size={16} style={{ display: 'inline', marginRight: theme.spacing.xs }} />
                    Email
                  </label>
                  <input
                    type="email"
                    value={profile.personalInfo.email}
                    onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: theme.borderRadius.lg,
                      fontSize: theme.typography.fontSize.base,
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.sm
                  }}>
                    <Phone size={16} style={{ display: 'inline', marginRight: theme.spacing.xs }} />
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={profile.personalInfo.phone}
                    onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: theme.borderRadius.lg,
                      fontSize: theme.typography.fontSize.base,
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{
                    display: 'block',
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.sm
                  }}>
                    <MapPin size={16} style={{ display: 'inline', marginRight: theme.spacing.xs }} />
                    Location
                  </label>
                  <input
                    type="text"
                    value={profile.personalInfo.location}
                    onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: theme.borderRadius.lg,
                      fontSize: theme.typography.fontSize.base,
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{
                    display: 'block',
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.sm
                  }}>
                    Professional Summary
                  </label>
                  <textarea
                    value={profile.personalInfo.summary}
                    onChange={(e) => handlePersonalInfoChange('summary', e.target.value)}
                    rows={4}
                    style={{
                      width: '100%',
                      padding: theme.spacing.md,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: theme.borderRadius.lg,
                      fontSize: theme.typography.fontSize.base,
                      outline: 'none',
                      resize: 'vertical'
                    }}
                    placeholder="Write a brief summary of your professional background and career goals..."
                  />
                </div>
              </div>
            </section>
          )}

          {/* Skills Section */}
          {activeSection === 'skills' && (
            <section style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              padding: theme.spacing.xl,
              boxShadow: theme.shadows.md
            }}>
              <h2 style={{
                fontSize: theme.typography.fontSize.xl,
                fontWeight: '600',
                color: theme.colors.text.primary,
                marginBottom: theme.spacing.lg,
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm
              }}>
                <Award size={24} color={theme.colors.primary} />
                Skills & Technologies
              </h2>

              {/* Add Skill Input */}
              <div style={{
                display: 'flex',
                gap: theme.spacing.md,
                marginBottom: theme.spacing.lg
              }}>
                <input
                  type="text"
                  placeholder="Add a skill (e.g., React, Python, UI/UX Design)"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addSkill(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: theme.spacing.md,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: theme.borderRadius.lg,
                    fontSize: theme.typography.fontSize.base,
                    outline: 'none'
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = e.target.parentElement.querySelector('input');
                    addSkill(input.value);
                    input.value = '';
                  }}
                  style={{
                    padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                    backgroundColor: theme.colors.primary,
                    color: theme.colors.text.white,
                    border: 'none',
                    borderRadius: theme.borderRadius.lg,
                    fontSize: theme.typography.fontSize.sm,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.sm
                  }}
                >
                  <Plus size={16} />
                  Add Skill
                </button>
              </div>

              {/* Skills Display */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: theme.spacing.sm
              }}>
                {profile.skills.map((skill, index) => (
                  <span
                    key={index}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: theme.spacing.sm,
                      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                      backgroundColor: theme.colors.primaryLight,
                      color: theme.colors.primary,
                      borderRadius: theme.borderRadius.full,
                      fontSize: theme.typography.fontSize.sm,
                      fontWeight: '500'
                    }}
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                        color: theme.colors.primary
                      }}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>

              {profile.skills.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: theme.spacing.xl,
                  color: theme.colors.text.tertiary
                }}>
                  <Award size={48} color={theme.colors.text.tertiary} style={{ marginBottom: theme.spacing.md }} />
                  <p>No skills added yet. Start by adding your technical and professional skills.</p>
                </div>
              )}
            </section>
          )}

          {/* Other sections would go here - Experience, Education, Preferences, Resume */}
          {activeSection !== 'personal' && activeSection !== 'skills' && (
            <section style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.xl,
              padding: theme.spacing.xl,
              boxShadow: theme.shadows.md,
              textAlign: 'center'
            }}>
              <h2 style={{
                fontSize: theme.typography.fontSize.xl,
                fontWeight: '600',
                color: theme.colors.text.primary,
                marginBottom: theme.spacing.lg
              }}>
                {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)} Section
              </h2>
              <p style={{
                fontSize: theme.typography.fontSize.base,
                color: theme.colors.text.secondary
              }}>
                This section is coming soon. The complete implementation includes all profile sections.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default JobSeekerProfile;