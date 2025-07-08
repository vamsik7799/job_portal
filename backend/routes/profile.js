// ===============================================
// PROFILE ROUTES
// ===============================================
// backend/routes/profile.js

const express = require('express');
const mongoose = require('mongoose');
const Profile = require('../models/Profile');
const User = require('../models/User');
const router = express.Router();

// @desc    Get user profile by user ID (for dashboard)
// @route   GET /api/profile/me
// @access  Public (for demo purposes)
router.get('/me', async (req, res, next) => {
  try {
    const userId = req.query.userId; // <-- FIXED
    console.log('Received userId:', userId);
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    // Find profile by userId
    const profile = await Profile.findOne({ userId: new mongoose.Types.ObjectId(userId) }).populate('userId', 'firstName lastName email role createdAt');
    console.log('Profile found, here it is:', profile);
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get user profile by profile ID
// @route   GET /api/profile/:id
// @access  Public (with privacy settings)
router.get('/:id', async (req, res, next) => {
  try {
    const profile = await Profile.findById(req.params.id)
      .populate('userId', 'firstName lastName email createdAt');
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Apply privacy settings
    if (!profile.profileSettings.isPublic) {
      // Only show limited info for private profiles
      const publicProfile = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        headline: profile.headline,
        location: profile.location,
        profileSettings: { isPublic: false }
      };
      
      return res.json({
        success: true,
        data: publicProfile
      });
    }

    // Hide sensitive information based on settings
    if (!profile.profileSettings.showEmail) {
      profile.email = undefined;
    }
    if (!profile.profileSettings.showPhone) {
      profile.phone = undefined;
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Create or update profile
// @route   POST /api/profile
// @access  Public
router.post('/', async (req, res, next) => {
  try {
    const { userId, ...profileData } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if profile exists
    let profile = await Profile.findOne({ userId });
    
    if (profile) {
      // Update existing profile
      Object.assign(profile, profileData);
      await profile.save();
    } else {
      // Create new profile
      profile = await Profile.create({ userId, ...profileData });
    }
    
    res.status(profile.isNew ? 201 : 200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update profile
// @route   PUT /api/profile/:userId
// @access  Public
router.put('/:userId', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      req.body,
      {
        new: true,
        runValidators: true,
        upsert: true // Create if doesn't exist
      }
    );

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Add work experience
// @route   POST /api/profile/:userId/experience
// @access  Public
router.post('/:userId/experience', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.experience.push(req.body);
    await profile.save();

    res.status(201).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update work experience
// @route   PUT /api/profile/:userId/experience/:expId
// @access  Public
router.put('/:userId/experience/:expId', async (req, res, next) => {
  try {
    // Validate ObjectId formats
    if (!mongoose.Types.ObjectId.isValid(req.params.userId) || 
        !mongoose.Types.ObjectId.isValid(req.params.expId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const experience = profile.experience.id(req.params.expId);
    if (!experience) {
      return res.status(404).json({
        success: false,
        error: 'Experience not found'
      });
    }

    Object.assign(experience, req.body);
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete work experience
// @route   DELETE /api/profile/:userId/experience/:expId
// @access  Public
router.delete('/:userId/experience/:expId', async (req, res, next) => {
  try {
    // Validate ObjectId formats
    if (!mongoose.Types.ObjectId.isValid(req.params.userId) || 
        !mongoose.Types.ObjectId.isValid(req.params.expId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.experience.pull({ _id: req.params.expId });
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Add education
// @route   POST /api/profile/:userId/education
// @access  Public
router.post('/:userId/education', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.education.push(req.body);
    await profile.save();

    res.status(201).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update education
// @route   PUT /api/profile/:userId/education/:eduId
// @access  Public
router.put('/:userId/education/:eduId', async (req, res, next) => {
  try {
    // Validate ObjectId formats
    if (!mongoose.Types.ObjectId.isValid(req.params.userId) || 
        !mongoose.Types.ObjectId.isValid(req.params.eduId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const education = profile.education.id(req.params.eduId);
    if (!education) {
      return res.status(404).json({
        success: false,
        error: 'Education record not found'
      });
    }

    Object.assign(education, req.body);
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete education
// @route   DELETE /api/profile/:userId/education/:eduId
// @access  Public
router.delete('/:userId/education/:eduId', async (req, res, next) => {
  try {
    // Validate ObjectId formats
    if (!mongoose.Types.ObjectId.isValid(req.params.userId) || 
        !mongoose.Types.ObjectId.isValid(req.params.eduId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.education.pull({ _id: req.params.eduId });
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Add/Update skills
// @route   POST /api/profile/:userId/skills
// @access  Public
router.post('/:userId/skills', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Replace all skills or add new ones
    if (Array.isArray(req.body)) {
      profile.skills = req.body;
    } else {
      // Check if skill already exists
      const existingSkillIndex = profile.skills.findIndex(
        skill => skill.name.toLowerCase() === req.body.name.toLowerCase()
      );
      
      if (existingSkillIndex >= 0) {
        // Update existing skill
        profile.skills[existingSkillIndex] = { ...profile.skills[existingSkillIndex], ...req.body };
      } else {
        // Add new skill
        profile.skills.push(req.body);
      }
    }
    
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete skill
// @route   DELETE /api/profile/:userId/skills/:skillId
// @access  Public
router.delete('/:userId/skills/:skillId', async (req, res, next) => {
  try {
    // Validate ObjectId formats
    if (!mongoose.Types.ObjectId.isValid(req.params.userId) || 
        !mongoose.Types.ObjectId.isValid(req.params.skillId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.skills.pull({ _id: req.params.skillId });
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update job preferences
// @route   PUT /api/profile/:userId/preferences
// @access  Public
router.put('/:userId/preferences', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.jobPreferences = { ...profile.jobPreferences, ...req.body };
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update profile privacy settings
// @route   PUT /api/profile/:userId/settings
// @access  Public
router.put('/:userId/settings', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    profile.profileSettings = { ...profile.profileSettings, ...req.body };
    await profile.save();

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Track profile view
// @route   POST /api/profile/:userId/view
// @access  Public
router.post('/:userId/view', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Increment view count and update last viewed
    profile.analytics.profileViews += 1;
    profile.analytics.lastViewedAt = new Date();
    await profile.save();

    res.json({
      success: true,
      message: 'Profile view tracked',
      analytics: {
        profileViews: profile.analytics.profileViews,
        lastViewedAt: profile.analytics.lastViewedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Upload resume information
// @route   POST /api/profile/:userId/resume
// @access  Public
router.post('/:userId/resume', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Update resume information
    profile.resume = {
      ...profile.resume,
      ...req.body,
      uploadedAt: new Date()
    };
    
    await profile.save();

    res.json({
      success: true,
      data: profile,
      message: 'Resume information updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Search profiles
// @route   GET /api/profile/search
// @access  Public
router.get('/search', async (req, res, next) => {
  try {
    const { 
      q, 
      location, 
      skills, 
      experience, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    // Build search query
    const searchQuery = { 'profileSettings.isPublic': true };
    
    if (q) {
      searchQuery.$or = [
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } },
        { headline: { $regex: q, $options: 'i' } },
        { summary: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (location) {
      searchQuery.$or = [
        { 'location.city': { $regex: location, $options: 'i' } },
        { 'location.province': { $regex: location, $options: 'i' } }
      ];
    }
    
    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      searchQuery['skills.name'] = { $in: skillsArray.map(s => new RegExp(s, 'i')) };
    }
    
    // Pagination
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const profiles = await Profile.find(searchQuery)
      .select('firstName lastName headline location skills profileCompletion analytics.profileViews')
      .sort({ profileCompletion: -1, 'analytics.profileViews': -1 })
      .skip(skip)
      .limit(limitNumber);

    const total = await Profile.countDocuments(searchQuery);

    res.json({
      success: true,
      count: profiles.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: profiles
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get profile completion suggestions
// @route   GET /api/profile/:userId/suggestions
// @access  Public
router.get('/:userId/suggestions', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const suggestions = [];
    
    // Check what's missing and provide suggestions
    if (!profile.phone) {
      suggestions.push({
        type: 'basic_info',
        field: 'phone',
        message: 'Add your phone number to improve profile completion',
        priority: 'medium'
      });
    }
    
    if (!profile.headline) {
      suggestions.push({
        type: 'professional',
        field: 'headline',
        message: 'Add a professional headline to showcase your expertise',
        priority: 'high'
      });
    }
    
    if (!profile.summary || profile.summary.length < 100) {
      suggestions.push({
        type: 'professional',
        field: 'summary',
        message: 'Write a detailed professional summary (at least 100 characters)',
        priority: 'high'
      });
    }
    
    if (!profile.experience || profile.experience.length === 0) {
      suggestions.push({
        type: 'experience',
        field: 'experience',
        message: 'Add your work experience to attract employers',
        priority: 'high'
      });
    }
    
    if (!profile.education || profile.education.length === 0) {
      suggestions.push({
        type: 'education',
        field: 'education',
        message: 'Add your educational background',
        priority: 'medium'
      });
    }
    
    if (!profile.skills || profile.skills.length < 3) {
      suggestions.push({
        type: 'skills',
        field: 'skills',
        message: 'Add at least 3 skills to improve job matching',
        priority: 'high'
      });
    }
    
    if (!profile.jobPreferences.desiredRoles || profile.jobPreferences.desiredRoles.length === 0) {
      suggestions.push({
        type: 'preferences',
        field: 'desiredRoles',
        message: 'Set your desired job roles for better recommendations',
        priority: 'medium'
      });
    }

    res.json({
      success: true,
      data: {
        profileCompletion: profile.profileCompletion,
        suggestions: suggestions,
        totalSuggestions: suggestions.length
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get profile analytics
// @route   GET /api/profile/:userId/analytics
// @access  Public
router.get('/:userId/analytics', async (req, res, next) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await Profile.findOne({ userId: req.params.userId })
      .select('analytics profileCompletion createdAt updatedAt');
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Calculate additional analytics
    const daysSinceCreated = Math.floor((new Date() - profile.createdAt) / (1000 * 60 * 60 * 24));
    const daysSinceUpdated = Math.floor((new Date() - profile.updatedAt) / (1000 * 60 * 60 * 24));
    
    const analytics = {
      ...profile.analytics,
      profileAge: daysSinceCreated,
      daysSinceLastUpdate: daysSinceUpdated,
      profileCompletion: profile.profileCompletion,
      isActive: daysSinceUpdated <= 30, // Profile updated in last 30 days
      viewsPerDay: daysSinceCreated > 0 ? (profile.analytics.profileViews / daysSinceCreated).toFixed(2) : 0
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;