// backend/models/Job.js
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employer',
    required: [true, 'Employer is required'],
    index: true
  },
  
  // Basic Information
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Job title cannot exceed 100 characters'],
    index: true
  },
  department: {
    type: String,
    trim: true,
    maxlength: [50, 'Department cannot exceed 50 characters']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters'],
    index: true
  },
  type: {
    type: String,
    required: [true, 'Job type is required'],
    enum: {
      values: ['full-time', 'part-time', 'contract', 'internship', 'temporary'],
      message: 'Please select a valid job type'
    },
    index: true
  },
  remote: {
    type: Boolean,
    default: false,
    index: true
  },
  
  // Salary Information
  salary: {
    min: {
      type: Number,
      min: [0, 'Minimum salary cannot be negative']
    },
    max: {
      type: Number,
      min: [0, 'Maximum salary cannot be negative'],
      validate: {
        validator: function(value) {
          return !this.salary.min || value >= this.salary.min;
        },
        message: 'Maximum salary must be greater than or equal to minimum salary'
      }
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR']
    },
    negotiable: {
      type: Boolean,
      default: false
    },
    showSalary: {
      type: Boolean,
      default: true
    }
  },
  
  // Job Details
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [5000, 'Job description cannot exceed 5000 characters'],
    minlength: [50, 'Job description must be at least 50 characters']
  },
  requirements: [{
    type: String,
    trim: true,
    maxlength: [500, 'Requirement cannot exceed 500 characters']
  }],
  benefits: [{
    type: String,
    trim: true,
    maxlength: [200, 'Benefit cannot exceed 200 characters']
  }],
  skills: [{
    type: String,
    trim: true,
    maxlength: [50, 'Skill cannot exceed 50 characters']
  }],
  experienceLevel: {
    type: String,
    enum: {
      values: ['entry-level', 'mid-level', 'senior-level', 'executive', 'intern'],
      message: 'Please select a valid experience level'
    },
    default: 'mid-level',
    index: true
  },
  
  // Status & Lifecycle
  status: {
    type: String,
    enum: {
      values: ['draft', 'active', 'paused', 'closed', 'expired'],
      message: 'Please select a valid status'
    },
    default: 'draft',
    index: true
  },
  publishedAt: {
    type: Date,
    index: true
  },
  expiresAt: {
    type: Date,
    index: true
  },
  closedAt: Date,
  closedReason: String,
  
  // SEO & Performance
  seoScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  applicationsCount: {
    type: Number,
    default: 0,
    min: 0
  },
  saves: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // AI Generated Content
  aiGenerated: {
    description: { type: Boolean, default: false },
    requirements: { type: Boolean, default: false },
    title: { type: Boolean, default: false }
  },
  
  // Analytics
  analytics: {
    dailyViews: [{
      date: { type: Date, default: Date.now },
      views: { type: Number, default: 0 }
    }],
    sources: [{
      source: { type: String, required: true },
      visits: { type: Number, default: 0 }
    }],
    conversionRate: { type: Number, default: 0 },
    averageTimeOnPage: { type: Number, default: 0 }
  },
  
  // Additional Settings
  settings: {
    allowEasyApply: { type: Boolean, default: true },
    requireCoverLetter: { type: Boolean, default: false },
    requirePortfolio: { type: Boolean, default: false },
    autoRejectAfter: Number, // days
    sendConfirmationEmail: { type: Boolean, default: true }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for better query performance
jobSchema.index({ employer: 1, status: 1 });
jobSchema.index({ location: 1, type: 1, status: 1 });
jobSchema.index({ skills: 1, status: 1 });
jobSchema.index({ publishedAt: -1, status: 1 });
jobSchema.index({ expiresAt: 1, status: 1 });
jobSchema.index({ title: 'text', description: 'text' }); // Text search

// Virtual for applications
jobSchema.virtual('applications', {
  ref: 'Application',
  localField: '_id',
  foreignField: 'job',
  count: true
});

// Virtual for days until expiry
jobSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiresAt) return null;
  const now = new Date();
  const diffTime = this.expiresAt - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual for application conversion rate
jobSchema.virtual('conversionRate').get(function() {
  if (this.views === 0) return 0;
  return ((this.applicationsCount / this.views) * 100).toFixed(2);
});

// Auto-populate employer when querying jobs
jobSchema.pre(/^find/, function(next) {
  // Only populate if not already being populated
  if (!this.getPopulatedPaths().includes('employer')) {
    this.populate({
      path: 'employer',
      select: 'companyName logo location industry domainVerified'
    });
  }
  next();
});

// Set publishedAt when status changes to active
jobSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'active' && !this.publishedAt) {
    this.publishedAt = new Date();
    
    // Set expiry date if not set (default 30 days)
    if (!this.expiresAt) {
      this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
  }
  
  if (this.isModified('status') && this.status === 'closed' && !this.closedAt) {
    this.closedAt = new Date();
  }
  
  next();
});

// Update employer stats when job is created/updated
jobSchema.post('save', async function() {
  if (this.isNew && this.status === 'active') {
    await this.model('Employer').findByIdAndUpdate(
      this.employer,
      { $inc: { 'stats.totalJobs': 1 } }
    );
  }
});

// Static method to find active jobs
jobSchema.statics.findActive = function() {
  return this.find({ 
    status: 'active',
    $or: [
      { expiresAt: { $gt: new Date() } },
      { expiresAt: { $exists: false } }
    ]
  });
};

// Static method to find expired jobs
jobSchema.statics.findExpired = function() {
  return this.find({ 
    status: 'active',
    expiresAt: { $lt: new Date() }
  });
};

// Instance method to increment views
jobSchema.methods.incrementViews = function() {
  this.views += 1;
  
  // Update daily analytics
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayStats = this.analytics.dailyViews.find(
    stat => stat.date.getTime() === today.getTime()
  );
  
  if (todayStats) {
    todayStats.views += 1;
  } else {
    this.analytics.dailyViews.push({
      date: today,
      views: 1
    });
  }
  
  return this.save();
};

module.exports = mongoose.model('Job', jobSchema);