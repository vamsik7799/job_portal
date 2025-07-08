// backend/models/CompanyProfile.js  
const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema({
  // 🔒 CRITICAL FIX: User Association (single company per user)
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    unique: true  // Enforces single company per employer at DB level
  },
  
  // 📝 BASIC COMPANY INFO (Fixed naming to match frontend expectations)
  companyName: { type: String, required: true },        // ✅ Fixed: was company_name
  industry: { type: String, required: true },           // ✅ Already correct
  companySize: { type: String, required: true },        // ✅ Fixed: was company_size
  foundedYear: Number,                                   // ✅ Fixed: was founded_year
  website: { type: String, required: true },            // ✅ Already correct
  description: { type: String, required: true, minlength: 100 },
  location: { type: String, required: true },           // ✅ Already correct
  headquarters: String,                                  // ✅ Already correct
  
  // 📞 CONTACT INFORMATION (Fixed naming)
  contactEmail: { type: String, required: true },       // ✅ Fixed: was contact_email
  contactPhone: String,                                  // ✅ Fixed: was contact_phone
  contactPerson: { type: String, required: true },      // ✅ Fixed: was contact_person
  
  // 🎨 BRANDING & MEDIA
  logoUrl: String,                                       // ✅ Fixed: was logo_url
  companyImages: [String],                               // 🆕 Additional company images
  
  // 💼 COMPANY CULTURE & VALUES
  benefits: [String],                                    // ✅ Already correct
  companyValues: String,                                 // ✅ Fixed: was company_values
  workEnvironment: String,                               // ✅ Fixed: was work_environment
  mission: String,                                       // 🆕 Mission statement
  vision: String,                                        // 🆕 Vision statement
  
  // 🌐 SOCIAL MEDIA (Fixed naming)
  socialMedia: {                                         // ✅ Fixed: was social_media
    linkedin: String,
    twitter: String,
    facebook: String,
    instagram: String                                    // 🆕 Added Instagram
  },
  
  // 🔒 ENHANCED VERIFICATION SYSTEM
  verificationStatus: {                                  // ✅ Fixed: was verification_status
    type: String, 
    enum: ['pending', 'verified', 'rejected'], 
    default: 'pending' 
  },
  verificationMethod: {                                  // 🆕 How verification was done
    type: String,
    enum: ['email_domain', 'business_registration', 'admin_review', 'linkedin_company'],
    default: 'email_domain'
  },
  verificationDocuments: [String],                       // 🆕 Uploaded document URLs
  verificationDate: Date,                                // 🆕 When verification was completed
  verificationNotes: String,                             // 🆕 Admin notes for verification
  businessRegistrationNumber: String,                    // 🆕 Business registration number
  taxId: String,                                         // 🆕 Tax identification number
  
  // 📊 PROFILE ANALYTICS
  profileCompletionScore: {                              // 🆕 Cached completion percentage
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  profileViews: { type: Number, default: 0 },            // 🆕 How many times profile was viewed
  lastUpdated: { type: Date, default: Date.now },       // 🆕 Last profile update
  
  // 🎯 ADDITIONAL BUSINESS INFO
  employeeCount: Number,                                 // 🆕 Actual employee count
  revenue: String,                                       // 🆕 Revenue range
  isPublicCompany: { type: Boolean, default: false },   // 🆕 Public vs private company
  stockSymbol: String,                                   // 🆕 Stock ticker if public
  
  // 🔍 SEO & DISCOVERABILITY
  keywords: [String],                                    // 🆕 Search keywords
  specialties: [String],                                 // 🆕 Company specialties
  companyType: {                                         // 🆕 Type of company
    type: String,
    enum: ['startup', 'small_business', 'corporation', 'non_profit', 'government', 'other'],
    default: 'startup'
  },
  
  // 🌍 LOCATION DETAILS
  timezone: String,                                      // 🆕 Company timezone
  country: String,                                       // 🆕 Country
  state: String,                                         // 🆕 State/Province
  city: String,                                          // 🆕 City
  
  // 🏢 OFFICE & WORK CULTURE
  officeLocations: [{                                    // 🆕 Multiple office locations
    name: String,
    address: String,
    city: String,
    state: String,
    country: String,
    isHeadquarters: { type: Boolean, default: false }
  }],
  workPolicy: {                                          // 🆕 Work arrangement policy
    type: String,
    enum: ['remote', 'hybrid', 'on_site', 'flexible'],
    default: 'hybrid'
  },
  
  // 📈 COMPANY STATUS
  isActive: { type: Boolean, default: true },            // 🆕 Active company status
  isVerifiedEmployer: { type: Boolean, default: false }, // 🆕 Verified employer badge
  subscriptionPlan: {                                    // 🆕 Subscription plan
    type: String,
    enum: ['free', 'basic', 'premium', 'enterprise'],
    default: 'free'
  }
  
}, { 
  timestamps: true,
  // 🆕 Add indexes for better query performance
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 🔒 DATABASE CONSTRAINTS
// Ensure single company per user at database level
companyProfileSchema.index({ userId: 1 }, { unique: true });

// Index for faster lookups
companyProfileSchema.index({ verificationStatus: 1 });
companyProfileSchema.index({ industry: 1 });
companyProfileSchema.index({ location: 1 });

// 📊 VIRTUAL: Dynamic Profile Completion Calculation
companyProfileSchema.virtual('completionPercentage').get(function() {
  // Required fields (70% of total score)
  const requiredFields = [
    this.companyName,
    this.industry,
    this.companySize,
    this.website,
    this.description,
    this.location,
    this.contactEmail,
    this.contactPerson
  ];
  
  // Optional fields (30% of total score)
  const optionalFields = [
    this.logoUrl,
    this.headquarters,
    this.foundedYear,
    this.companyValues,
    this.mission,
    this.benefits && this.benefits.length > 0,
    this.socialMedia && (this.socialMedia.linkedin || this.socialMedia.twitter),
    this.officeLocations && this.officeLocations.length > 0
  ];
  
  // Calculate completion percentage
  const filledRequired = requiredFields.filter(field => 
    field && field.toString().trim().length > 0
  ).length;
  
  const filledOptional = optionalFields.filter(field => 
    field && (typeof field === 'boolean' ? field : field.toString().trim().length > 0)
  ).length;
  
  const requiredScore = (filledRequired / requiredFields.length) * 70;
  const optionalScore = (filledOptional / optionalFields.length) * 30;
  
  return Math.round(requiredScore + optionalScore);
});

// 🔍 VIRTUAL: Company Display Name
companyProfileSchema.virtual('displayName').get(function() {
  return this.companyName || 'Unnamed Company';
});

// 🏢 VIRTUAL: Full Address
companyProfileSchema.virtual('fullAddress').get(function() {
  const parts = [this.city, this.state, this.country].filter(Boolean);
  return parts.join(', ') || this.location || 'Location not specified';
});

// 📝 PRE-SAVE MIDDLEWARE: Update completion score and last updated
companyProfileSchema.pre('save', function(next) {
  // Update cached completion score
  this.profileCompletionScore = this.completionPercentage;
  
  // Update last updated timestamp
  this.lastUpdated = new Date();
  
  // Auto-verify if email domain matches website domain
  if (this.contactEmail && this.website && this.verificationStatus === 'pending') {
    const emailDomain = this.contactEmail.split('@')[1];
    const websiteDomain = this.website
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];
    
    if (emailDomain === websiteDomain) {
      this.verificationMethod = 'email_domain';
      this.verificationStatus = 'verified';
      this.verificationDate = new Date();
      this.verificationNotes = 'Auto-verified via email domain match';
    }
  }
  
  next();
});

// 📊 STATIC METHODS: Utility functions
companyProfileSchema.statics.findByUserId = function(userId) {
  return this.findOne({ userId });
};

companyProfileSchema.statics.getVerificationStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$verificationStatus',
        count: { $sum: 1 }
      }
    }
  ]);
};

companyProfileSchema.statics.searchCompanies = function(searchTerm, filters = {}) {
  const query = {
    $and: [
      { isActive: true },
      {
        $or: [
          { companyName: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { industry: { $regex: searchTerm, $options: 'i' } },
          { keywords: { $in: [new RegExp(searchTerm, 'i')] } }
        ]
      }
    ]
  };
  
  // Add filters
  if (filters.industry) query.$and.push({ industry: filters.industry });
  if (filters.location) query.$and.push({ location: { $regex: filters.location, $options: 'i' } });
  if (filters.companySize) query.$and.push({ companySize: filters.companySize });
  if (filters.verificationStatus) query.$and.push({ verificationStatus: filters.verificationStatus });
  
  return this.find(query).sort({ profileCompletionScore: -1, createdAt: -1 });
};

// 🎯 INSTANCE METHODS: Profile-specific functions
companyProfileSchema.methods.canPostJobs = function() {
  // Company can post jobs if verified and profile is at least 60% complete
  return this.verificationStatus === 'verified' && this.completionPercentage >= 60;
};

companyProfileSchema.methods.incrementViews = function() {
  this.profileViews += 1;
  return this.save();
};

companyProfileSchema.methods.updateVerificationStatus = function(status, method, notes) {
  this.verificationStatus = status;
  this.verificationMethod = method;
  this.verificationNotes = notes;
  
  if (status === 'verified') {
    this.verificationDate = new Date();
    this.isVerifiedEmployer = true;
  }
  
  return this.save();
};

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);