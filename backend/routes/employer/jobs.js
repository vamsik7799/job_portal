const express = require('express');
const router = express.Router();

// Placeholder routes - we'll expand these later
router.get('/', (req, res) => {
  res.json({ success: true, jobs: [], message: 'Jobs endpoint working' });
});

module.exports = router;