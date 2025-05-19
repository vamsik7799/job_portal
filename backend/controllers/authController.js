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