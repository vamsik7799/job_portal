// backend/routes/auth.js
const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const linkedin = require('linkedin-oauth2');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google OAuth callback
router.post('/google', async (req, res) => {
  try {
    const { token } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const user = {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };
    
    // Save user to database or update existing user
    // Generate JWT token
    const jwtToken = generateJWT(user);
    
    res.json({ token: jwtToken, user });
  } catch (error) {
    res.status(400).json({ error: 'Invalid Google token' });
  }
});

// LinkedIn OAuth callback
router.post('/linkedin', async (req, res) => {
  try {
    const { code } = req.body;
    
    // Exchange code for access token
    const tokenData = await linkedin.getAccessToken(
      code,
      process.env.LINKEDIN_CLIENT_ID,
      process.env.LINKEDIN_CLIENT_SECRET,
      `${process.env.FRONTEND_URL}/auth/linkedin/callback`
    );
    
    // Get user profile
    const profile = await linkedin.getProfile(tokenData.access_token);
    
    const user = {
      linkedinId: profile.id,
      email: profile.emailAddress,
      name: `${profile.firstName} ${profile.lastName}`,
      picture: profile.pictureUrl,
    };
    
    // Save user to database
    const jwtToken = generateJWT(user);
    
    res.json({ token: jwtToken, user });
  } catch (error) {
    res.status(400).json({ error: 'LinkedIn authentication failed' });
  }
});

module.exports = router;