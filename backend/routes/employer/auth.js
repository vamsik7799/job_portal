// backend/routes/employer/auth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const Employer = require('../../models/Employer');
const router = express.Router();

// Register new employer
router.post('/register', async (req, res) => {
  try {
    const { email, password, companyName } = req.body;
    
    if (!email || !password || !companyName) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email, password, and company name are required' 
      });
    }
    
    // Check if employer already exists
    const existingEmployer = await Employer.findOne({ email: email.toLowerCase() });
    if (existingEmployer) {
      return res.status(400).json({ 
        success: false, 
        message: 'Company already registered with this email' 
      });
    }
    
    // Create new employer
    const employer = new Employer({
      email: email.toLowerCase(),
      password,
      companyName
    });
    
    await employer.save();
    
    // Generate JWT token
    const token = jwt.sign(
      { employerId: employer._id, type: 'employer' }, 
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '30d' }
    );
    
    res.status(201).json({
      success: true,
      message: 'Employer registered successfully',
      token,
      employer: {
        id: employer._id,
        email: employer.email,
        companyName: employer.companyName,
        profileCompletion: employer.profileCompletion
      }
    });
  } catch (error) {
    console.error('Employer registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Registration failed', 
      error: error.message 
    });
  }
});

// Login employer
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }
    
    // Find employer and include password
    const employer = await Employer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!employer) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Check password
    const isPasswordValid = await employer.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { employerId: employer._id, type: 'employer' }, 
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '30d' }
    );
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      employer: {
        id: employer._id,
        email: employer.email,
        companyName: employer.companyName,
        profileCompletion: employer.profileCompletion,
        domainVerified: employer.domainVerified
      }
    });
  } catch (error) {
    console.error('Employer login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Login failed', 
      error: error.message 
    });
  }
});

module.exports = router;