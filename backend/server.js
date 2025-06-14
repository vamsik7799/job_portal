const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications'); 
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

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

// Health check route
app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    success: true,
    message: 'WorkEthnic Backend Server is running',
    database: {
      status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      name: mongoose.connection.name
    }
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 WorkEthnic Backend running on port ${PORT}`);
  console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`💼 Jobs: http://localhost:${PORT}/api/jobs`);
});

// Import User model

// POST endpoint to save signup data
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

/*
const express = require('express');
//const fs = require('fs');
//const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
console.log('MONGODB_URI:', process.env.MONGODB_URI);
// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'WorkEthnic API is running!',
    timestamp: new Date().toISOString(),
  });
});


const PORT = process.env.PORT || 3001;

// Import User model
const User = require('./models/User');
// POST endpoint to save signup data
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


/*
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
*/
/*
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
});

*/