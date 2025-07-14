// backend/models/Job.js - Updated to match your existing schema
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  // Company References - Matching your schema
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company', // Assuming you have a Company model
    required: [true, 'Company reference is required'],
    index: true
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  
  // Basic Information - Matching your schema
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    minlength: [3, 'Job title must be at least 3 characters'],
    maxlength: [100, 'Job title cannot exceed 100 characters'],
    index: true
  },
  
  // Location - Exactly matching your schema
  location: {
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [50, 'City cannot exceed 50 characters']
    },
    province: {
      type: String,
      required: [true, 'Province is required'],
      trim: true,
      maxlength: [50, 'Province cannot exceed 50 characters']
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      default: 'Canada',
      maxlength: [50, 'Country cannot exceed 50 characters']
    },
    isRemote: {
      type: Boolean,
      required: [true, 'Remote option is required'],
      default: false,
      index: true
    }
  },
  
  // Job Details - Matching your schema
  jobType: {
    type: String,
    required: [true, 'Job type is required'],
    enum: {
      values: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'],
      message: 'Please select a valid job type'
    },
    index: true
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
    enum: {
      values: [
        'Technology', 'Finance', 'Healthcare', 'Education', 'Marketing',
        'Manufacturing', 'Retail', 'Consulting', 'Media', 'Real Estate'
      ],
      message: 'Please select a valid industry'
    },
    index: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: [
        'Software Development', 'Data Science', 'Design', 'Marketing',
        'Sales', 'Finance', 'Human Resources', 'Operations', 'Customer Service'
      ],
      message: 'Please select a valid category'
    },
    index: true
  },
  
  // Salary - Exactly matching your schema (all required)
  salary: {
    min: {
      type: Number,
      required: [true, 'Minimum salary is required'],
      min: [0, 'Minimum salary cannot be negative']
    },
    max: {
      type: Number,
      required: [true, 'Maximum salary is required'],
      min: [0, 'Maximum salary cannot be negative'],
      validate: {
        validator: function(value) {
          return value >= this.salary.min;
        },
        message: 'Maximum salary must be greater than or equal to minimum salary'
      }
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      enum: ['CAD', 'USD', 'EUR', 'GBP'],
      default: 'CAD'
    },
    period: {
      type: String,
      required: [true, 'Salary period is required'],
      enum: ['yearly', 'monthly', 'hourly'],
      default: 'yearly'
    }
  },
  
  // Experience - Exactly matching your schema (min/max only)
  experience: {
    min: {
      type: Number,
      required: [true, 'Minimum experience is required'],
      default: 0,
      min: [0, 'Minimum experience cannot be negative']
    },
    max: {
      type: Number,
      required: [true, 'Maximum experience is required'],
      min: [0, 'Maximum experience cannot be negative'],
      validate: {
        validator: function(value) {
          return value >= this.experience.min;
        },
        message: 'Maximum experience must be greater than or equal to minimum experience'
      }
    }
  },
  
  // Content Fields - Matching your schema
  description: {
    type: String,
    required: [true, 'Job description is required'],
    minlength: [100, 'Job description must be at least 100 characters'],
    maxlength: [5000, 'Job description cannot exceed 5000 characters']
  },
  requirements: {
    type: String,
    required: [true, 'Requirements are required'],
    minlength: [50, 'Requirements must be at least 50 characters'],
    maxlength: [3000, 'Requirements cannot exceed 3000 characters']
  },
  
  // Arrays - Matching your schema
  skills: [{
    type: String,
    trim: true,
    maxlength: [50, 'Skill cannot exceed 50 characters']
  }],
  benefits: [{
    type: String,
    trim: true,
    maxlength: [200, 'Benefit cannot exceed 200 characters']
  }],
  
  // Application Details - Matching your schema
  applicationDeadline: {
    type: Date,
    required: [true, 'Application deadline is required'],
    index: true
  },
  
  // Status & Features - Matching your schema
  status: {
    type: String,
    enum: {
      values: ['draft', 'active', 'paused', 'closed', 'expired'],
      message: 'Please select a valid status'
    },
    default: 'active',
    index: true
  },
  isFeatured: {
    type: Boolean,
    required: [true, 'Featured status is required'],
    default: false,
    index: true
  },
  isUrgent: {
    type: Boolean,
    required: [true, 'Urgent status is required'],
    default: false,
    index: true
  },
  
  // Counters - Matching your schema
  applicationsCount: {
    type: Number,
    required: [true, 'Applications count is required'],
    default: 0,
    min: 0
  },
  viewsCount: {
    type: Number,
    required: [true, 'Views count is required'],
    default: 0,
    min: 0
  },
  
  // Timestamps - Matching your schema (both sets)
  created_at: {
    type: Date,
    required: [true, 'Created at is required'],
    default: Date.now
  },
  updated_at: {
    type: Date,
    required: [true, 'Updated at is required'],
    default: Date.now
  }
}, {
  timestamps: true, // This creates createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Update the updated_at field on save
jobSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// Indexes for better performance - matching your schema structure
jobSchema.index({ company: 1, status: 1 });
jobSchema.index({ 'location.city': 1, 'location.province': 1, status: 1 });
jobSchema.index({ category: 1, industry: 1, status: 1 });
jobSchema.index({ skills: 1, status: 1 });
jobSchema.index({ isFeatured: 1, isUrgent: 1, status: 1 });
jobSchema.index({ created_at: -1, status: 1 });
jobSchema.index({ title: 'text', description: 'text', requirements: 'text' }); // Text search

// Virtual for full location string
jobSchema.virtual('fullLocation').get(function() {
  return `${this.location.city}, ${this.location.province}, ${this.location.country}`;
});

// Virtual for salary range display
jobSchema.virtual('salaryDisplay').get(function() {
  const { min, max, currency, period } = this.salary;
  return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()} per ${period}`;
});

// Virtual for experience range display
jobSchema.virtual('experienceDisplay').get(function() {
  const { min, max } = this.experience;
  if (min === max) {
    return `${min} ${min === 1 ? 'year' : 'years'}`;
  }
  return `${min}-${max} years`;
});

// Static method to find active jobs
jobSchema.statics.findActive = function() {
  return this.find({ 
    status: 'active',
    applicationDeadline: { $gt: new Date() }
  });
};

// Static method to find featured jobs
jobSchema.statics.findFeatured = function() {
  return this.find({ 
    status: 'active',
    isFeatured: true,
    applicationDeadline: { $gt: new Date() }
  });
};

// Static method to find urgent jobs
jobSchema.statics.findUrgent = function() {
  return this.find({ 
    status: 'active',
    isUrgent: true,
    applicationDeadline: { $gt: new Date() }
  });
};

// Instance method to increment views
jobSchema.methods.incrementViews = function() {
  this.viewsCount += 1;
  return this.save();
};

// Instance method to increment applications
jobSchema.methods.incrementApplications = function() {
  this.applicationsCount += 1;
  return this.save();
};

module.exports = mongoose.model('Job', jobSchema);