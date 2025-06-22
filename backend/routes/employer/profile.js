// backend/routes/employer/profile.js
const express = require('express');
const Employer = require('../../models/Employer');
const authMiddleware = require('../../middleware/employerAuth');
const router = express.Router();

// Get employer profile
router.get('/', authMiddleware, async (req, res) => {
  try {
    const employer = await Employer.findById(req.employerId);
    if (!employer) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employer not found' 
      });
    }
    
    res.json({
      success: true,
      employer: {
        ...employer.toObject(),
        profileCompletion: employer.profileCompletion
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch profile', 
      error: error.message 
    });
  }
});

// Update employer profile
router.put('/', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    
    // Remove sensitive fields
    delete updates.password;
    delete updates.email;
    delete updates.domainVerified;
    
    const employer = await Employer.findByIdAndUpdate(
      req.employerId,
      updates,
      { new: true, runValidators: true }
    );
    
    if (!employer) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employer not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      employer: {
        ...employer.toObject(),
        profileCompletion: employer.profileCompletion
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Profile update failed', 
      error: error.message 
    });
  }
});

module.exports = router;