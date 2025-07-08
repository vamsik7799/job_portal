// ===============================================
// PROFILE MODEL
// ===============================================
// backend/models/Profile.js

const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  institution: {
    type: String,
    required: [true, 'Institution name is required'],
    trim: true,
    maxlength: [100, 'Institution name cannot exceed 100 characters']
  },
  degree: {
    type: String,
    required: [true, 'Degree is required'],
    trim: true,
    maxlength: [100, 'Degree cannot exceed 100 characters']
  },
  fieldOfStudy: {
    type: String,
    trim: true,
    maxlength: [100, 'Field of study cannot exceed 100 characters']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    validate: {
      validator: function(date) {
        return !date || date > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  current: {
    type: Boolean,
    default: false
  },
  gpa: {
    type: Number,
    min: [0, 'GPA cannot be negative'],
    max: [4.0, 'GPA cannot exceed 4.0']
  }
});

const experienceSchema = new mongoose.Schema({
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  position: {
    type: String,
    required: [false, 'Position is required'],
    trim: true,
    maxlength: [100, 'Position cannot exceed 100 characters']
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  startDate: {
    type: Date,
    required: [false, 'Start date is required']
  },
  endDate: {
    type: Date,
    validate: {
      validator: function(date) {
        return !date || date > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  current: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  achievements: [{
    type: String,
    trim: true,
    maxlength: [500, 'Achievement cannot exceed 500 characters']
  }]
});

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [false, 'Skill name is required'],
    trim: true,
    maxlength: [50, 'Skill name cannot exceed 50 characters']
  },
  level: {
    type: String,
    enum: {
      values: ['beginner', 'intermediate', 'advanced', 'expert'],
      message: 'Skill level must be beginner, intermediate, advanced, or expert'
    },
    default: 'intermediate'
  },
  category: {
    type: String,
    enum: ['technical', 'soft', 'language', 'other'],
    default: 'technical'
  },
  yearsOfExperience: {
    type: Number,
    min: [0, 'Years of experience cannot be negative'],
    max: [50, 'Years of experience cannot exceed 50']
  }
});

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  
  // Personal Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    validate: {
      validator: function(email) {
        return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);
      },
      message: 'Please enter a valid email address'
    }
  },
  phone: {
    type: String,
    trim: true,
    validate: {
      validator: function(phone) {
        return !phone || /^\+?[\d\s\-\(\)]+$/.test(phone);
      },
      message: 'Please enter a valid phone number'
    }
  },
  location: {
    city: {
      type: String,
      trim: true,
      maxlength: [50, 'City cannot exceed 50 characters']
    },
    province: {
      type: String,
      trim: true,
      maxlength: [50, 'Province cannot exceed 50 characters']
    },
    country: {
      type: String,
      trim: true,
      maxlength: [50, 'Country cannot exceed 50 characters'],
      default: 'Canada'
    },
    postalCode: {
      type: String,
      trim: true,
      validate: {
        validator: function(code) {
          return !code || /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(code);
        },
        message: 'Please enter a valid Canadian postal code'
      }
    }
  },
  
  // Professional Information
  headline: {
    type: String,
    trim: true,
    maxlength: [120, 'Headline cannot exceed 120 characters']
  },
  summary: {
    type: String,
    trim: true,
    maxlength: [2000, 'Summary cannot exceed 2000 characters']
  },
  
  // Career Information
  experience: [experienceSchema],
  education: [educationSchema],
  skills: [skillSchema],
  
  // Job Preferences
  jobPreferences: {
    desiredRoles: [{
      type: String,
      trim: true,
      maxlength: [100, 'Role cannot exceed 100 characters']
    }],
    industries: [{
      type: String,
      trim: true,
      maxlength: [50, 'Industry cannot exceed 50 characters']
    }],
    workType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'any'],
      default: 'full-time'
    },
    workLocation: {
      type: String,
      enum: ['remote', 'hybrid', 'on-site', 'any'],
      default: 'any'
    },
    salaryRange: {
      min: {
        type: Number,
        min: [0, 'Minimum salary cannot be negative']
      },
      max: {
        type: Number,
        validate: {
          validator: function(max) {
            return !max || !this.salaryRange.min || max >= this.salaryRange.min;
          },
          message: 'Maximum salary must be greater than minimum salary'
        }
      },
      currency: {
        type: String,
        default: 'CAD',
        maxlength: [3, 'Currency code cannot exceed 3 characters']
      }
    },
    availability: {
      type: Date,
      default: Date.now
    }
  },
  
  // Portfolio & Links
  portfolio: {
    website: {
      type: String,
      trim: true,
      validate: {
        validator: function(url) {
          return !url || /^https?:\/\/.+\..+/.test(url);
        },
        message: 'Please enter a valid website URL'
      }
    },
    linkedin: {
      type: String,
      trim: true,
      validate: {
        validator: function(url) {
          return !url || /^https?:\/\/(www\.)?linkedin\.com\/in\/.+/.test(url);
        },
        message: 'Please enter a valid LinkedIn URL'
      }
    },
    github: {
      type: String,
      trim: true,
      validate: {
        validator: function(url) {
          return !url || /^https?:\/\/(www\.)?github\.com\/.+/.test(url);
        },
        message: 'Please enter a valid GitHub URL'
      }
    },
    portfolioSite: {
      type: String,
      trim: true,
      validate: {
        validator: function(url) {
          return !url || /^https?:\/\/.+\..+/.test(url);
        },
        message: 'Please enter a valid portfolio URL'
      }
    }
  },
  
  // Resume Information
  resume: {
    fileName: {
      type: String,
      trim: true
    },
    fileUrl: {
      type: String,
      trim: true
    },
    uploadedAt: {
      type: Date
    },
    fileSize: {
      type: Number
    },
    fileType: {
      type: String,
      enum: ['pdf', 'doc', 'docx']
    }
  },
  
  // Profile Settings
  profileSettings: {
    isPublic: {
      type: Boolean,
      default: true
    },
    showEmail: {
      type: Boolean,
      default: false
    },
    showPhone: {
      type: Boolean,
      default: false
    },
    openToOpportunities: {
      type: Boolean,
      default: true
    },
    emailNotifications: {
      type: Boolean,
      default: true
    },
    jobAlerts: {
      type: Boolean,
      default: true
    }
  },
  
  // Profile Analytics
  analytics: {
    profileViews: {
      type: Number,
      default: 0
    },
    lastViewedAt: {
      type: Date
    },
    searchAppearances: {
      type: Number,
      default: 0
    },
    contactInfoViews: {
      type: Number,
      default: 0
    }
  },
  
  // Profile Status
  profileCompletion: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Indexes for better performance
profileSchema.index({ userId: 1 });
profileSchema.index({ email: 1 });
profileSchema.index({ 'location.city': 1, 'location.province': 1 });
profileSchema.index({ 'skills.name': 1 });
profileSchema.index({ 'jobPreferences.desiredRoles': 1 });
profileSchema.index({ profileCompletion: -1 });
profileSchema.index({ updatedAt: -1 });
profileSchema.index({ 'profileSettings.isPublic': 1 });

// Virtual for full name
profileSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for years of experience
profileSchema.virtual('totalExperience').get(function() {
  if (!this.experience || this.experience.length === 0) return 0;
  
  const totalMs = this.experience.reduce((total, exp) => {
    const endDate = exp.current ? new Date() : exp.endDate;
    if (!endDate) return total;
    return total + (endDate - exp.startDate);
  }, 0);
  
  return Math.floor(totalMs / (1000 * 60 * 60 * 24 * 365));
});

// Virtual for location display
profileSchema.virtual('locationDisplay').get(function() {
  const parts = [];
  if (this.location.city) parts.push(this.location.city);
  if (this.location.province) parts.push(this.location.province);
  return parts.join(', ') || null;
});

// Virtual for current position
profileSchema.virtual('currentPosition').get(function() {
  if (!this.experience || this.experience.length === 0) return null;
  
  const currentJob = this.experience.find(exp => exp.current);
  return currentJob ? `${currentJob.position} at ${currentJob.company}` : null;
});

// Calculate profile completion percentage
profileSchema.methods.calculateProfileCompletion = function() {
  let score = 0;
  const weights = {
    basicInfo: 20,        // firstName, lastName, email, phone
    location: 10,         // city, province
    professionalInfo: 20, // headline, summary
    experience: 20,       // at least one experience entry
    education: 10,        // at least one education entry
    skills: 10,           // at least 3 skills
    preferences: 10       // job preferences filled
  };
  
  // Basic info (20 points)
  if (this.firstName && this.lastName && this.email) {
    score += 15;
    if (this.phone) score += 5;
  }
  
  // Location (10 points)
  if (this.location.city && this.location.province) {
    score += weights.location;
  }
  
  // Professional info (20 points)
  if (this.headline) score += 10;
  if (this.summary && this.summary.length >= 100) score += 10;
  
  // Experience (20 points)
  if (this.experience && this.experience.length > 0) {
    score += weights.experience;
  }
  
  // Education (10 points)
  if (this.education && this.education.length > 0) {
    score += weights.education;
  }
  
  // Skills (10 points)
  if (this.skills && this.skills.length >= 3) {
    score += weights.skills;
  }
  
  // Job preferences (10 points)
  if (this.jobPreferences.desiredRoles && this.jobPreferences.desiredRoles.length > 0) {
    score += weights.preferences;
  }
  
  return Math.min(score, 100);
};

// Method to get skills by category
profileSchema.methods.getSkillsByCategory = function(category) {
  if (!this.skills) return [];
  return this.skills.filter(skill => skill.category === category);
};

// Method to check if profile is complete enough for job applications
profileSchema.methods.isReadyForJobSearch = function() {
  return this.profileCompletion >= 60 && 
         this.experience.length > 0 && 
         this.skills.length >= 3;
};

// Pre-save middleware to update profile completion and timestamp
profileSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.profileCompletion = this.calculateProfileCompletion();
  next();
});

// Pre-save middleware to handle location formatting
profileSchema.pre('save', function(next) {
  // Capitalize location fields
  if (this.location.city) {
    this.location.city = this.location.city.charAt(0).toUpperCase() + this.location.city.slice(1).toLowerCase();
  }
  if (this.location.province) {
    this.location.province = this.location.province.charAt(0).toUpperCase() + this.location.province.slice(1).toLowerCase();
  }
  if (this.location.country) {
    this.location.country = this.location.country.charAt(0).toUpperCase() + this.location.country.slice(1).toLowerCase();
  }
  next();
});

// Post-save middleware for analytics
profileSchema.post('save', function(doc) {
  // You could add logging or trigger events here
  console.log(`Profile updated for user: ${doc.userId}`);
});

// Static method to find profiles by skills
profileSchema.statics.findBySkills = function(skillNames) {
  return this.find({
    'skills.name': { $in: skillNames },
    'profileSettings.isPublic': true
  });
};

// Static method to find profiles by location
profileSchema.statics.findByLocation = function(city, province) {
  const query = { 'profileSettings.isPublic': true };
  
  if (city) {
    query['location.city'] = new RegExp(city, 'i');
  }
  if (province) {
    query['location.province'] = new RegExp(province, 'i');
  }
  
  return this.find(query);
};

// Instance method to increment profile views
profileSchema.methods.incrementViews = function() {
  this.analytics.profileViews += 1;
  this.analytics.lastViewedAt = new Date();
  return this.save();
};

// Instance method to add a skill
profileSchema.methods.addSkill = function(skillData) {
  // Check if skill already exists
  const existingSkill = this.skills.find(skill => 
    skill.name.toLowerCase() === skillData.name.toLowerCase()
  );
  
  if (existingSkill) {
    // Update existing skill
    Object.assign(existingSkill, skillData);
  } else {
    // Add new skill
    this.skills.push(skillData);
  }
  
  return this.save();
};

// Instance method to remove a skill
profileSchema.methods.removeSkill = function(skillName) {
  this.skills = this.skills.filter(skill => 
    skill.name.toLowerCase() !== skillName.toLowerCase()
  );
  return this.save();
};

module.exports = mongoose.model('Profile', profileSchema);