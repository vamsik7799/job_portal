// backend/models/SavedJob.js
// ================================================================
const mongoose = require('mongoose');
const savedJobSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  jobSeeker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  tags: [String],
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
savedJobSchema.index({ jobSeeker: 1, job: 1 }, { unique: true });
savedJobSchema.index({ jobSeeker: 1, created_at: -1 });

module.exports = mongoose.model('SavedJob', savedJobSchema);