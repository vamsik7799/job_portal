
//backend/models/CompanyProfile.js
const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema({
  company_name: { type: String, required: true },
  industry: { type: String, required: true },
  company_size: { type: String, required: true },
  founded_year: Number,
  website: { type: String, required: true },
  description: { type: String, required: true, minlength: 100 },
  location: { type: String, required: true },
  headquarters: String,
  contact_email: { type: String, required: true },
  contact_phone: String,
  contact_person: { type: String, required: true },
  logo_url: String,
  benefits: [String],
  company_values: String,
  work_environment: String,
  social_media: {
    linkedin: String,
    twitter: String,
    facebook: String
  },
  verification_status: { 
    type: String, 
    enum: ['pending', 'verified', 'rejected'], 
    default: 'pending' 
  }
}, { timestamps: true });

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);