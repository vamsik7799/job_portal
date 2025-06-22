// src/pages/Login.js - Updated to Match Your Existing Schema
import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useTheme } from '../components/common/ColorPalette';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { theme } = useTheme();
  const navigate = useNavigate();
  const navigateHome = () => { window.location.href = '/'; };
  
  // Updated navigateToDashboard function with better debugging
  const navigateToDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    console.log('User data for navigation:', user); // Debug log
    console.log('UserType detected:', user?.userType); // Debug log
    
    // Check userType from the user object (from your DB)
    if (user?.userType === 'employer' || user?.role === 'employer') {
      console.log('Navigating to employer dashboard');
      navigate('/employers');
    } else if (user?.userType === 'jobseeker' || user?.role === 'jobseeker' || user?.role === 'user') {
      console.log('Navigating to job seeker dashboard');
      navigate('/jobseeker');
    } else {
      // Fallback: if no userType specified, default to job seeker
      console.log('No userType found, defaulting to job seeker dashboard');
      navigate('/jobseeker');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Updated handleSubmit function with better userType handling
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');
    
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('authToken', data.token);
        
        // Debug: Log the response data
        console.log('Login response user data:', data.user);
        
        // Store user data (should include userType from your backend)
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else {
        setErrors({ submit: data.message || 'Login failed' });
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Demo fallback logic - updated with userType
      if (formData.email === 'demo@workethnic.com' && formData.password === 'password123') {
        localStorage.setItem('authToken', 'demo-token-123');
        localStorage.setItem('user', JSON.stringify({ 
          id: 1, 
          email: formData.email, 
          name: 'Demo User', 
          role: 'user',
          userType: 'jobseeker' // Add userType for demo user
        }));
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else if (formData.email === 'employer@demo.com' && formData.password === 'password123') {
        // Additional demo employer account
        localStorage.setItem('authToken', 'demo-employer-token-123');
        localStorage.setItem('user', JSON.stringify({ 
          id: 2, 
          email: formData.email, 
          name: 'Demo Employer', 
          role: 'employer',
          userType: 'employer',
          companyName: 'Demo Company'
        }));
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else if (formData.email === 'deepikap@workethnic.com' && formData.password === 'password123') {
        // Demo with your actual employer account structure
        localStorage.setItem('authToken', 'demo-deepika-token-123');
        localStorage.setItem('user', JSON.stringify({ 
          id: 3,
          firstName: 'DEEPIKA',
          lastName: 'PITCHIKALA',
          email: formData.email, 
          companyName: 'WorkEthnic',
          organization: 'WorkEthnic',
          userType: 'employer',
          provider: 'email'
        }));
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else if (formData.email === 'poogogi@gmail.com' && formData.password === 'password123') {
        // Demo with your actual job seeker account structure
        localStorage.setItem('authToken', 'demo-poornima-token-123');
        localStorage.setItem('user', JSON.stringify({ 
          id: 4,
          firstName: 'Poornima',
          lastName: 'Gogi',
          email: formData.email, 
          jobTitle: 'DE',
          experience: 'entry',
          userType: 'jobseeker',
          provider: 'email'
        }));
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else {
        setErrors({ submit: 'Invalid credentials. Try your existing accounts or demo accounts, or start the backend server' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Updated Google login with userType handling
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });
        const profile = res.data;
        
        localStorage.setItem('authToken', tokenResponse.access_token);
        localStorage.setItem('user', JSON.stringify({
          email: profile.email,
          name: profile.name,
          picture: profile.picture,
          provider: 'google',
          userType: 'jobseeker' // Default Google users to job seeker
        }));
        
        setSuccessMessage('Google login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } catch (err) {
        console.error('Google login error:', err);
        setErrors({ submit: 'Failed to fetch Google user info' });
      }
    },
    onError: (error) => {
      console.error('Google login error:', error);
      setErrors({ submit: 'Google login failed. Please try again.' });
    },
  });

  return (
    <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: theme.background, color: theme.text }}>
      <motion.div 
        className="max-w-md w-full p-8 rounded-3xl shadow-2xl"
        style={{ backgroundColor: theme.card, color: theme.text }}
        initial={{ opacity: 0, y: 50 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <motion.h2 
          className="text-3xl font-bold mb-6 text-center"
          initial={{ opacity: 0, scale: 0.8 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ delay: 0.2 }}
        >
          🔐 Sign in
        </motion.h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Input */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label htmlFor="email" className="block text-sm font-medium mb-2 text-gray-700">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="you@workethnic.com"
              value={formData.email}
              onChange={handleInputChange}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              style={{ 
                focusRingColor: '#2563eb',
                focusBorderColor: '#2563eb' 
              }}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1 flex items-center">
                <span className="mr-1">⚠️</span>
                {errors.email}
              </p>
            )}
          </motion.div>

          {/* Password Input */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label htmlFor="password" className="block text-sm font-medium mb-2 text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors pr-12 ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1 flex items-center">
                <span className="mr-1">⚠️</span>
                {errors.password}
              </p>
            )}
          </motion.div>

          {/* Remember Me */}
          <motion.div 
            className="flex items-center justify-between"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <label className="flex items-center">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">Remember me</span>
            </label>
            <a href="#" className="text-sm text-blue-600 hover:underline">
              Forgot password?
            </a>
          </motion.div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={isLoading}
            whileTap={{ scale: 0.95 }}
            className="w-full py-3 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#2563eb', color: '#fff' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                Signing in...
              </div>
            ) : (
              'Sign in'
            )}
          </motion.button>

          {/* Error/Success Messages */}
          {errors.submit && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3 bg-red-50 border border-red-200 rounded-lg"
            >
              <p className="text-red-600 text-sm flex items-center">
                <span className="mr-2">⚠️</span>
                {errors.submit}
              </p>
            </motion.div>
          )}
          
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3 bg-green-50 border border-green-200 rounded-lg"
            >
              <p className="text-green-600 text-sm flex items-center">
                <span className="mr-2">✅</span>
                {successMessage}
              </p>
            </motion.div>
          )}

          {/* Divider */}
          <div className="flex items-center justify-center">
            <span className="text-sm text-gray-500">or</span>
          </div>

          {/* Google Login */}
          <motion.button
            type="button"
            onClick={() => googleLogin()}
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full inline-flex justify-center items-center py-3 px-4 border rounded-lg shadow-md text-sm font-medium transition-all duration-200 hover:shadow-lg"
            style={{ 
              backgroundColor: theme.card, 
              color: theme.text, 
              borderColor: theme.border || '#e5e7eb' 
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign in with Google
          </motion.button>
        </form>

        {/* Demo Credentials Helper */}
        <motion.div 
          className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-xs text-blue-700 text-center">
            <strong>Demo Accounts:</strong><br/>
            <strong>Your Accounts:</strong><br/>
            Employer: deepikap@workethnic.com / password123<br/>
            Job Seeker: poogogi@gmail.com / password123<br/>
            <strong>Or Generic Demo:</strong><br/>
            Job Seeker: demo@workethnic.com / password123<br/>
            Employer: employer@demo.com / password123
          </p>
        </motion.div>

        {/* Sign Up Link */}
        <motion.div 
          className="text-center mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <span className="text-sm text-gray-600">
            Don't have an account?{' '}
          </span>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Sign up
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;