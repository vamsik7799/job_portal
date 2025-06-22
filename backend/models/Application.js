// backend/models/Application.js
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job is required'],
    index: true
  },
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employer',
    required: [true, 'Employer is required'],
    index: true
  },
  
  // Candidate Information
  candidateName: {
    type: String,
    required: [true, 'Candidate name is required'],
    trim: true,
    maxlength: [100, 'Candidate name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    index: true
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  
  // Application Content
  coverLetter: {
    type: String,
    maxlength: [2000, 'Cover letter cannot exceed 2000 characters'],
    trim: true
  },
  resume: {
    filename: {
      type: String,
      required: [true, 'Resume filename is required']
    },
    originalName: String,
    url: {
      type: String,
      required: [true, 'Resume URL is required']
    },
    size: Number, // in bytes
    uploadedAt: { type: Date, default: Date.now }
  },
  portfolio: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please enter a valid portfolio URL']
  },
  
  // Professional Information
  experience: {
    years: {
      type: Number,
      min: [0, 'Experience years cannot be negative'],
      max: [50, 'Experience years cannot exceed 50']
    },
    description: {
      type: String,
      maxlength: [1000, 'Experience description cannot exceed 1000 characters']
    },
    currentJobTitle: String,
    currentCompany: String
  },
  skills: [{
    type: String,
    trim: true,
    maxlength: [50, 'Skill cannot exceed 50 characters']
  }],
  education: {
    degree: String,
    field: String,
    institution: String,
    graduationYear: {
      type: Number,
      min: [1950, 'Graduation year cannot be before 1950'],
      max: [new Date().getFullYear() + 10, 'Graduation year cannot be too far in the future']
    }
  },
  
  // Application Status
  status: {
    type: String,
    enum: {
      values: ['pending', 'reviewing', 'interviewing', 'offered', 'hired', 'rejected', 'withdrawn'],
      message: 'Please select a valid application status'
    },
    default: 'pending',
    index: true
  },
  statusHistory: [{
    status: {
      type: String,
      required: true
    },
    changedAt: { 
      type: Date, 
      default: Date.now 
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employer'
    },
    notes: {
      type: String,
      maxlength: [500, 'Status notes cannot exceed 500 characters']
    }
  }],
  
  // Scoring & Assessment
  score: {
    type: Number,
    min: 0,
    max: 100
  },
  aiScore: {
    overall: {
      type: Number,
      min: 0,
      max: 100
    },
    skillsMatch: {
      type: Number,
      min: 0,
      max: 100
    },
    experienceMatch: {
      type: Number,
      min: 0,
      max: 100
    },
    educationMatch: {
      type: Number,
      min: 0,
      max: 100
    },
    calculated: { 
      type: Boolean, 
      default: false 
    },
    calculatedAt: Date
  },
  
  // Communication & Notes
  employerNotes: [{
    note: {
      type: String,
      required: true,
      maxlength: [1000, 'Note cannot exceed 1000 characters']
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employer',
      required: true
    },
    addedAt: { 
      type: Date, 
      default: Date.now 
    },
    isPrivate: {
      type: Boolean,
      default: true
    }
  }],
  
  // Interview Management
  interviews: [{
    scheduledAt: {
      type: Date,
      required: true
    },
    type: {
      type: String,
      enum: ['phone', 'video', 'in-person', 'technical', 'behavioral'],
      required: true
    },
    interviewer: {
      name: String,
      email: String,
      title: String
    },
    duration: Number, // in minutes
    location: String, // for in-person or meeting link for video
    notes: {
      type: String,
      maxlength: [2000, 'Interview notes cannot exceed 2000 characters']
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled'
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comments: String,
      recommendation: {
        type: String,
        enum: ['hire', 'no-hire', 'maybe', 'next-round']
      }
    }
  }],
  
  // Metadata
  applicationSource: {
    type: String,
    enum: ['direct', 'job-board', 'referral', 'social-media', 'company-website'],
    default: 'direct'
  },
  referredBy: String,
  
  // Consent & Legal
  consent: {
    dataProcessing: {
      type: Boolean,
      required: true,
      default: false
    },
    backgroundCheck: {
      type: Boolean,
      default: false
    },
    consentDate: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for better performance
applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ employer: 1, status: 1 });
applicationSchema.index({ email: 1, job: 1 }, { unique: true }); // Prevent duplicate applications
applicationSchema.index({ candidateName: 1 });
applicationSchema.index({ createdAt: -1 });

// Virtual for days since application
applicationSchema.virtual('daysSinceApplication').get(function() {
  const now = new Date();
  const diffTime = now - this.createdAt;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual for latest status change
applicationSchema.virtual('latestStatusChange').get(function() {
  if (this.statusHistory.length === 0) return null;
  return this.statusHistory[this.statusHistory.length - 1];
});

// Auto-populate job and employer
applicationSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'job',
    select: 'title location type status'
  }).populate({
    path: 'employer',
    select: 'companyName logo'
  });
  next();
});

// Update employer and job stats when application is created
applicationSchema.post('save', async function() {
  if (this.isNew) {
    await Promise.all([
      this.model('Employer').findByIdAndUpdate(
        this.employer,
        { $inc: { 'stats.totalApplications': 1 } }
      ),
      this.model('Job').findByIdAndUpdate(
        this.job,
        { $inc: { applicationsCount: 1 } }
      )
    ]);
  }
});

// Add status change to history when status is modified
applicationSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date()
    });
  }
  next();
});

// Static method to get applications by status
applicationSchema.statics.findByStatus = function(status, employerId) {
  const query = { status };
  if (employerId) {
    query.employer = employerId;
  }
  return this.find(query);
};

// Static method to get recent applications
applicationSchema.statics.findRecent = function(employerId, days = 7) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  const query = {
    createdAt: { $gte: cutoffDate }
  };
  
  if (employerId) {
    query.employer = employerId;
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

// Instance method to calculate match score
applicationSchema.methods.calculateMatchScore = function() {
  // This would implement AI-based scoring logic
  // For now, return a simple score based on experience and skills
  let score = 50; // base score
  
  if (this.experience.years) {
    score += Math.min(this.experience.years * 5, 30);
  }
  
  if (this.skills && this.skills.length > 0) {
    score += Math.min(this.skills.length * 2, 20);
  }
  
  if (this.education.degree) {
    score += 10;
  }
  
  if (this.portfolio) {
    score += 10;
  }
  
  this.score = Math.min(score, 100);
  return this.score;
};

module.exports = mongoose.model('Application', applicationSchema);