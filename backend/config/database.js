// backend/config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;

// backend/models/User.js
//const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
/*
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password_hash: {
    type: String,
    required: function() {
      return !this.social_auth || Object.keys(this.social_auth).length === 0;
    }
  },
  first_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  last_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  phone: {
    type: String,
    trim: true
  },
  user_type: {
    type: String,
    required: true,
    enum: ['jobseeker', 'employer', 'admin'],
    default: 'jobseeker'
  },
  email_verified: {
    type: Boolean,
    default: false
  },
  profile_picture: {
    type: String,
    default: null
  },
  location: {
    city: String,
    province: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  social_auth: {
    google: {
      id: String,
      email: String,
      picture: String
    },
    linkedin: {
      id: String,
      public_profile_url: String
    }
  },
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    timezone: {
      type: String,
      default: 'America/Toronto'
    },
    email_notifications: {
      type: Boolean,
      default: true
    },
    job_alerts: {
      type: Boolean,
      default: true
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'deleted'],
    default: 'active'
  },
  last_login: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Creates createdAt and updatedAt automatically
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ user_type: 1 });
userSchema.index({ status: 1 });
userSchema.index({ 'location.city': 1 });

// Methods
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password_hash;
  delete user.__v;
  return user;
};

userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password_hash) return false;
  return bcrypt.compare(candidatePassword, this.password_hash);
};

userSchema.pre('save', async function(next) {
  if (!this.isModified('password_hash')) return next();
  
  if (this.password_hash) {
    this.password_hash = await bcrypt.hash(this.password_hash, 12);
  }
  next();
});

module.exports = mongoose.model('User', userSchema);

// backend/models/JobseekerProfile.js
//const mongoose = require('mongoose');

const jobseekerProfileSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  job_title: {
    type: String,
    trim: true
  },
  experience_level: {
    type: String,
    enum: ['ENTRY', 'MID', 'SENIOR', 'EXECUTIVE'],
    default: 'ENTRY'
  },
  years_of_experience: {
    type: Number,
    min: 0,
    max: 50
  },
  current_company: String,
  current_position: String,
  
  skills: [{
    name: {
      type: String,
      required: true
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate'
    },
    years_experience: {
      type: Number,
      min: 0
    },
    verified: {
      type: Boolean,
      default: false
    }
  }],
  
  desired_position: String,
  desired_salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'CAD'
    },
    period: {
      type: String,
      enum: ['hourly', 'monthly', 'yearly'],
      default: 'yearly'
    }
  },
  
  work_preferences: {
    remote: {
      type: Boolean,
      default: true
    },
    hybrid: {
      type: Boolean,
      default: true
    },
    onsite: {
      type: Boolean,
      default: false
    },
    willing_to_relocate: {
      type: Boolean,
      default: false
    },
    preferred_locations: [String]
  },
  
  availability: {
    type: String,
    enum: ['immediately', 'two_weeks', 'one_month', 'flexible'],
    default: 'immediately'
  },
  
  resume: {
    url: String,
    filename: String,
    uploaded_at: Date
  },
  
  portfolio_url: String,
  bio: String,
  
  education: [{
    institution: String,
    degree: String,
    field_of_study: String,
    start_date: Date,
    end_date: Date,
    gpa: Number,
    activities: [String]
  }],
  
  work_experience: [{
    company: String,
    position: String,
    start_date: Date,
    end_date: Date,
    description: String,
    achievements: [String],
    technologies: [String]
  }],
  
  languages: [{
    name: String,
    proficiency: {
      type: String,
      enum: ['basic', 'conversational', 'professional', 'native']
    }
  }],
  
  certifications: [{
    name: String,
    issuer: String,
    date_issued: Date,
    expiry_date: Date,
    credential_id: String
  }],
  
  profile_completion: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  profile_views: {
    type: Number,
    default: 0
  },
  
  profile_visibility: {
    type: String,
    enum: ['public', 'private', 'employers_only'],
    default: 'public'
  }
}, {
  timestamps: true
});

// Indexes
jobseekerProfileSchema.index({ user_id: 1 });
jobseekerProfileSchema.index({ job_title: 'text' });
jobseekerProfileSchema.index({ 'skills.name': 1 });
jobseekerProfileSchema.index({ experience_level: 1 });

module.exports = mongoose.model('JobseekerProfile', jobseekerProfileSchema);

// backend/models/EmployerProfile.js
//const mongoose = require('mongoose');

const employerProfileSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  company_name: {
    type: String,
    required: true,
    trim: true
  },
  organization: {
    type: String,
    trim: true
  },
  department: String,
  position: String,
  
  company_email: String,
  company_phone: String,
  company_website: String,
  
  company_description: String,
  company_size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-1000', '1000+']
  },
  industry: String,
  
  company_logo: String,
  company_banner: String,
  
  verification: {
    verified: {
      type: Boolean,
      default: false
    },
    verification_date: Date,
    verification_documents: [{
      type: String,
      url: String,
      verified: Boolean
    }]
  },
  
  hiring_permissions: {
    can_post_jobs: {
      type: Boolean,
      default: true
    },
    can_view_candidates: {
      type: Boolean,
      default: true
    },
    posting_limit: {
      type: Number,
      default: 10
    }
  },
  
  hiring_preferences: {
    focus_areas: [String],
    typical_timeline: String,
    preferred_experience_levels: [String]
  },
  
  metrics: {
    jobs_posted: {
      type: Number,
      default: 0
    },
    applications_received: {
      type: Number,
      default: 0
    },
    hires_made: {
      type: Number,
      default: 0
    },
    response_rate: {
      type: Number,
      default: 0,
      min: 0,
      max: 1
    },
    average_response_time: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Indexes
employerProfileSchema.index({ user_id: 1 });
employerProfileSchema.index({ company_name: 'text' });
employerProfileSchema.index({ 'verification.verified': 1 });
employerProfileSchema.index({ industry: 1 });

module.exports = mongoose.model('EmployerProfile', employerProfileSchema);

// backend/models/index.js
const User = require('./User');
const JobseekerProfile = require('./JobseekerProfile');
const EmployerProfile = require('./EmployerProfile');

module.exports = {
  User,
  JobseekerProfile,
  EmployerProfile
};
*/