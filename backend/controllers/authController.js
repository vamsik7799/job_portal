// ================================================================
// backend/controllers/authController.js
// ================================================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (userId, userType) => {
  return jwt.sign(
    { userId, userType },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { 
      email, 
      password, 
      name, 
      userType, 
      phone, 
      companyName, 
      jobTitle,
      experience,
      skills,
      location 
    } = req.body;

    // Extract firstName and lastName from name
    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const userData = {
      email,
      password,
      firstName,
      lastName,
      userType,
      phone,
      location,
      agreeToTerms: true,
      provider: 'local',
      status: 'active'
    };

    // Add role-specific fields
    if (userType === 'employer') {
      userData.companyName = companyName;
      userData.jobTitle = jobTitle;
    } else {
      userData.experience = experience;
      userData.skills = skills;
    }

    const user = new User(userData);
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.userType);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        companyName: user.companyName,
        profilePicture: user.profile_picture
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check account status
    if (user.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: `Account is ${user.status}. Please contact support.`
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      return res.status(400).json({
        success: false,
        message: 'Account is temporarily locked due to too many failed login attempts'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // Increment login attempts
      await user.incLoginAttempts();
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      await user.resetLoginAttempts();
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.userType);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        companyName: user.companyName,
        profilePicture: user.profile_picture,
        phone: user.phone,
        location: user.location
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};

// @desc    Google OAuth
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  try {
    const { googleId, email, name, picture, userType = 'jobseeker' } = req.body;

    if (!googleId || !email) {
      return res.status(400).json({
        success: false,
        message: 'Google ID and email are required'
      });
    }

    // Extract firstName and lastName
    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // Check if user exists with Google ID
    let user = await User.findOne({ 'social_auth.google.id': googleId });

    if (!user) {
      // Check if user exists with email
      user = await User.findOne({ email });
      
      if (user) {
        // Link Google account to existing user
        user.social_auth.google = {
          id: googleId,
          email: email,
          picture: picture
        };
        user.profile_picture = user.profile_picture || picture;
        await user.save();
      } else {
        // Create new user
        user = new User({
          email,
          firstName,
          lastName,
          userType,
          provider: 'google',
          email_verified: true,
          profile_picture: picture,
          social_auth: {
            google: {
              id: googleId,
              email: email,
              picture: picture
            }
          },
          agreeToTerms: true,
          status: 'active'
        });
        await user.save();
      }
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.userType);

    res.json({
      success: true,
      message: 'Google authentication successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        profilePicture: user.profile_picture
      }
    });

  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during Google authentication',
      error: error.message
    });
  }
};

// @desc    LinkedIn OAuth
// @route   POST /api/auth/linkedin
// @access  Public
const linkedinAuth = async (req, res) => {
  try {
    const { linkedinId, email, name, profileUrl, userType = 'jobseeker' } = req.body;

    if (!linkedinId || !email) {
      return res.status(400).json({
        success: false,
        message: 'LinkedIn ID and email are required'
      });
    }

    // Extract firstName and lastName
    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // Check if user exists with LinkedIn ID
    let user = await User.findOne({ 'social_auth.linkedin.id': linkedinId });

    if (!user) {
      // Check if user exists with email
      user = await User.findOne({ email });
      
      if (user) {
        // Link LinkedIn account to existing user
        user.social_auth.linkedin = {
          id: linkedinId,
          public_profile_url: profileUrl,
          email: email
        };
        await user.save();
      } else {
        // Create new user
        user = new User({
          email,
          firstName,
          lastName,
          userType,
          provider: 'linkedin',
          email_verified: true,
          social_auth: {
            linkedin: {
              id: linkedinId,
              public_profile_url: profileUrl,
              email: email
            }
          },
          agreeToTerms: true,
          status: 'active'
        });
        await user.save();
      }
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.userType);

    res.json({
      success: true,
      message: 'LinkedIn authentication successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        profilePicture: user.profile_picture
      }
    });

  } catch (error) {
    console.error('LinkedIn auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during LinkedIn authentication',
      error: error.message
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        companyName: user.companyName,
        jobTitle: user.jobTitle,
        experience: user.experience,
        skills: user.skills,
        phone: user.phone,
        location: user.location,
        profilePicture: user.profile_picture,
        emailVerified: user.email_verified,
        preferences: user.preferences,
        createdAt: user.created_at,
        lastLogin: user.last_login
      }
    });

  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user profile',
      error: error.message
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    // In a more sophisticated setup, you might want to:
    // 1. Blacklist the token
    // 2. Clear session data
    // 3. Update user's last activity
    
    // For now, we'll just send a success response
    // The client should remove the token from storage
    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  googleAuth,
  linkedinAuth,
  getMe,
  logout
};


/*
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { verifyGoogleToken, getGoogleUserFromCode } = require('../services/googleAuth');
const { exchangeCodeForToken, getLinkedInProfile } = require('../services/linkedinAuth');

// Regular login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        userType: user.userType,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Register
const register = async (req, res) => {
  try {
    const { email, password, name, userType, firstName, lastName, companyName } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // Create user
    const user = new User({
      email,
      password,
      name,
      userType,
      firstName,
      lastName,
      companyName,
    });

    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        userType: user.userType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Google OAuth
const googleAuth = async (req, res) => {
  try {
    const { token, code } = req.body;

    let googleUser;
    
    if (token) {
      // Handle ID token
      googleUser = await verifyGoogleToken(token);
    } else if (code) {
      // Handle authorization code
      googleUser = await getGoogleUserFromCode(code);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Google token or code required',
      });
    }

    // Find or create user
    let user = await User.findOne({
      $or: [
        { googleId: googleUser.googleId },
        { email: googleUser.email }
      ]
    });

    if (user) {
      // Update existing user
      if (!user.googleId) {
        user.googleId = googleUser.googleId;
      }
      user.profilePicture = googleUser.profilePicture;
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Create new user
      user = new User({
        googleId: googleUser.googleId,
        email: googleUser.email,
        name: googleUser.name,
        firstName: googleUser.firstName,
        lastName: googleUser.lastName,
        profilePicture: googleUser.profilePicture,
        isEmailVerified: googleUser.isEmailVerified,
      });
      await user.save();
    }

    // Generate token
    const jwtToken = generateToken({ userId: user._id });

    res.json({
      success: true,
      message: 'Google authentication successful',
      token: jwtToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        userType: user.userType,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// LinkedIn OAuth
const linkedinAuth = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'LinkedIn authorization code required',
      });
    }

    // Exchange code for access token
    const accessToken = await exchangeCodeForToken(code);
    
    // Get user profile
    const linkedinUser = await getLinkedInProfile(accessToken);

    // Find or create user
    let user = await User.findOne({
      $or: [
        { linkedinId: linkedinUser.linkedinId },
        { email: linkedinUser.email }
      ]
    });

    if (user) {
      // Update existing user
      if (!user.linkedinId) {
        user.linkedinId = linkedinUser.linkedinId;
      }
      user.profilePicture = linkedinUser.profilePicture || user.profilePicture;
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Create new user
      user = new User({
        linkedinId: linkedinUser.linkedinId,
        email: linkedinUser.email,
        name: linkedinUser.name,
        firstName: linkedinUser.firstName,
        lastName: linkedinUser.lastName,
        profilePicture: linkedinUser.profilePicture,
        isEmailVerified: true, // LinkedIn emails are verified
      });
      await user.save();
    }

    // Generate token
    const jwtToken = generateToken({ userId: user._id });

    res.json({
      success: true,
      message: 'LinkedIn authentication successful',
      token: jwtToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        userType: user.userType,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get current user
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Logout
const logout = async (req, res) => {
  // Since we're using JWT, we just need to tell the client to remove the token
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};

module.exports = {
  login,
  register,
  googleAuth,
  linkedinAuth,
  getMe,
  logout,
};

*/