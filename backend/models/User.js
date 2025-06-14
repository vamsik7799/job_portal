// backend/models/User.js (Fixed - Remove Duplicate Index)
// ================================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');


const userSchema = new mongoose.Schema({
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
    unique: true,  // This creates an index automatically
    lowercase: true, 
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
  },
  password: {
    type: String,
    required: function() {
      // Password not required if user signed up with social auth
      return !this.social_auth.google.id && !this.social_auth.linkedin.id;
    },
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  
  // Job-specific fields (keeping your existing structure)
  companyName: {
    type: String,
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  organization: {
    type: String,
    trim: true,
    maxlength: [100, 'Organization cannot exceed 100 characters']
  },
  jobTitle: {
    type: String,
    trim: true,
    maxlength: [100, 'Job title cannot exceed 100 characters']
  },
  experience: {
    type: String,
    trim: true
  },
  skills: {
    type: String,
    trim: true,
    maxlength: [500, 'Skills cannot exceed 500 characters']
  },
  
  // Location (keeping your existing structure with coordinates)
  /*
  location: {
    city: {
      type: String,
      trim: true
    },
    province: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      trim: true
    },
    coordinates: {
      lat: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      lng: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    }
  },
  */
  location: {
    city: { type: String, default: '' },
    province: { type: String, default: '' },
    country: { type: String, default: '' },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    }
  },
  // User preferences
  agreeToTerms: {
    type: Boolean,
    required: [true, 'You must agree to terms and conditions']
  },
  newsletterSubscribe: {
    type: Boolean,
    default: false
  },
  
  // User type
  userType: { 
    type: String, 
    enum: {
      values: ['jobseeker', 'employer'],
      message: 'User type must be jobseeker or employer'
    },
    default: 'jobseeker', 
    required: true 
  },
  
  // Authentication
  provider: {
    type: String,
    enum: ['local', 'google', 'linkedin', 'email'],
    default: 'local'
  },
  email_verified: {
    type: Boolean,
    default: false
  },
  
  // Profile
  profile_picture: {
    type: String,
    default: null
  },
  
  // Social authentication (keeping your existing structure)
  social_auth: {
    google: {
      id: String,
      email: String,
      picture: String
    },
    linkedin: {
      id: String,
      public_profile_url: String,
      email: String // Added email for consistency
    }
  },
  
  // User preferences (keeping your existing structure)
  preferences: {
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'fr', 'es'] // Add supported languages
    },
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  
  // Notification settings (keeping your existing structure)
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
  
  // Status management (keeping your existing structure)
  status: {
    type: String,
    enum: {
      values: ['active', 'inactive', 'suspended', 'deleted'],
      message: 'Status must be active, inactive, suspended, or deleted'
    },
    default: 'active'
  },
  
  // Enhanced security features
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  
  // Email verification
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  
  // Password reset
  passwordResetToken: String,
  passwordResetExpires: Date,
  
  // Timestamps (keeping your existing structure)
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
}, { 
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      // Remove sensitive information when converting to JSON
      delete ret.password;
      delete ret.emailVerificationToken;
      delete ret.passwordResetToken;
      delete ret.loginAttempts;
      delete ret.lockUntil;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Only add indexes that are NOT automatically created by unique/required fields
// Remove the email index since unique: true already creates it
userSchema.index({ userType: 1 });
userSchema.index({ status: 1 });
userSchema.index({ created_at: -1 });
userSchema.index({ 'social_auth.google.id': 1 });
userSchema.index({ 'social_auth.linkedin.id': 1 });
userSchema.index({ 'location.city': 1, 'location.province': 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for account lock status
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password (keeping your existing logic)
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  
  try {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const salt = await bcrypt.genSalt(saltRounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update timestamp
userSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to increment login attempts and lock account if necessary
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 }
  });
};

module.exports = mongoose.model('User', userSchema);

/*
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
  userType: { type: String, enum: ['jobseeker', 'employer'], default: 'jobseeker', required: true },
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


*/