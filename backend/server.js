
const express = require('express');
const fs = require('fs');
const path = require('path');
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


// POST endpoint to save signup data
app.post('/api/save-signup', (req, res) => {
  
  const userData = req.body;
  const filePath = path.join(__dirname, 'signups.json');

  // Read existing signups or start with an empty array
  fs.readFile(filePath, (err, data) => {
    let signups = [];
    if (!err && data.length > 0) {
      try {
        signups = JSON.parse(data);
      } catch (e) {
        signups = [];
      }
    }
    signups.push(userData);

    fs.writeFile(filePath, JSON.stringify(signups, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Failed to save signup data.' });
      }
      res.json({ success: true, message: 'Signup data saved!' });
    });
  });
});

// (Optional) GET endpoint to view all signups
app.get('/api/signups', (req, res) => {
  console.log('Received signup:', req.body);
  const filePath = path.join(__dirname, 'signups.json');
  fs.readFile(filePath, (err, data) => {
    if (err) return res.json([]);
    try {
      res.json(JSON.parse(data));
    } catch {
      res.json([]);
    }
  });
});

/*
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
*/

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