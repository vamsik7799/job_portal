// backend/routes/companies.js - NEW FILE TO CREATE
const express = require('express');
const CompanyProfile = require('../models/CompanyProfile');
const { auth, requireEmployer } = require('../middleware/auth');
const router = express.Router();

// ================================================================
// COMPANY PROFILE ROUTES
// ================================================================

// GET /api/companies/profile - Get current user's company profile
router.get('/profile', auth, requireEmployer, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Find company profile for current user
    const companyProfile = await CompanyProfile.findOne({ userId });
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }
    
    res.json({
      success: true,
      profile: companyProfile,
      data: companyProfile // For backward compatibility
    });
  } catch (error) {
    console.error('Error fetching company profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching company profile',
      error: error.message
    });
  }
});

// POST /api/companies/profile - Create company profile
router.post('/profile', auth, requireEmployer, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Check if company profile already exists for this user
    const existingProfile = await CompanyProfile.findOne({ userId });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: 'Company profile already exists. Use PUT to update.'
      });
    }
    
    // Create new company profile
    const companyProfileData = {
      ...req.body,
      userId // Link to current user
    };
    
    const companyProfile = new CompanyProfile(companyProfileData);
    await companyProfile.save();
    
    res.status(201).json({
      success: true,
      message: 'Company profile created successfully',
      profile: companyProfile,
      data: companyProfile // For backward compatibility
    });
  } catch (error) {
    console.error('Error creating company profile:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You can only have one company profile per account'
      });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating company profile',
      error: error.message
    });
  }
});

// PUT /api/companies/profile - Update company profile
router.put('/profile', auth, requireEmployer, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Find and update company profile
    const companyProfile = await CompanyProfile.findOneAndUpdate(
      { userId },
      req.body,
      { 
        new: true, 
        runValidators: true,
        upsert: false // Don't create if doesn't exist
      }
    );
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found. Create one first.'
      });
    }
    
    res.json({
      success: true,
      message: 'Company profile updated successfully',
      profile: companyProfile,
      data: companyProfile // For backward compatibility
    });
  } catch (error) {
    console.error('Error updating company profile:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating company profile',
      error: error.message
    });
  }
});

// DELETE /api/companies/profile - Delete company profile
router.delete('/profile', auth, requireEmployer, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const companyProfile = await CompanyProfile.findOneAndDelete({ userId });
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Company profile deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting company profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting company profile',
      error: error.message
    });
  }
});

// ================================================================
// COMPANY VERIFICATION ROUTES
// ================================================================

// GET /api/companies/verification-status - Get verification status
router.get('/verification-status', auth, requireEmployer, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const companyProfile = await CompanyProfile.findOne({ userId });
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }
    
    res.json({
      success: true,
      verificationStatus: companyProfile.verificationStatus,
      verificationMethod: companyProfile.verificationMethod,
      verificationDate: companyProfile.verificationDate,
      verificationNotes: companyProfile.verificationNotes,
      canPostJobs: companyProfile.canPostJobs()
    });
  } catch (error) {
    console.error('Error fetching verification status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching verification status',
      error: error.message
    });
  }
});

// POST /api/companies/verify - Submit verification documents
router.post('/verify', auth, requireEmployer, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { verificationMethod, businessRegistrationNumber, documents } = req.body;
    
    const companyProfile = await CompanyProfile.findOne({ userId });
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }
    
    // Update verification info
    companyProfile.verificationMethod = verificationMethod;
    companyProfile.businessRegistrationNumber = businessRegistrationNumber;
    companyProfile.verificationDocuments = documents || [];
    companyProfile.verificationStatus = 'pending';
    
    await companyProfile.save();
    
    res.json({
      success: true,
      message: 'Verification documents submitted successfully',
      verificationStatus: companyProfile.verificationStatus
    });
  } catch (error) {
    console.error('Error submitting verification:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting verification',
      error: error.message
    });
  }
});

// ================================================================
// COMPANY MEDIA ROUTES (Logo & Images)
// ================================================================

// POST /api/companies/logo - Upload company logo
router.post('/logo', auth, requireEmployer, async (req, res) => {
  try {
    // For now, just accept a URL in the request body
    // In production, you'd use multer for file uploads
    const { logoUrl } = req.body;
    const userId = req.user.userId;
    
    if (!logoUrl) {
      return res.status(400).json({
        success: false,
        message: 'Logo URL is required'
      });
    }
    
    const companyProfile = await CompanyProfile.findOneAndUpdate(
      { userId },
      { logoUrl },
      { new: true }
    );
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Logo updated successfully',
      logoUrl: companyProfile.logoUrl
    });
  } catch (error) {
    console.error('Error uploading logo:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading logo',
      error: error.message
    });
  }
});

// POST /api/companies/images - Upload company images
router.post('/images', auth, requireEmployer, async (req, res) => {
  try {
    const { imageUrls } = req.body;
    const userId = req.user.userId;
    
    if (!imageUrls || !Array.isArray(imageUrls)) {
      return res.status(400).json({
        success: false,
        message: 'Image URLs array is required'
      });
    }
    
    const companyProfile = await CompanyProfile.findOneAndUpdate(
      { userId },
      { companyImages: imageUrls },
      { new: true }
    );
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Company images updated successfully',
      companyImages: companyProfile.companyImages
    });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading images',
      error: error.message
    });
  }
});

// ================================================================
// PUBLIC COMPANY ROUTES
// ================================================================

// GET /api/companies/:companyId - Get public company profile
router.get('/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    
    const companyProfile = await CompanyProfile.findById(companyId);
    
    if (!companyProfile) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }
    
    // Only return public information
    const publicProfile = {
      id: companyProfile._id,
      companyName: companyProfile.companyName,
      industry: companyProfile.industry,
      companySize: companyProfile.companySize,
      website: companyProfile.website,
      description: companyProfile.description,
      location: companyProfile.location,
      logoUrl: companyProfile.logoUrl,
      companyImages: companyProfile.companyImages,
      benefits: companyProfile.benefits,
      companyValues: companyProfile.companyValues,
      workEnvironment: companyProfile.workEnvironment,
      mission: companyProfile.mission,
      vision: companyProfile.vision,
      socialMedia: companyProfile.socialMedia,
      verificationStatus: companyProfile.verificationStatus,
      isVerifiedEmployer: companyProfile.isVerifiedEmployer,
      createdAt: companyProfile.createdAt
    };
    
    // Increment profile views
    companyProfile.incrementViews();
    
    res.json({
      success: true,
      company: publicProfile
    });
  } catch (error) {
    console.error('Error fetching public company profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching company profile',
      error: error.message
    });
  }
});

// ================================================================
// COMPANY SEARCH & DISCOVERY ROUTES
// ================================================================

// GET /api/companies/search - Search companies
router.get('/search', async (req, res) => {
  try {
    const { q, industry, location, size, verified } = req.query;
    
    let filters = { isActive: true };
    
    // Add search filters
    if (q) {
      filters.$or = [
        { companyName: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { keywords: { $in: [new RegExp(q, 'i')] } }
      ];
    }
    
    if (industry) filters.industry = industry;
    if (location) filters.location = { $regex: location, $options: 'i' };
    if (size) filters.companySize = size;
    if (verified === 'true') filters.verificationStatus = 'verified';
    
    const companies = await CompanyProfile.find(filters)
      .select('companyName industry companySize location logoUrl verificationStatus profileCompletionScore')
      .sort({ profileCompletionScore: -1, createdAt: -1 })
      .limit(20);
    
    res.json({
      success: true,
      companies,
      count: companies.length
    });
  } catch (error) {
    console.error('Error searching companies:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching companies',
      error: error.message
    });
  }
});

module.exports = router;