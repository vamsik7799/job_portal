// backend/routes/jobs.js - Updated to match your existing schema
const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, requireEmployer } = require('../middleware/auth');
const Job = require('../models/Job');
const User = require('../models/User'); // Assuming you have a User model

const router = express.Router();

// ================================================================
// VALIDATION RULES - Updated to match your schema
// ================================================================

const createJobValidation = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('companyName').trim().isLength({ min: 2, max: 100 }).withMessage('Company name must be 2-100 characters'),
  body('location.city').trim().isLength({ min: 2 }).withMessage('City is required'),
  body('location.province').trim().isLength({ min: 2 }).withMessage('Province is required'),
  body('location.country').optional().trim().isLength({ min: 2 }).withMessage('Country must be at least 2 characters'),
  body('location.isRemote').isBoolean().withMessage('Remote option must be true or false'),
  body('jobType').isIn(['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary']).withMessage('Invalid job type'),
  body('industry').isIn(['Technology', 'Finance', 'Healthcare', 'Education', 'Marketing', 'Manufacturing', 'Retail', 'Consulting', 'Media', 'Real Estate']).withMessage('Invalid industry'),
  body('category').isIn(['Software Development', 'Data Science', 'Design', 'Marketing', 'Sales', 'Finance', 'Human Resources', 'Operations', 'Customer Service']).withMessage('Invalid category'),
  body('description').trim().isLength({ min: 100, max: 5000 }).withMessage('Description must be 100-5000 characters'),
  body('requirements').trim().isLength({ min: 50, max: 3000 }).withMessage('Requirements must be 50-3000 characters'),
  
  // Salary validation - all fields required in your schema
  body('salary.min').isNumeric().isFloat({ min: 0 }).withMessage('Minimum salary must be a positive number'),
  body('salary.max').isNumeric().isFloat({ min: 0 }).withMessage('Maximum salary must be a positive number'),
  body('salary.currency').isIn(['CAD', 'USD', 'EUR', 'GBP']).withMessage('Invalid currency'),
  body('salary.period').isIn(['yearly', 'monthly', 'hourly']).withMessage('Invalid salary period'),
  
  // Experience validation - both min and max required
  body('experience.min').isNumeric().isInt({ min: 0 }).withMessage('Minimum experience must be a non-negative integer'),
  body('experience.max').isNumeric().isInt({ min: 0 }).withMessage('Maximum experience must be a non-negative integer'),
  
  // Application deadline required
  body('applicationDeadline').isISO8601().withMessage('Valid application deadline is required'),
  
  // Optional fields
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('benefits').optional().isArray().withMessage('Benefits must be an array'),
  body('isFeatured').optional().isBoolean().withMessage('Featured status must be true or false'),
  body('isUrgent').optional().isBoolean().withMessage('Urgent status must be true or false')
];

// ================================================================
// HELPER FUNCTIONS
// ================================================================

const checkEmployerAuth = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { success: false, message: 'User not found' };
    }
    if (user.userType !== 'employer') {
      return { success: false, message: 'Only employers can post jobs' };
    }
    return { success: true, user };
  } catch (error) {
    return { success: false, message: 'Error verifying employer' };
  }
};

const buildJobSearchQuery = (filters) => {
  const query = { status: 'active' };
  
  if (filters.search) {
    query.$text = { $search: filters.search };
  }
  if (filters.location) {
    query.$or = [
      { 'location.city': new RegExp(filters.location, 'i') },
      { 'location.province': new RegExp(filters.location, 'i') }
    ];
  }
  if (filters.category) {
    query.category = filters.category;
  }
  if (filters.industry) {
    query.industry = filters.industry;
  }
  if (filters.jobType) {
    query.jobType = filters.jobType;
  }
  if (filters.remote === 'true') {
    query['location.isRemote'] = true;
  }
  if (filters.salaryMin) {
    query['salary.min'] = { $gte: parseInt(filters.salaryMin) };
  }
  if (filters.salaryMax) {
    query['salary.max'] = { $lte: parseInt(filters.salaryMax) };
  }
  if (filters.experienceMin) {
    query['experience.min'] = { $lte: parseInt(filters.experienceMin) };
  }
  if (filters.experienceMax) {
    query['experience.max'] = { $gte: parseInt(filters.experienceMax) };
  }
  if (filters.skills && filters.skills.length > 0) {
    query.skills = { $in: filters.skills };
  }
  if (filters.isFeatured === 'true') {
    query.isFeatured = true;
  }
  if (filters.isUrgent === 'true') {
    query.isUrgent = true;
  }
  
  // Only active jobs with future deadlines
  query.applicationDeadline = { $gt: new Date() };
  
  return query;
};

// ================================================================
// PUBLIC ROUTES (No authentication required)
// ================================================================

// Get all jobs with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc',
      ...filters
    } = req.query;

    const query = buildJobSearchQuery(filters);
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'name logo location industry') // Populate company if you have Company model
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Job.countDocuments(query)
    ]);

    res.json({
      success: true,
      jobs,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: jobs.length,
        totalJobs: total
      }
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message
    });
  }
});

// Get single job by ID
router.get('/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    
    const job = await Job.findById(jobId)
      .populate('company', 'name logo location industry website')
      .lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Increment view count (async, don't wait)
    Job.findByIdAndUpdate(jobId, { $inc: { viewsCount: 1 } }).catch(console.error);

    res.json({
      success: true,
      job
    });
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error.message
    });
  }
});

// ================================================================
// EMPLOYER-ONLY ROUTES (Require auth + employer role)
// ================================================================

// Create new job (EMPLOYERS ONLY)
router.post('/', auth, requireEmployer, createJobValidation, async (req, res) => {
  try {
    // Validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verify employer authorization
    const employerCheck = await checkEmployerAuth(req.user.userId);
    if (!employerCheck.success) {
      return res.status(403).json({
        success: false,
        message: employerCheck.message
      });
    }

    // Additional custom validations
    if (parseInt(req.body.salary.min) > parseInt(req.body.salary.max)) {
      return res.status(400).json({
        success: false,
        message: 'Maximum salary must be greater than minimum salary'
      });
    }

    if (parseInt(req.body.experience.min) > parseInt(req.body.experience.max)) {
      return res.status(400).json({
        success: false,
        message: 'Maximum experience must be greater than minimum experience'
      });
    }

    // Check application deadline is in the future
    const deadline = new Date(req.body.applicationDeadline);
    if (deadline <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline must be in the future'
      });
    }

    // Create job data - matching your schema exactly
    const jobData = {
      title: req.body.title,
      companyName: req.body.companyName || employerCheck.user.companyName,
      company: req.user.userId, // Using user ID as company reference for now
      location: {
        city: req.body.location.city,
        province: req.body.location.province,
        country: req.body.location.country || 'Canada',
        isRemote: req.body.location.isRemote || false
      },
      jobType: req.body.jobType,
      industry: req.body.industry,
      category: req.body.category,
      description: req.body.description,
      requirements: req.body.requirements,
      salary: {
        min: parseInt(req.body.salary.min),
        max: parseInt(req.body.salary.max),
        currency: req.body.salary.currency,
        period: req.body.salary.period
      },
      experience: {
        min: parseInt(req.body.experience.min),
        max: parseInt(req.body.experience.max)
      },
      skills: req.body.skills || [],
      benefits: req.body.benefits || [],
      applicationDeadline: new Date(req.body.applicationDeadline),
      status: req.body.status || 'active',
      isFeatured: req.body.isFeatured || false,
      isUrgent: req.body.isUrgent || false,
      applicationsCount: 0,
      viewsCount: 0,
      created_at: new Date(),
      updated_at: new Date()
    };

    // Create and save job
    const job = new Job(jobData);
    await job.save();

    // Populate company data for response
    await job.populate('company', 'name logo location industry');

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job
    });
  } catch (error) {
    console.error('Error creating job:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating job',
      error: error.message
    });
  }
});

// Get employer's jobs (EMPLOYERS ONLY)
router.get('/my-jobs', auth, requireEmployer, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    const query = { company: req.user.userId }; // Using userId as company reference
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Job.countDocuments(query)
    ]);

    // Calculate stats
    const stats = await Job.aggregate([
      { $match: { company: req.user.userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalViews: { $sum: '$viewsCount' },
          totalApplications: { $sum: '$applicationsCount' }
        }
      }
    ]);

    res.json({
      success: true,
      jobs,
      stats,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: jobs.length,
        totalJobs: total
      }
    });
  } catch (error) {
    console.error('Error fetching employer jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employer jobs',
      error: error.message
    });
  }
});

// Update job (EMPLOYERS ONLY)
router.put('/:jobId', auth, requireEmployer, createJobValidation, async (req, res) => {
  try {
    const { jobId } = req.params;
    const employerId = req.user.userId;

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Find job and verify ownership
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.company.toString() !== employerId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own jobs'
      });
    }

    // Update job with proper schema fields
    const updateData = {
      ...req.body,
      updated_at: new Date()
    };

    // Ensure required fields are properly formatted
    if (updateData.salary) {
      updateData.salary.min = parseInt(updateData.salary.min);
      updateData.salary.max = parseInt(updateData.salary.max);
    }
    if (updateData.experience) {
      updateData.experience.min = parseInt(updateData.experience.min);
      updateData.experience.max = parseInt(updateData.experience.max);
    }

    const updatedJob = await Job.findByIdAndUpdate(
      jobId,
      updateData,
      { new: true, runValidators: true }
    ).populate('company', 'name logo location industry');

    res.json({
      success: true,
      message: 'Job updated successfully',
      job: updatedJob
    });
  } catch (error) {
    console.error('Error updating job:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating job',
      error: error.message
    });
  }
});

// Delete job (EMPLOYERS ONLY)
router.delete('/:jobId', auth, requireEmployer, async (req, res) => {
  try {
    const { jobId } = req.params;
    const employerId = req.user.userId;

    // Find job and verify ownership
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.company.toString() !== employerId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own jobs'
      });
    }

    await Job.findByIdAndDelete(jobId);

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting job',
      error: error.message
    });
  }
});

// Update job status (EMPLOYERS ONLY)
router.patch('/:jobId/status', auth, requireEmployer, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { status } = req.body;
    const employerId = req.user.userId;

    if (!['draft', 'active', 'paused', 'closed', 'expired'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    // Find job and verify ownership
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.company.toString() !== employerId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own jobs'
      });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      jobId,
      { status, updated_at: new Date() },
      { new: true }
    ).populate('company', 'name logo location industry');

    res.json({
      success: true,
      message: `Job ${status} successfully`,
      job: updatedJob
    });
  } catch (error) {
    console.error('Error updating job status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating job status',
      error: error.message
    });
  }
});

module.exports = router;