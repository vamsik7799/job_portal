const axios = require('axios');

const exchangeCodeForToken = async (code) => {
  try {
    const tokenResponse = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', {
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${process.env.FRONTEND_URL}/auth/linkedin/callback`,
      client_id: process.env.LINKEDIN_CLIENT_ID,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET,
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return tokenResponse.data.access_token;
  } catch (error) {
    throw new Error('Failed to exchange LinkedIn code for token');
  }
};

const getLinkedInProfile = async (accessToken) => {
  try {
    // Get basic profile
    const profileResponse = await axios.get('https://api.linkedin.com/v2/people/~', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // Get email
    const emailResponse = await axios.get('https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const profile = profileResponse.data;
    const email = emailResponse.data.elements[0]['handle~'].emailAddress;

    return {
      linkedinId: profile.id,
      email,
      firstName: profile.localizedFirstName,
      lastName: profile.localizedLastName,
      name: `${profile.localizedFirstName} ${profile.localizedLastName}`,
      profilePicture: profile.profilePicture?.['displayImage~']?.elements?.[0]?.identifiers?.[0]?.identifier,
    };
  } catch (error) {
    throw new Error('Failed to get LinkedIn profile');
  }
};

const getLinkedInAuthUrl = () => {
  const state = Math.random().toString(36).substring(2, 15);
  const scope = 'r_liteprofile r_emailaddress';
  
  return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.FRONTEND_URL + '/auth/linkedin/callback')}&state=${state}&scope=${scope}`;
};

module.exports = {
  exchangeCodeForToken,
  getLinkedInProfile,
  getLinkedInAuthUrl,
};