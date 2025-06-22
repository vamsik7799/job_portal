//backend/server.js - UPGRADED VERSION
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');

// Import existing routes (keep all your current routes)
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications'); 

// Import new employer module routes
const employerAuthRoutes = require('./routes/employer/auth');
const employerProfileRoutes = require('./routes/employer/profile');
const employerJobRoutes = require('./routes/employer/jobs');
const employerApplicationRoutes = require('./routes/employer/applications');
const employerAnalyticsRoutes = require('./routes/employer/analytics');
const employerAIRoutes = require('./routes/employer/ai');

// Import models
const User = require('./models/User');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ===== EXISTING ROUTES (Keep all your current functionality) =====
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

// ===== NEW EMPLOYER MODULE ROUTES =====
app.use('/api/employer/auth', employerAuthRoutes);
app.use('/api/employer/profile', employerProfileRoutes);
app.use('/api/employer/jobs', employerJobRoutes);
app.use('/api/employer/applications', employerApplicationRoutes);
app.use('/api/employer/analytics', employerAnalyticsRoutes);
app.use('/api/employer/ai', employerAIRoutes);

// Health check route (enhanced with employer module info)
app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    success: true,
    message: 'WorkEthnic Backend Server is running',
    modules: {
      jobSeeker: 'Active',
      employer: 'Active'
    },
    database: {
      status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      name: mongoose.connection.name
    },
    endpoints: {
      jobSeeker: ['/api/auth', '/api/jobs', '/api/applications'],
      employer: [
        '/api/employer/auth', 
        '/api/employer/profile', 
        '/api/employer/jobs',
        '/api/employer/applications',
        '/api/employer/analytics',
        '/api/employer/ai'
      ]
    }
  });
});

// Your existing save-signup endpoint (keep exactly as is)
app.post('/api/save-signup', async (req, res) => {
  try {
    // For production, hash the password before saving!
    const user = new User(req.body);
    await user.save();
    res.json({ success: true, user, message: 'Signup data saved!' });
  } catch (err) {
    if (err.code === 11000) { // Duplicate email
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }
    res.status(500).json({ success: false, message: 'Failed to save signup data.', error: err.message });
  }
});

// Enhanced error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: 'Duplicate entry detected'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Handle 404 routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 WorkEthnic Backend running on port ${PORT}`);
  console.log(`📋 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`\n👥 Job Seeker API:`);
  console.log(`   🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`   💼 Jobs: http://localhost:${PORT}/api/jobs`);
  console.log(`   📝 Applications: http://localhost:${PORT}/api/applications`);
  console.log(`\n🏢 Employer API:`);
  console.log(`   🔐 Auth: http://localhost:${PORT}/api/employer/auth`);
  console.log(`   👤 Profile: http://localhost:${PORT}/api/employer/profile`);
  console.log(`   💼 Jobs: http://localhost:${PORT}/api/employer/jobs`);
  console.log(`   📝 Applications: http://localhost:${PORT}/api/employer/applications`);
  console.log(`   📊 Analytics: http://localhost:${PORT}/api/employer/analytics`);
  console.log(`   🤖 AI Tools: http://localhost:${PORT}/api/employer/ai`);
  console.log(`\n✅ All modules loaded successfully!`);
});

module.exports = app;