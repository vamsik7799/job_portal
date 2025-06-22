const express = require('express');
const router = express.Router();

// Placeholder routes
router.get('/', (req, res) => {
  res.json({ success: true, applications: [], message: 'Applications endpoint working' });
});

module.exports = router;