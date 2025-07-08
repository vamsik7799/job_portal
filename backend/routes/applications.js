// backend/routes/applications.js - UPDATED with role-based access
// ================================================================

const express = require('express');
const { auth, requireEmployer, requireJobSeeker } = require('../middleware/auth');

const router = express.Router();

// ================================================================
// JOB SEEKER ROUTES
// ================================================================

// Apply for job (JOB SEEKERS ONLY)
router.post('/', auth, requireJobSeeker, async (req, res) => {
  try {
    const { jobId, coverLetter, resume } = req.body;
    const applicantId = req.user.userId;
    
    // Your application creation logic
    console.log(`Job seeker ${applicantId} applying for job ${jobId}`);
    
    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application: {
        jobId,
        applicant: applicantId,
        coverLetter,
        resume,
        status: 'pending'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting application',
      error: error.message
    });
  }
});

// Get job seeker's applications (JOB SEEKERS ONLY)
router.get('/my-applications', auth, requireJobSeeker, async (req, res) => {
  try {
    const applicantId = req.user.userId;
    
    // Your logic to fetch applications for this job seeker
    console.log('Fetching applications for job seeker:', applicantId);
    
    res.json({
      success: true,
      applications: [], // Job seeker's applications
      count: 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message
    });
  }
});

// Withdraw application (JOB SEEKERS ONLY)
router.put('/:applicationId/withdraw', auth, requireJobSeeker, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const applicantId = req.user.userId;
    
    // Verify application belongs to current job seeker
    // Your application withdrawal logic
    
    console.log(`Job seeker ${applicantId} withdrawing application ${applicationId}`);
    
    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error withdrawing application',
      error: error.message
    });
  }
});

// ================================================================
// EMPLOYER ROUTES
// ================================================================

// Get all applications for employer (EMPLOYERS ONLY)
router.get('/employer', auth, requireEmployer, async (req, res) => {
  try {
    const employerId = req.user.userId;
    
    // Get all applications for jobs posted by this employer
    console.log('Fetching all applications for employer:', employerId);
    
    res.json({
      success: true,
      applications: [], // All applications for employer's jobs
      count: 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message
    });
  }
});

// Get applications for specific job (EMPLOYERS ONLY)
router.get('/job/:jobId', auth, requireEmployer, async (req, res) => {
  try {
    const { jobId } = req.params;
    const employerId = req.user.userId;
    
    // Verify job belongs to current employer
    // Get applications for this specific job
    
    console.log(`Employer ${employerId} fetching applications for job ${jobId}`);
    
    res.json({
      success: true,
      applications: [], // Applications for this job
      count: 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching job applications',
      error: error.message
    });
  }
});

// Update application status (EMPLOYERS ONLY)
router.put('/:applicationId/status', auth, requireEmployer, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, notes } = req.body;
    const employerId = req.user.userId;
    
    // Verify application belongs to employer's job
    // Update application status
    
    console.log(`Employer ${employerId} updating application ${applicationId} to ${status}`);
    
    res.json({
      success: true,
      message: 'Application status updated successfully',
      application: {
        id: applicationId,
        status,
        notes
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating application status',
      error: error.message
    });
  }
});

// Add note to application (EMPLOYERS ONLY)
router.post('/:applicationId/notes', auth, requireEmployer, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { note } = req.body;
    const employerId = req.user.userId;
    
    // Add note to application
    console.log(`Employer ${employerId} adding note to application ${applicationId}`);
    
    res.json({
      success: true,
      message: 'Note added successfully',
      note: {
        applicationId,
        note,
        addedBy: employerId,
        addedAt: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding note',
      error: error.message
    });
  }
});

module.exports = router;
