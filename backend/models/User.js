/*
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId && !this.linkedinId;
    }
  },
  userType: {
    type: String,
    enum: ['jobseeker', 'employer'],
    default: 'jobseeker',
  },
  profilePicture: {
    type: String,
    default: null,
  },
  
  // OAuth fields
  googleId: {
    type: String,
    sparse: true,
  },
  linkedinId: {
    type: String,
    sparse: true,
  },
  
  // Profile fields
  firstName: String,
  lastName: String,
  companyName: String,
  phone: String,
  location: String,
  
  // Account status
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);
*/

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {type: String, required: true, trim: true },
  lastName: {type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true},
  phone: String,
  password: String, // For production, use password_hash and hash it!
  companyName: String,
  organization: String,
  jobTitle: String,
  experience: String,
  skills: String,
  location: {
    city: String,
    province: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  agreeToTerms: Boolean,
  newsletterSubscribe: Boolean,
  userType: { type: String, enum: ['jobseeker', 'employer'], default: 'jobseeker', required = true },
  provider: String,
  email_verified: {
    type: Boolean,
    default: false
  },
  profile_picture: {
    type: String,
    default: null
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
      default: 'UTC'
    },
  },
  email_notifications: {
      type: Boolean,
      default: true
  },
  push_notifications: {
    type: Boolean,
    default: true
  },
  job_alerts: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'deleted'],
    default: 'active'
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  },
  last_login: {
    type: Date,
    default: null
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('User', userSchema);