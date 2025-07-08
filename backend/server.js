//backend/server.js - UPDATED VERSION
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');

// Import routes and middleware
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const companiesRoutes = require('./routes/companies'); // 🆕 NEW: Company routes
const { auth, requireEmployer } = require('./middleware/auth');

// Import models
const User = require('./models/User');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ===== CORE ROUTES =====
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/companies', companiesRoutes); // 🆕 NEW: Company profile routes

// ===== UNIFIED PROFILE ENDPOINTS =====

// Get user profile (works for both job seekers and employers)
app.get('/api/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        companyName: user.companyName,
        organization: user.organization,
        jobTitle: user.jobTitle,
        experience: user.experience,
        skills: user.skills,
        phone: user.phone,
        location: user.location,
        profilePicture: user.profile_picture,
        emailVerified: user.email_verified,
        createdAt: user.created_at,
        lastLogin: user.last_login
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Update user profile
app.put('/api/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update allowed fields
    const allowedFields = [
      'firstName', 'lastName', 'phone', 'companyName', 'organization', 
      'jobTitle', 'experience', 'skills', 'location'
    ];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });
    
    user.updated_at = new Date();
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        companyName: user.companyName,
        organization: user.organization
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// ===== EMPLOYER-ONLY ENDPOINTS =====

// Get employer's jobs
app.get('/api/jobs/my-jobs', auth, requireEmployer, async (req, res) => {
  try {
    const employerId = req.user.userId;
    
    // Mock data for now - replace with your actual Job model queries
    const jobs = [
      {
        id: '1',
        title: 'Senior Software Engineer',
        location: 'Toronto, ON',
        jobType: 'full-time',
        status: 'active',
        daysAgo: 5,
        applicationsCount: 12,
        employer: employerId
      },
      {
        id: '2',
        title: 'Product Manager',
        location: 'Vancouver, BC', 
        jobType: 'full-time',
        status: 'active',
        daysAgo: 10,
        applicationsCount: 8,
        employer: employerId
      },
      {
        id: '3',
        title: 'Frontend Developer',
        location: 'Montreal, QC',
        jobType: 'contract',
        status: 'paused',
        daysAgo: 15,
        applicationsCount: 6,
        employer: employerId
      }
    ];

    res.json({
      success: true,
      jobs: jobs,
      count: jobs.length
    });
  } catch (error) {
    console.error('Employer jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employer jobs',
      error: error.message
    });
  }
});

// Create new job
app.post('/api/jobs', auth, requireEmployer, async (req, res) => {
  try {
    const employerId = req.user.userId;
    const { title, description, location, jobType, salary } = req.body;
    
    // 🆕 NEW: Check if company profile exists before allowing job creation
    const CompanyProfile = require('./models/CompanyProfile');
    const companyProfile = await CompanyProfile.findOne({ userId: employerId });
    
    if (!companyProfile) {
      return res.status(403).json({
        success: false,
        message: 'Please create your company profile before posting jobs'
      });
    }
    
    if (!companyProfile.canPostJobs()) {
      return res.status(403).json({
        success: false,
        message: 'Your company profile must be verified and at least 60% complete to post jobs'
      });
    }
    
    // Mock job creation - replace with your actual Job model
    const newJob = {
      id: Date.now().toString(),
      title,
      description,
      location,
      jobType,
      salary,
      status: 'active',
      employer: employerId,
      companyId: companyProfile._id,
      createdAt: new Date(),
      applicationsCount: 0
    };
    
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job: newJob
    });
  } catch (error) {
    console.error('Job creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating job',
      error: error.message
    });
  }
});

// ===== ANALYTICS ENDPOINTS (EMPLOYER ONLY) =====

// Get dashboard analytics
app.get('/api/analytics/dashboard', auth, requireEmployer, async (req, res) => {
  try {
    const employerId = req.user.userId;
    
    // 🆕 NEW: Include company profile completion in analytics
    const CompanyProfile = require('./models/CompanyProfile');
    const companyProfile = await CompanyProfile.findOne({ userId: employerId });
    
    // Mock analytics data - replace with actual calculations
    const stats = {
      success: true,
      totalJobs: 5,
      activeJobs: 3,
      totalApplications: 24,
      newApplications: 8,
      responseRate: 75,
      averageTimeToHire: 14,
      jobsThisMonth: 2,
      applicationsThisWeek: 12,
      // 🆕 NEW: Company profile info
      companyProfileExists: !!companyProfile,
      profileCompletion: companyProfile?.profileCompletionScore || 0,
      canPostJobs: companyProfile?.canPostJobs() || false
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard analytics',
      error: error.message
    });
  }
});

// Get company analytics
app.get('/api/analytics/company', auth, requireEmployer, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    const analytics = {
      success: true,
      timeframe,
      metrics: {
        jobViews: 1250,
        applications: 89,
        hires: 3,
        conversionRate: 3.4
      }
    };
    
    res.json(analytics);
  } catch (error) {
    console.error('Company analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching company analytics',
      error: error.message
    });
  }
});

// ===== AI ENDPOINTS (EMPLOYER ONLY) =====

// Generate job description
app.post('/api/ai/generate-description', auth, requireEmployer, async (req, res) => {
  try {
    const { jobTitle, requirements } = req.body;
    
    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Job title is required'
      });
    }
    
    // Mock AI-generated content
    const generatedDescription = {
      success: true,
      jobDescription: {
        title: jobTitle,
        overview: `We are seeking a talented ${jobTitle} to join our dynamic team. This full-time position offers an exciting opportunity to contribute to innovative projects.`,
        responsibilities: [
          `Lead ${jobTitle.toLowerCase()} projects from conception to completion`,
          'Collaborate with cross-functional teams',
          'Analyze requirements and propose solutions',
          'Mentor junior team members'
        ],
        requirements: requirements ? requirements.split(',').map(req => req.trim()) : [
          'Bachelor\'s degree in relevant field',
          '3+ years of experience',
          'Strong analytical skills',
          'Excellent communication abilities'
        ]
      }
    };
    
    res.json(generatedDescription);
  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating job description',
      error: error.message
    });
  }
});

// Calculate SEO score
app.post('/api/ai/seo/score', auth, requireEmployer, async (req, res) => {
  try {
    const { title, description, keywords } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }
    
    // Mock SEO scoring
    const score = Math.floor(Math.random() * 40) + 60; // Random score 60-100
    
    const seoResult = {
      success: true,
      score,
      grade: score >= 80 ? 'A' : score >= 60 ? 'B' : 'C',
      suggestions: [
        'Include more specific technical requirements',
        'Add information about company benefits',
        'Use more inclusive language'
      ]
    };
    
    res.json(seoResult);
  } catch (error) {
    console.error('SEO scoring error:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating SEO score',
      error: error.message
    });
  }
});

// 🆕 NEW: Additional AI endpoints for company profiles
app.post('/api/ai/generate-company-description', auth, requireEmployer, async (req, res) => {
  try {
    const { companyName, industry, companySize } = req.body;
    
    const mockDescription = `${companyName || 'Our company'} is a leading ${industry || 'technology'} company dedicated to transforming how businesses operate through innovative solutions. With a team of ${companySize || '50+'} talented professionals, we're revolutionizing the ${industry || 'industry'} space with our unique approach to innovation and customer success.`;
    
    res.json({
      success: true,
      data: { 
        suggestions: [mockDescription]
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating company description',
      error: error.message
    });
  }
});

app.post('/api/ai/suggest-benefits', auth, requireEmployer, async (req, res) => {
  try {
    const { industry, companySize } = req.body;
    
    const benefits = [
      'Competitive Health Insurance',
      'Dental & Vision Coverage', 
      'RRSP Matching',
      'Flexible Work Hours',
      'Remote Work Options',
      'Professional Development Budget',
      'Mental Health Support',
      'Wellness Programs'
    ];
    
    res.json({
      success: true,
      data: { suggestions: benefits }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error suggesting benefits',
      error: error.message
    });
  }
});

// ===== EXISTING ENDPOINTS =====

// Health check
app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose');
  
  res.json({
    success: true,
    message: 'WorkEthnic Backend Server is running',
    authSystem: 'Unified System',
    database: {
      status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      name: mongoose.connection.name
    },
    routes: {
      core: ['/api/auth', '/api/profile', '/api/jobs', '/api/applications', '/api/analytics', '/api/ai', '/api/companies'] // 🆕 Added companies
    },
    features: {
      unifiedAuth: 'Active',
      roleBasedAccess: 'Active',
      analytics: 'Active',
      aiTools: 'Active',
      companyProfiles: 'Active' // 🆕 NEW
    }
  });
});

// Save signup (keep your existing endpoint)
app.post('/api/save-signup', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ success: true, user, message: 'Signup data saved!' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }
    res.status(500).json({ success: false, message: 'Failed to save signup data.', error: err.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Handle 404 routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 WorkEthnic Backend running on port ${PORT}`);
  console.log(`📋 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`\n🔐 UNIFIED AUTHENTICATION:`);
  console.log(`   📝 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`   👤 Profile: http://localhost:${PORT}/api/profile`);
  console.log(`\n💼 EMPLOYER FEATURES:`);
  console.log(`   💼 My Jobs: http://localhost:${PORT}/api/jobs/my-jobs`);
  console.log(`   🏢 Company Profile: http://localhost:${PORT}/api/companies/profile`); // 🆕 NEW
  console.log(`   📊 Analytics: http://localhost:${PORT}/api/analytics/dashboard`);
  console.log(`   🤖 AI Tools: http://localhost:${PORT}/api/ai/generate-description`);
  console.log(`\n✅ Server started in UNIFIED SYSTEM mode`);
  console.log(`📍 Ready for requests with Company Profile support!`); // 🆕 UPDATED
});

module.exports = app;