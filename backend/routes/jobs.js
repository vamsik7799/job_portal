// backend/routes/jobs.js (Adapted to your structure)
// ================================================================

const express = require('express');
const { body, validationResult } = require('express-validator');
const Job = require('../models/Job');
const User = require('../models/User');
const { auth, requireEmployer } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array(),
    });
  }
  next();
};

// Job creation validation
const jobValidation = [
  body('title').trim().isLength({ min: 1, max: 100 }),
  body('description').trim().isLength({ min: 1, max: 5000 }),
  body('requirements').trim().isLength({ min: 1, max: 3000 }),
  body('jobType').isIn(['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary']),
  body('industry').trim().isLength({ min: 1 }),
  body('category').trim().isLength({ min: 1 })
];

// @desc    Get all jobs with filtering and pagination
// @route   GET /api/jobs
// @access  Public
router.get('/', async (req, res) => {
  try {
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
      .populate('company', 'firstName lastName companyName email')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: jobs
    });

  } catch (error) {
    console.error('Jobs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching jobs'
    });
  }
});

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company', 'firstName lastName companyName email phone location');
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Increment views count
    job.viewsCount += 1;
    await job.save();

    res.json({
      success: true,
      data: job
    });

  } catch (error) {
    console.error('Job fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching job'
    });
  }
});

// @desc    Create new job
// @route   POST /api/jobs
// @access  Private (Employers only)
router.post('/', auth, requireEmployer, jobValidation, handleValidationErrors, async (req, res) => {
  try {
    // Get employer details
    const employer = await User.findById(req.user.userId);
    
    const jobData = {
      ...req.body,
      company: req.user.userId,
      companyName: employer.companyName || `${employer.firstName} ${employer.lastName}`
    };

    const job = new Job(jobData);
    await job.save();

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      data: job
    });

  } catch (error) {
    console.error('Job creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating job'
    });
  }
});

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (Job owner only)
router.put('/:id', auth, requireEmployer, async (req, res) => {
  try {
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

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    });

  } catch (error) {
    console.error('Job update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating job'
    });
  }
});

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Job owner only)
router.delete('/:id', auth, requireEmployer, async (req, res) => {
  try {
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

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });

  } catch (error) {
    console.error('Job deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting job'
    });
  }
});

// @desc    Get employer's jobs
// @route   GET /api/jobs/employer/my-jobs
// @access  Private (Employers only)
router.get('/employer/my-jobs', auth, requireEmployer, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const jobs = await Job.find({ company: req.user.userId })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await Job.countDocuments({ company: req.user.userId });

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: jobs
    });

  } catch (error) {
    console.error('Employer jobs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching employer jobs'
    });
  }
});

module.exports = router;