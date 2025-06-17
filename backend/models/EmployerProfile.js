
//backend/models/EmployerProfile.js

const mongoose = require('mongoose');
const employerProfileSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyProfile', required: true },
  full_name: { type: String, required: true },
  job_title: { type: String, required: true },
  work_email: { type: String, required: true },
  contact_number: String,
  department: String,
  role_level: { type: String, required: true },
  years_experience: { type: String, required: true },
  specializations: [String],
  hiring_volume: { type: String, required: true },
  territories: String,
  linkedin_url: String,
  profile_photo_url: String,
  bio: String,
  permissions: {
    can_post_jobs: { type: Boolean, default: true },
    can_view_all_applications: { type: Boolean, default: true },
    can_manage_team: { type: Boolean, default: false },
    can_access_analytics: { type: Boolean, default: true }
  },
  email_verified: { type: Boolean, default: false },
  linkedin_verified: { type: Boolean, default: false },
  company_email_domain_match: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('EmployerProfile', employerProfileSchema);