// backend/routes/applications.js (Fixed Version)
const express = require('express');
const { body, validationResult } = require('express-validator');
const JobApplication = require('../models/JobApplication');
const Job = require('../models/Job');
const User = require('../models/User');
const { auth, requireJobSeeker, requireEmployer } = require('../middleware/auth');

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

// Application validation
const applicationValidation = [
  body('jobId').isMongoId().withMessage('Valid job ID is required'),
  body('coverLetter').optional().isLength({ max: 2000 }).withMessage('Cover letter cannot exceed 2000 characters')
];

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Job seekers only)
router.post('/', auth, requireJobSeeker, applicationValidation, handleValidationErrors, async (req, res) => {
  try {
    const { jobId, coverLetter, resume } = req.body;

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications'
      });
    }

    // Check if already applied
    const existingApplication = await JobApplication.findOne({
      job: jobId,
      jobSeeker: req.user.userId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Create application
    const application = new JobApplication({
      job: jobId,
      jobSeeker: req.user.userId,
      employer: job.company,
      coverLetter,
      resume
    });

    await application.save();

    // Update job applications count
    job.applicationsCount += 1;
    await job.save();

    // Populate the application with job and user details for response
    const populatedApplication = await JobApplication.findById(application._id)
      .populate('job', 'title companyName')
      .populate('jobSeeker', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: populatedApplication
    });

  } catch (error) {
    console.error('Application submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting application'
    });
  }
});

// @desc    Get user's applications (job seeker view)
// @route   GET /api/applications/my-applications
// @access  Private (Job seekers only)
router.get('/my-applications', auth, requireJobSeeker, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Build filter
    const filter = { jobSeeker: req.user.userId };
    if (status) filter.status = status;

    const applications = await JobApplication.find(filter)
      .populate('job', 'title companyName location jobType salary status')
      .populate('employer', 'firstName lastName companyName email')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await JobApplication.countDocuments(filter);

    res.json({
      success: true,
      count: applications.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: applications
    });

  } catch (error) {
    console.error('My applications fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching applications'
    });
  }
});

// @desc    Get applications for a specific job (employer view)
// @route   GET /api/applications/job/:jobId
// @access  Private (Employers only)
router.get('/job/:jobId', auth, requireEmployer, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10, status } = req.query;

    // Check if job belongs to employer
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Fixed authorization check - convert both to strings for comparison
    const companyId = job.company._id || job.company;
    if (companyId.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these applications'
      });
    }

    // Build filter
    const filter = { job: jobId };
    if (status) filter.status = status;

    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const applications = await JobApplication.find(filter)
      .populate('jobSeeker', 'firstName lastName email phone location skills experience')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await JobApplication.countDocuments(filter);

    // Get application statistics
    const stats = await JobApplication.aggregate([
      { $match: { job: job._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const statusStats = {};
    stats.forEach(stat => {
      statusStats[stat._id] = stat.count;
    });

    res.json({
      success: true,
      count: applications.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      stats: statusStats,
      data: applications
    });

  } catch (error) {
    console.error('Job applications fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching job applications'
    });
  }
});

// @desc    Get all applications for employer's jobs
// @route   GET /api/applications/employer/all
// @access  Private (Employers only)
router.get('/employer/all', auth, requireEmployer, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Build filter
    const filter = { employer: req.user.userId };
    if (status) filter.status = status;

    const applications = await JobApplication.find(filter)
      .populate('job', 'title companyName location')
      .populate('jobSeeker', 'firstName lastName email phone')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await JobApplication.countDocuments(filter);

    res.json({
      success: true,
      count: applications.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: applications
    });

  } catch (error) {
    console.error('Employer applications fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching employer applications'
    });
  }
});

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Employers only)
router.put('/:id/status', auth, requireEmployer, [
  body('status').isIn(['pending', 'reviewed', 'shortlisted', 'interviewed', 'offered', 'rejected', 'withdrawn'])
    .withMessage('Invalid status')
], handleValidationErrors, async (req, res) => {
  try {
    const { status, note } = req.body;

    const application = await JobApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Get the job without populating to avoid the object issue
    const job = await Job.findById(application.job);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Fixed authorization check - convert both to strings for comparison
    const companyId = job.company._id || job.company;
    if (companyId.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application'
      });
    }

    // Update application status
    application.status = status;
    
    // Add note if provided
    if (note) {
      application.notes.push({
        content: note,
        createdBy: req.user.userId
      });
    }

    await application.save();

    // Populate for response
    const updatedApplication = await JobApplication.findById(application._id)
      .populate('job', 'title companyName')
      .populate('jobSeeker', 'firstName lastName email');

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: updatedApplication
    });

  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating application status'
    });
  }
});

// @desc    Add note to application
// @route   POST /api/applications/:id/notes
// @access  Private (Employers only)
router.post('/:id/notes', auth, requireEmployer, [
  body('content').trim().isLength({ min: 1 }).withMessage('Note content is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { content } = req.body;

    const application = await JobApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Get the job without populating to avoid the object issue
    const job = await Job.findById(application.job);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Fixed authorization check - convert both to strings for comparison
    const companyId = job.company._id || job.company;
    if (companyId.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add notes to this application'
      });
    }

    // Add note
    application.notes.push({
      content,
      createdBy: req.user.userId
    });

    await application.save();

    res.json({
      success: true,
      message: 'Note added successfully',
      data: application.notes[application.notes.length - 1]
    });

  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding note'
    });
  }
});

// @desc    Withdraw application
// @route   PUT /api/applications/:id/withdraw
// @access  Private (Job seekers only - own applications)
router.put('/:id/withdraw', auth, requireJobSeeker, async (req, res) => {
  try {
    const application = await JobApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user owns this application
    if (application.jobSeeker.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to withdraw this application'
      });
    }

    // Check if application can be withdrawn
    if (application.status === 'withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'Application is already withdrawn'
      });
    }

    if (['offered', 'rejected'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw application in current status'
      });
    }

    // Update status to withdrawn
    application.status = 'withdrawn';
    await application.save();

    // Decrease job applications count
    const job = await Job.findById(application.job);
    if (job && job.applicationsCount > 0) {
      job.applicationsCount -= 1;
      await job.save();
    }

    res.json({
      success: true,
      message: 'Application withdrawn successfully',
      data: application
    });

  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error withdrawing application'
    });
  }
});

module.exports = router;