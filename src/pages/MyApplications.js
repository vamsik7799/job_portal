import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme,ThemeProvider} from '../components/common/ColorPalette';
import {
  User,
  Camera,
  Edit3,
  Save,
  X,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  GraduationCap,
  Award,
  Link,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Plus,
  Trash2,
  Star,
  Eye,
  Download,
  Upload,
  Settings,
  Shield,
  Bell,
  Zap,
  Target,
  TrendingUp
} from 'lucide-react';

const JobSeekerProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [profileData, setProfileData] = useState({
    // Basic Info
    firstName: 'John',
    lastName: 'Doe',
    title: 'Senior Frontend Developer',
    location: 'San Francisco, CA',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    website: 'https://johndoe.com',
    linkedin: 'https://linkedin.com/in/johndoe',
    github: 'https://github.com/johndoe',
    twitter: 'https://twitter.com/johndoe',
    
    // Profile
    summary: 'Passionate frontend developer with 5+ years of experience building scalable web applications. Expertise in React, TypeScript, and modern development practices. Love collaborating with cross-functional teams to deliver exceptional user experiences.',
    profilePhoto: '/api/placeholder/150/150',
    
    // Preferences
    jobPreferences: {
      desiredRole: 'Senior Frontend Developer',
      preferredLocations: ['San Francisco, CA', 'Remote', 'New York, NY'],
      salaryRange: { min: 120000, max: 160000 },
      jobType: 'Full-time',
      remotePreference: 'Hybrid',
      industry: ['Technology', 'Fintech', 'Healthcare']
    },
    
    // Skills & Expertise
    skills: [
      { name: 'React', level: 'Expert', verified: true },
      { name: 'TypeScript', level: 'Advanced', verified: true },
      { name: 'JavaScript', level: 'Expert', verified: true },
      { name: 'Node.js', level: 'Intermediate', verified: false },
      { name: 'GraphQL', level: 'Intermediate', verified: false },
      { name: 'AWS', level: 'Beginner', verified: false }
    ],
    
    // Experience
    experience: [
      {
        id: 1,
        title: 'Senior Frontend Developer',
        company: 'TechCorp Inc.',
        location: 'San Francisco, CA',
        startDate: '2022-01',
        endDate: null,
        current: true,
        description: 'Leading frontend development for the main product, managing a team of 3 developers.'
      },
      {
        id: 2,
        title: 'Frontend Developer',
        company: 'StartupXYZ',
        location: 'Remote',
        startDate: '2020-06',
        endDate: '2021-12',
        current: false,
        description: 'Built responsive web applications using React and Redux.'
      }
    ],
    
    // Education
    education: [
      {
        id: 1,
        degree: 'Bachelor of Science in Computer Science',
        school: 'University of California, Berkeley',
        location: 'Berkeley, CA',
        startDate: '2016-09',
        endDate: '2020-05',
        gpa: '3.8'
      }
    ],
    
    // Projects
    projects: [
      {
        id: 1,
        name: 'E-commerce Platform',
        description: 'Built a full-stack e-commerce platform with React, Node.js, and MongoDB',
        technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
        url: 'https://github.com/johndoe/ecommerce',
        featured: true
      },
      {
        id: 2,
        name: 'Task Manager App',
        description: 'Personal productivity app with real-time updates and team collaboration',
        technologies: ['React', 'Firebase', 'Material-UI'],
        url: 'https://taskmanager.johndoe.com',
        featured: true
      }
    ],
    
    // Certifications
    certifications: [
      {
        id: 1,
        name: 'AWS Certified Developer',
        issuer: 'Amazon Web Services',
        date: '2023-03',
        credentialId: 'AWS-CDA-2023-001',
        url: 'https://aws.amazon.com/verification'
      }
    ]
  });

  const [tempData, setTempData] = useState(profileData);
  const fileInputRef = useRef(null);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'skills', label: 'Skills', icon: Star },
    { id: 'projects', label: 'Projects', icon: Award },
    { id: 'preferences', label: 'Job Preferences', icon: Target },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleEdit = () => {
    setIsEditing(true);
    setTempData(profileData);
  };

  const handleSave = () => {
    setProfileData(tempData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempData(profileData);
    setIsEditing(false);
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTempData(prev => ({
          ...prev,
          profilePhoto: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const updateField = (field, value) => {
    setTempData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateNestedField = (section, field, value) => {
    setTempData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Overview Tab Component
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src={isEditing ? tempData.profilePhoto : profileData.profilePhoto}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-white object-cover"
              />
              {isEditing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full text-white opacity-0 hover:opacity-100 transition-opacity"
                >
                  <Camera className="h-6 w-6" />
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {isEditing ? (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={tempData.firstName}
                      onChange={(e) => updateField('firstName', e.target.value)}
                      className="bg-white bg-opacity-20 border border-white border-opacity-30 rounded px-3 py-1 text-white placeholder-white placeholder-opacity-70"
                      placeholder="First Name"
                    />
                    <input
                      type="text"
                      value={tempData.lastName}
                      onChange={(e) => updateField('lastName', e.target.value)}
                      className="bg-white bg-opacity-20 border border-white border-opacity-30 rounded px-3 py-1 text-white placeholder-white placeholder-opacity-70"
                      placeholder="Last Name"
                    />
                  </div>
                ) : (
                  `${profileData.firstName} ${profileData.lastName}`
                )}
              </h1>
              <p className="text-lg opacity-90">
                {isEditing ? (
                  <input
                    type="text"
                    value={tempData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    className="bg-white bg-opacity-20 border border-white border-opacity-30 rounded px-3 py-1 text-white placeholder-white placeholder-opacity-70"
                    placeholder="Job Title"
                  />
                ) : (
                  profileData.title
                )}
              </p>
              <div className="flex items-center space-x-4 mt-2 text-sm opacity-80">
                <span className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={tempData.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      className="bg-white bg-opacity-20 border border-white border-opacity-30 rounded px-2 py-1 text-white placeholder-white placeholder-opacity-70"
                      placeholder="Location"
                    />
                  ) : (
                    <span>{profileData.location}</span>
                  )}
                </span>
                <span className="flex items-center space-x-1">
                  <Eye className="h-4 w-4" />
                  <span>1,234 profile views</span>
                </span>
              </div>
            </div>
          </div>
          <div>
            {isEditing ? (
              <div className="flex space-x-2">
                <button
                  onClick={handleCancel}
                  className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-lg hover:bg-opacity-30 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleEdit}
                className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-lg hover:bg-opacity-30 transition-colors flex items-center space-x-2"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3">
            <Mail className="h-5 w-5 text-gray-400" />
            {isEditing ? (
              <input
                type="email"
                value={tempData.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Email"
              />
            ) : (
              <span>{profileData.email}</span>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Phone className="h-5 w-5 text-gray-400" />
            {isEditing ? (
              <input
                type="tel"
                value={tempData.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Phone"
              />
            ) : (
              <span>{profileData.phone}</span>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Globe className="h-5 w-5 text-gray-400" />
            {isEditing ? (
              <input
                type="url"
                value={tempData.website}
                onChange={(e) => updateField('website', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Website"
              />
            ) : (
              <a href={profileData.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                {profileData.website}
              </a>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Linkedin className="h-5 w-5 text-gray-400" />
            {isEditing ? (
              <input
                type="url"
                value={tempData.linkedin}
                onChange={(e) => updateField('linkedin', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="LinkedIn"
              />
            ) : (
              <a href={profileData.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                LinkedIn Profile
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Summary</h3>
        {isEditing ? (
          <textarea
            value={tempData.summary}
            onChange={(e) => updateField('summary', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Write a compelling summary of your professional background..."
          />
        ) : (
          <p className="text-gray-700 leading-relaxed">{profileData.summary}</p>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-blue-600">5+</div>
          <div className="text-gray-600">Years Experience</div>
        </div>
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-green-600">47</div>
          <div className="text-gray-600">Applications Sent</div>
        </div>
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-purple-600">89%</div>
          <div className="text-gray-600">Profile Match Score</div>
        </div>
      </div>
    </div>
  );

  // Skills Tab Component
  const SkillsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Technical Skills</h3>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Skill</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profileData.skills.map((skill, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900">{skill.name}</span>
                  {skill.verified && (
                    <div className="flex items-center space-x-1 bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs">
                      <Zap className="h-3 w-3" />
                      <span>Verified</span>
                    </div>
                  )}
                </div>
                <button className="text-gray-400 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{skill.level}</span>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`w-3 h-3 rounded-full ${
                        level <= (['Beginner', 'Intermediate', 'Advanced', 'Expert'].indexOf(skill.level) + 1)
                          ? 'bg-blue-600'
                          : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              {!skill.verified && (
                <button className="text-blue-600 text-sm mt-2 hover:text-blue-800">
                  Take skill assessment to verify
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Skill Assessment CTA */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Boost Your Profile with Verified Skills</h4>
            <p className="text-gray-600">Take our AI-powered skill assessments to showcase your expertise to employers.</p>
          </div>
          <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span>Start Assessment</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Job Preferences Tab Component
  const JobPreferencesTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Job Preferences</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Desired Role</label>
            <input
              type="text"
              value={profileData.jobPreferences.desiredRole}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Senior Frontend Developer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
            <select
              value={profileData.jobPreferences.jobType}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Freelance">Freelance</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Remote Preference</label>
            <select
              value={profileData.jobPreferences.remotePreference}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Remote">Fully Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Salary Range (USD)</label>
            <div className="flex space-x-2">
              <input
                type="number"
                value={profileData.jobPreferences.salaryRange.min}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Min"
              />
              <span className="px-2 py-2 text-gray-500">to</span>
              <input
                type="number"
                value={profileData.jobPreferences.salaryRange.max}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Max"
              />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Locations</label>
          <div className="flex flex-wrap gap-2">
            {profileData.jobPreferences.preferredLocations.map((location, index) => (
              <span
                key={index}
                className="inline-flex items-center space-x-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
              >
                <span>{location}</span>
                <button className="text-blue-600 hover:text-blue-800">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button className="inline-flex items-center space-x-1 border border-dashed border-gray-300 px-3 py-1 rounded-full text-sm text-gray-600 hover:border-gray-400">
              <Plus className="h-3 w-3" />
              <span>Add Location</span>
            </button>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Industries</label>
          <div className="flex flex-wrap gap-2">
            {profileData.jobPreferences.industry.map((industry, index) => (
              <span
                key={index}
                className="inline-flex items-center space-x-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
              >
                <span>{industry}</span>
                <button className="text-green-600 hover:text-green-800">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button className="inline-flex items-center space-x-1 border border-dashed border-gray-300 px-3 py-1 rounded-full text-sm text-gray-600 hover:border-gray-400">
              <Plus className="h-3 w-3" />
              <span>Add Industry</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Save Preferences
          </button>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <TrendingUp className="h-6 w-6 text-blue-600" />
          <h4 className="font-semibold text-gray-900">AI-Powered Job Matching</h4>
        </div>
        <p className="text-gray-600 mb-4">
          Based on your preferences and profile, we've found 23 jobs that are 85%+ match. 
          Update your preferences to get even better recommendations.
        </p>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          View Recommended Jobs
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'skills' && <SkillsTab />}
          {activeTab === 'preferences' && <JobPreferencesTab />}
          {activeTab === 'experience' && (
            <div className="text-center py-12">
              <Briefcase className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Experience Section</h3>
              <p className="text-gray-600">Detailed experience management coming soon</p>
            </div>
          )}
          {activeTab === 'projects' && (
            <div className="text-center py-12">
              <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Projects Section</h3>
              <p className="text-gray-600">Project portfolio management coming soon</p>
            </div>
          )}
          {activeTab === 'settings' && (
            <div className="text-center py-12">
              <Settings className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Settings</h3>
              <p className="text-gray-600">Profile settings and privacy controls coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSeekerProfile;