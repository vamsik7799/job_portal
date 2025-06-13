// backend/models/Job.js
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Job title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  requirements: {
    type: String,
    required: [true, 'Job requirements are required'],
    maxlength: [3000, 'Requirements cannot exceed 3000 characters']
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to employer user
    required: true
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    city: String,
    province: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    isRemote: {
      type: Boolean,
      default: false
    }
  },
  salary: {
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
  jobType: {
    type: String,
    enum: {
      values: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'],
      message: 'Invalid job type'
    },
    required: true
  },
  experience: {
    min: {
      type: Number,
      min: 0,
      default: 0
    },
    max: Number
  },
  skills: [String],
  benefits: [String],
  industry: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: {
      values: ['draft', 'active', 'paused', 'closed', 'expired'],
      message: 'Invalid job status'
    },
    default: 'active'
  },
  applicationDeadline: {
    type: Date,
    validate: {
      validator: function(date) {
        return !date || date > new Date();
      },
      message: 'Application deadline must be in the future'
    }
  },
  applicationsCount: {
    type: Number,
    default: 0
  },
  viewsCount: {
    type: Number,
    default: 0
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
jobSchema.index({ company: 1, status: 1 });
jobSchema.index({ status: 1, created_at: -1 });
jobSchema.index({ 'location.city': 1, 'location.province': 1 });
jobSchema.index({ industry: 1, category: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ title: 'text', description: 'text' });

// Virtual for days since posted
jobSchema.virtual('daysSincePosted').get(function() {
  return Math.floor((Date.now() - this.created_at) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Job', jobSchema);
