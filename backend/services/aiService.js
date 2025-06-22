// backend/services/aiService.js
class AIService {
  static async generateJobDescription(jobTitle, requirements) {
    // In a real implementation, integrate with OpenAI API or similar
    // For demo purposes, return a template-based description
    
    const templates = {
      'frontend developer': 'We are seeking a talented Frontend Developer to join our dynamic team. You will be responsible for creating exceptional user experiences using modern web technologies.',
      'backend developer': 'Join our team as a Backend Developer where you will design and implement scalable server-side applications and APIs.',
      'full stack developer': 'We are looking for a versatile Full Stack Developer who can work across the entire technology stack.',
      'product manager': 'Drive product strategy and execution as our Product Manager, working closely with engineering and design teams.',
      'designer': 'Create beautiful and intuitive user experiences as our Designer, collaborating with product and engineering teams.'
    };
    
    const baseDescription = templates[jobTitle.toLowerCase()] || 
      `We are looking for a qualified ${jobTitle} to join our growing team.`;
    
    return {
      description: `${baseDescription}\n\nResponsibilities:\n${requirements.map(req => `• ${req}`).join('\n')}\n\nJoin us and make an impact in a collaborative, innovative environment.`,
      confidence: 0.85
    };
  }
  
  static calculateSEOScore(jobData) {
    let score = 0;
    
    // Title optimization (20 points)
    if (jobData.title && jobData.title.length >= 10) score += 20;
    
    // Description optimization (30 points)
    if (jobData.description) {
      if (jobData.description.length >= 200) score += 15;
      if (jobData.description.length >= 500) score += 15;
    }
    
    // Keywords in description (20 points)
    const keywords = ['experience', 'skills', 'responsibilities', 'requirements'];
    const descLower = jobData.description?.toLowerCase() || '';
    keywords.forEach(keyword => {
      if (descLower.includes(keyword)) score += 5;
    });
    
    // Location specified (10 points)
    if (jobData.location) score += 10;
    
    // Salary range specified (10 points)
    if (jobData.salaryMin && jobData.salaryMax) score += 10;
    
    // Benefits listed (10 points)
    if (jobData.benefits && jobData.benefits.length > 0) score += 10;
    
    return { score: Math.min(score, 100) };
  }
}

module.exports = AIService;

// backend/app.js - Main Express app setup
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

const app = express();

// Database connection
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/employer/auth', require('./routes/employer/auth'));
app.use('/api/employer/profile', require('./routes/employer/profile'));
app.use('/api/employer/jobs', require('./routes/employer/jobs'));
app.use('/api/employer/applications', require('./routes/employer/applications'));
app.use('/api/employer/analytics', require('./routes/employer/analytics'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Employer API server running on port ${PORT}`);
});

module.exports = app;