// backend/middleware/employerAuth.js
const jwt = require('jsonwebtoken');
const Employer = require('../models/Employer');

const employerAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.' 
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    
    if (decoded.type !== 'employer') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token type. Employer access required.' 
      });
    }
    
    const employer = await Employer.findById(decoded.employerId);
    
    if (!employer) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token. Employer not found.' 
      });
    }
    
    req.employerId = employer._id;
    req.employer = employer;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Invalid token.', 
      error: error.message 
    });
  }
};

module.exports = employerAuth;