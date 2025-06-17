
//backend/models/employer.js
const express = require('express');
const router = express.Router();
const EmployerProfile = require('../models/EmployerProfile');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const auth = require('../middleware/auth');

// Get employer profile
router.get('/profile', auth, async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({ user_id: req.user.id })
      .populate('company_id');
    
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create employer profile
router.post('/profile', auth, async (req, res) => {
  try {
    const existingProfile = await EmployerProfile.findOne({ user_id: req.user.id });
    if (existingProfile) {
      return res.status(400).json({ success: false, message: 'Profile already exists' });
    }

    const profile = new EmployerProfile({
      ...req.body,
      user_id: req.user.id
    });

    await profile.save();
    await profile.populate('company_id');

    res.status(201).json({ success: true, data: profile });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get employer's jobs
router.get('/jobs', auth, async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({ user_id: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Employer profile not found' });
    }

    const { page = 1, limit = 10, status, search, sort = 'newest' } = req.query;
    const filter = { posted_by: profile._id };

    if (status && status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = {};
    switch (sort) {
      case 'oldest': sortOption = { posted_date: 1 }; break;
      case 'title': sortOption = { title: 1 }; break;
      case 'applications': sortOption = { applications_count: -1 }; break;
      case 'views': sortOption = { views: -1 }; break;
      default: sortOption = { posted_date: -1 };
    }

    const skip = (page - 1) * limit;
    const jobs = await Job.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('company_id', 'company_name');

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      data: jobs,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get applications for employer's jobs
router.get('/applications', auth, async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({ user_id: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Employer profile not found' });
    }

    const { page = 1, limit = 15, status, search, sort = 'newest', job_id } = req.query;
    
    // Get job IDs for this employer
    const jobFilter = { posted_by: profile._id };
    if (job_id) jobFilter._id = job_id;
    const jobs = await Job.find(jobFilter).select('_id');
    const jobIds = jobs.map(job => job._id);

    const filter = { job_id: { $in: jobIds } };
    if (status && status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { candidate_name: { $regex: search, $options: 'i' } },
        { candidate_email: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let sortOption = {};
    switch (sort) {
      case 'oldest': sortOption = { applied_date: 1 }; break;
      case 'name': sortOption = { candidate_name: 1 }; break;
      case 'experience': sortOption = { experience_years: -1 }; break;
      case 'match_score': sortOption = { match_score: -1 }; break;
      default: sortOption = { applied_date: -1 };
    }

    const skip = (page - 1) * limit;
    const applications = await JobApplication.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('job_id', 'title');

    const total = await JobApplication.countDocuments(filter);

    res.json({
      success: true,
      data: applications,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update application status
router.patch('/applications/:id/status', auth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const profile = await EmployerProfile.findOne({ user_id: req.user.id });

    const application = await JobApplication.findByIdAndUpdate(
      req.params.id,
      { 
        status, 
        review_notes: notes,
        reviewed_by: profile._id,
        last_updated: new Date()
      },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get dashboard statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({ user_id: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Employer profile not found' });
    }

    const jobs = await Job.find({ posted_by: profile._id });
    const jobIds = jobs.map(job => job._id);

    const [
      totalJobs,
      activeJobs,
      totalApplications,
      newApplications
    ] = await Promise.all([
      Job.countDocuments({ posted_by: profile._id }),
      Job.countDocuments({ posted_by: profile._id, status: 'active' }),
      JobApplication.countDocuments({ job_id: { $in: jobIds } }),
      JobApplication.countDocuments({ 
        job_id: { $in: jobIds }, 
        status: 'new',
        applied_date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      })
    ]);

    const totalViews = jobs.reduce((sum, job) => sum + (job.views || 0), 0);
    const profileViews = totalViews; // You can implement separate profile view tracking

    res.json({
      success: true,
      data: {
        totalJobs,
        activeJobs,
        totalApplications,
        newApplications,
        viewsThisMonth: totalViews,
        profileViews
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;