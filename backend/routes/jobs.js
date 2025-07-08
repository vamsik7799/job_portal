// backend/routes/jobs.js - UPDATED with role-based access
const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, requireEmployer, requireJobSeeker } = require('../middleware/auth');

const router = express.Router();

// ================================================================
// PUBLIC ROUTES (No authentication required)
// ================================================================

// Get all jobs (public + authenticated users)
router.get('/', async (req, res) => {
  try {
    // Your existing job fetching logic
    // This works for both authenticated and unauthenticated users
    res.json({
      success: true,
      jobs: [] // Your job data here
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message
    });
  }
});

// Get single job (public + authenticated users)
router.get('/:jobId', async (req, res) => {
  try {
    // Your existing single job fetching logic
    res.json({
      success: true,
      job: {} // Your job data here
    });
  } catch (error) {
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
router.post('/', auth, requireEmployer, [
  body('title').trim().isLength({ min: 2 }),
  body('description').trim().isLength({ min: 10 }),
  body('location').trim().isLength({ min: 2 }),
  body('jobType').isIn(['full-time', 'part-time', 'contract', 'internship'])
], async (req, res) => {
  try {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    // Create job with employer ID from auth middleware
    const jobData = {
      ...req.body,
      employer: req.user.userId, // From auth middleware
      postedBy: req.user.userId
    };

    // Your job creation logic here
    console.log('Creating job for employer:', req.user.userId);
    
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job: jobData
    });
  } catch (error) {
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
    // Get jobs for current employer
    const employerId = req.user.userId;
    
    // Your logic to fetch jobs for this employer
    console.log('Fetching jobs for employer:', employerId);
    
    res.json({
      success: true,
      jobs: [], // Your employer's jobs here
      count: 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching employer jobs',
      error: error.message
    });
  }
});

// Update job (EMPLOYERS ONLY)
router.put('/:jobId', auth, requireEmployer, async (req, res) => {
  try {
    const { jobId } = req.params;
    const employerId = req.user.userId;
    
    // Verify job belongs to current employer
    // Your job ownership verification logic here
    
    console.log(`Employer ${employerId} updating job ${jobId}`);
    
    res.json({
      success: true,
      message: 'Job updated successfully',
      job: { ...req.body, id: jobId }
    });
  } catch (error) {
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
    
    // Verify job belongs to current employer
    // Your job ownership verification logic here
    
    console.log(`Employer ${employerId} deleting job ${jobId}`);
    
    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting job',
      error: error.message
    });
  }
});

// Bulk update jobs (EMPLOYERS ONLY)
router.put('/bulk-update', auth, requireEmployer, async (req, res) => {
  try {
    const { jobIds, updates } = req.body;
    const employerId = req.user.userId;
    
    // Verify all jobs belong to current employer
    // Your bulk update logic here
    
    console.log(`Employer ${employerId} bulk updating jobs:`, jobIds);
    
    res.json({
      success: true,
      message: 'Jobs updated successfully',
      updatedCount: jobIds.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error bulk updating jobs',
      error: error.message
    });
  }
});

module.exports = router;
