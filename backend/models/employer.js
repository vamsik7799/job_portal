// backend/models/Employer.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const employerSchema = new mongoose.Schema({
  // Authentication
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  
  // Company Information
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
    trim: true
  },
  website: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    enum: ['technology', 'finance', 'healthcare', 'education', 'retail', 'manufacturing', 'consulting', 'other']
  },
  size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  logo: {
    type: String
  },
  
  // Contact Information
  contactEmail: {
    type: String,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  
  // Verification & Status
  domainVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: {
    type: String,
    select: false
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  
  // Settings
  notifications: {
    newApplications: { type: Boolean, default: true },
    applicationStatusUpdates: { type: Boolean, default: true },
    jobExpiryReminders: { type: Boolean, default: true },
    weeklyReports: { type: Boolean, default: false },
    candidateMessages: { type: Boolean, default: true }
  },
  
  privacy: {
    showCompanyName: { type: Boolean, default: true },
    showLocation: { type: Boolean, default: true },
    allowDirectContact: { type: Boolean, default: false },
    hideFromCompetitors: { type: Boolean, default: false }
  },
  
  // Stats
  stats: {
    totalJobs: { type: Number, default: 0 },
    totalApplications: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for profile completion percentage
employerSchema.virtual('profileCompletion').get(function() {
  let completion = 0;
  const fields = [
    'companyName', 'description', 'website', 'industry', 
    'size', 'location', 'contactEmail'
  ];
  
  fields.forEach(field => {
    if (this[field]) completion += 12.5;
  });
  
  if (this.logo) completion += 12.5;
  if (this.domainVerified) completion += 12.5;
  
  return Math.round(completion);
});

// Hash password before saving
employerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
employerSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Employer', employerSchema);