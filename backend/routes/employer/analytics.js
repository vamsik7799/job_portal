const express = require('express');
const router = express.Router();

// Placeholder routes
router.get('/dashboard', (req, res) => {
  res.json({ 
    success: true, 
    activeJobs: 0, 
    totalApplications: 0,
    message: 'Analytics endpoint working' 
  });
});

module.exports = router;