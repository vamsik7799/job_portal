// backend/api/jobs.js
const fs = require('fs');
const path = require('path');
const express = require('express');
const router = express.Router();

router.get('/jobs', (req, res) => {
  try {
    const filePath = path.join(__dirname, '../data/job_postings100.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const lines = rawData.split('\n').filter(Boolean); // JSONL support
    const jobs = lines.map(line => JSON.parse(line));
    res.json(jobs);
  } catch (err) {
    console.error('Error reading jobs:', err);
    res.status(500).json({ error: 'Failed to read job postings' });
  }
});

module.exports = router;
