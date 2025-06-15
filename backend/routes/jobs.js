// backend/routes/jobs.js 

const express = require('express');
const Job = require('../models/Job');
const User = require('../models/User');
const { auth, requireEmployer } = require('../middleware/auth');

const router = express.Router();

// Simple validation function
const validateJobData = (req, res, next) => {
  const { title, description, requirements, jobType, industry, category } = req.body;
  const errors = [];

  if (!title || title.trim().length === 0) {
    errors.push('Job title is required');
  }
  if (!description || description.trim().length === 0) {
    errors.push('Job description is required');
  }
  if (!requirements || requirements.trim().length === 0) {
    errors.push('Job requirements are required');
  }
  if (!jobType || !['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'].includes(jobType)) {
    errors.push('Valid job type is required');
  }
  if (!industry || industry.trim().length === 0) {
    errors.push('Industry is required');
  }
  if (!category || category.trim().length === 0) {
    errors.push('Category is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors
    });
  }

  next();
};

// @desc    Get all jobs with filtering and pagination
// @route   GET /api/jobs
// @access  Public
router.get('/', async (req, res) => {
  try {
    console.log('📥 GET /api/jobs - Fetching jobs...');
    
    const { 
      page = 1, 
      limit = 10, 
      search, 
      location, 
      jobType, 
      industry, 
      salaryMin, 
      salaryMax,
      remote 
    } = req.query;

    // Build filter object
    const filter = { status: 'active' };
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (location) {
      filter.$or = [
        { 'location.city': { $regex: location, $options: 'i' } },
        { 'location.province': { $regex: location, $options: 'i' } }
      ];
    }
    
    if (jobType) filter.jobType = jobType;
    if (industry) filter.industry = industry;
    if (remote === 'true') filter['location.isRemote'] = true;
    
    if (salaryMin || salaryMax) {
      filter.salary = {};
      if (salaryMin) filter.salary.min = { $gte: parseInt(salaryMin) };
      if (salaryMax) filter.salary.max = { $lte: parseInt(salaryMax) };
    }

    // Pagination
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const jobs = await Job.find(filter)
      .populate('company', 'name email company firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await Job.countDocuments(filter);

    console.log(`✅ Found ${jobs.length} jobs out of ${total} total`);

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: jobs
    });

  } catch (error) {
    console.error('❌ Jobs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching jobs',
      error: error.message
    });
  }
});

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    console.log(`📥 GET /api/jobs/${req.params.id} - Fetching single job...`);
    
    const job = await Job.findById(req.params.id)
      .populate('company', 'name email company phone firstName lastName');
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Increment views count
    job.viewsCount += 1;
    await job.save();

    console.log('✅ Job fetched successfully');

    res.json({
      success: true,
      data: job
    });

  } catch (error) {
    console.error('❌ Job fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching job',
      error: error.message
    });
  }
});

// @desc    Create new job - WITH IMPROVED DATA CLEANING
// @route   POST /api/jobs
// @access  Private (Employers only)
router.post('/', auth, requireEmployer, validateJobData, async (req, res) => {
  try {
    console.log('📝 POST /api/jobs - Creating new job...');
    console.log('👤 User ID:', req.user.userId);
    console.log('👤 User Type:', req.user.userType);
    console.log('📋 RAW Request Body:', JSON.stringify(req.body, null, 2));
    
    // Get employer details
    const employer = await User.findById(req.user.userId);
    
    if (!employer) {
      return res.status(404).json({
        success: false,
        message: 'Employer not found'
      });
    }

    console.log('🏢 Employer found:', {
      firstName: employer.firstName,
      lastName: employer.lastName,
      company: employer.company
    });
    
    // IMPROVED DATA CLEANING - LESS AGGRESSIVE, PRESERVES USER CONTENT
    const cleanJobData = {
      // FIXED: Only remove template text if it's clearly template, preserve real content
      title: req.body.title
        ?.replace(/\s*-\s*Job Title\s*$/i, '') // Only remove trailing "- Job Title"
        ?.trim() || '',
      
      // FIXED: Only clean if it starts with repeated placeholder text
      description: (() => {
        let desc = req.body.description?.trim() || '';
        // Only clean if it's clearly just repeated placeholder text
        if (desc.match(/^(Job Description\s*){3,}$/i)) {
          desc = ''; // Clear obvious placeholder
        } else if (desc.startsWith('Job Description ') && desc.length > 20) {
          // Only remove leading "Job Description " if there's actual content after
          desc = desc.replace(/^Job Description\s+/i, '').trim();
        }
        return desc;
      })(),
      
      // FIXED: Only clean if it's clearly just repeated placeholder text  
      requirements: (() => {
        let req_text = req.body.requirements?.trim() || '';
        // Only clean if it's clearly just repeated placeholder text
        if (req_text.match(/^(Requirements\s*){3,}$/i)) {
          req_text = ''; // Clear obvious placeholder
        } else if (req_text.startsWith('Requirements ') && req_text.length > 15) {
          // Only remove leading "Requirements " if there's actual content after
          req_text = req_text.replace(/^Requirements\s+/i, '').trim();
        }
        return req_text;
      })(),
      
      // Company info - FIXED PRIORITY ORDER
      company: req.user.userId,
      companyName: employer.company || 
                   req.body.companyName || 
                   employer.companyName || 
                   `${employer.firstName} ${employer.lastName}`,
      
      // Location - ensure proper structure
      location: {
        city: req.body.location?.city || req.body.city || '',
        province: req.body.location?.province || req.body.province || '',
        country: req.body.location?.country || req.body.country || 'Canada',
        isRemote: Boolean(req.body.location?.isRemote || req.body.isRemote),
        coordinates: req.body.location?.coordinates || undefined
      },
      
      // Salary - ensure numbers not strings
      salary: {
        min: req.body.salary?.min ? parseInt(req.body.salary.min) : 
             req.body.salaryMin ? parseInt(req.body.salaryMin) : undefined,
        max: req.body.salary?.max ? parseInt(req.body.salary.max) : 
             req.body.salaryMax ? parseInt(req.body.salaryMax) : undefined,
        currency: req.body.salary?.currency || req.body.currency || 'CAD',
        period: req.body.salary?.period || req.body.salaryPeriod || 'yearly'
      },
      
      // Job details
      jobType: req.body.jobType,
      industry: req.body.industry,
      category: req.body.category,
      
      // Experience - ensure proper structure
      experience: {
        min: req.body.experience?.min ? parseInt(req.body.experience.min) : 
             req.body.experienceMin ? parseInt(req.body.experienceMin) : 0,
        max: req.body.experience?.max ? parseInt(req.body.experience.max) : 
             req.body.experienceMax ? parseInt(req.body.experienceMax) : undefined
      },
      
      // Arrays - ensure they're properly formatted
      skills: Array.isArray(req.body.skills) ? req.body.skills : 
              typeof req.body.skills === 'string' ? 
              req.body.skills.split(',').map(s => s.trim()).filter(s => s) : [],
              
      benefits: Array.isArray(req.body.benefits) ? req.body.benefits :
                typeof req.body.benefits === 'string' ? 
                req.body.benefits.split(',').map(b => b.trim()).filter(b => b) : [],
      
      // Optional fields
      applicationDeadline: req.body.applicationDeadline ? 
                          new Date(req.body.applicationDeadline) : undefined,
      isUrgent: Boolean(req.body.isUrgent),
      isFeatured: Boolean(req.body.isFeatured),
      status: req.body.status || 'active'
    };

    // ADDITIONAL VALIDATION: Check if required fields are empty after cleaning
    const requiredFields = ['title', 'description', 'requirements'];
    const emptyFields = requiredFields.filter(field => !cleanJobData[field] || cleanJobData[field].trim() === '');

    if (emptyFields.length > 0) {
      console.log('❌ Empty required fields after cleaning:', emptyFields);
      return res.status(400).json({
        success: false,
        message: 'Required fields are empty after processing',
        errors: emptyFields.map(field => `${field} is required and cannot be empty`),
        receivedData: {
          title: req.body.title,
          description: req.body.description,
          requirements: req.body.requirements
        },
        cleanedData: {
          title: cleanJobData.title,
          description: cleanJobData.description,
          requirements: cleanJobData.requirements
        }
      });
    }

    // Remove empty nested objects and undefined values
    if (cleanJobData.salary && Object.values(cleanJobData.salary).every(v => v === undefined || v === '')) {
      delete cleanJobData.salary;
    }
    
    if (cleanJobData.experience && Object.values(cleanJobData.experience).every(v => v === undefined || v === 0)) {
      delete cleanJobData.experience;
    }

    // Remove undefined values
    Object.keys(cleanJobData).forEach(key => {
      if (cleanJobData[key] === undefined) {
        delete cleanJobData[key];
      }
    });

    console.log('🧹 CLEANED Job Data:', JSON.stringify(cleanJobData, null, 2));

    const job = new Job(cleanJobData);
    await job.save();

    console.log('✅ Job created successfully with ID:', job._id);

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      data: job
    });

  } catch (error) {
    console.error('❌ Job creation error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages,
        details: error.errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error creating job',
      error: error.message
    });
  }
});

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (Job owner only)
router.put('/:id', auth, requireEmployer, async (req, res) => {
  try {
    console.log(`📝 PUT /api/jobs/${req.params.id} - Updating job...`);
    
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user owns this job
    if (job.company.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    console.log('✅ Job updated successfully');

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    });

  } catch (error) {
    console.error('❌ Job update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating job',
      error: error.message
    });
  }
});

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Job owner only)
router.delete('/:id', auth, requireEmployer, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/jobs/${req.params.id} - Deleting job...`);
    
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user owns this job
    if (job.company.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    console.log('✅ Job deleted successfully');

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });

  } catch (error) {
    console.error('❌ Job deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting job',
      error: error.message
    });
  }
});

// @desc    Get employer's jobs
// @route   GET /api/jobs/employer/my-jobs
// @access  Private (Employers only)
router.get('/employer/my-jobs', auth, requireEmployer, async (req, res) => {
  try {
    console.log('📥 GET /api/jobs/employer/my-jobs - Fetching employer jobs...');
    
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const jobs = await Job.find({ company: req.user.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await Job.countDocuments({ company: req.user.userId });

    console.log(`✅ Found ${jobs.length} jobs for employer`);

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: jobs
    });

  } catch (error) {
    console.error('❌ Employer jobs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching employer jobs',
      error: error.message
    });
  }
});

module.exports = router;