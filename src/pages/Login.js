// src/pages/Login.js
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
  const navigateToDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.userType === 'employer') {
      navigate('/employer');
    } else {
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
        localStorage.setItem('user', JSON.stringify(data.user));
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else {
        setErrors({ submit: data.message || 'Login failed' });
      }
    } catch {
      if (formData.email === 'demo@workethnic.com' && formData.password === 'password123') {
        localStorage.setItem('authToken', 'demo-token-123');
        localStorage.setItem('user', JSON.stringify({ id: 1, email: formData.email, name: 'Demo User', role: 'user' }));
        if (formData.rememberMe) localStorage.setItem('rememberUser', 'true');
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } else {
        setErrors({ submit: 'Invalid credentials. Try demo@workethnic.com / password123 or start the backend server' });
      }
    } finally {
      setIsLoading(false);
    }
  };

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
          provider: 'google'
        }));
        setSuccessMessage('Google login successful! Redirecting...');
        setTimeout(() => navigateToDashboard(), 1500);
      } catch (err) {
        setErrors({ submit: 'Failed to fetch Google user info' });
      }
    },
    onError: () => setErrors({ submit: 'Google login failed. Please try again.' }),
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
          <motion.input
            type="email"
            name="email"
            placeholder="you@workethnic.com"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
            whileFocus={{ scale: 1.01 }}
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}

          <motion.input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2"
            whileFocus={{ scale: 1.01 }}
          />
          {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}

          <motion.button
              type="submit"
              disabled={isLoading}
              whileTap={{ scale: 0.95 }}
              className="w-full py-3 rounded-lg font-semibold transition-all duration-300"
              style={{ backgroundColor: '#2563eb', color: '#fff', padding: '0.5rem 0.25rem'}} // <-- Changed here
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
          </motion.button>

          {errors.submit && <p className="text-red-500 text-sm">{errors.submit}</p>}
          {successMessage && <p className="text-green-500 text-sm">{successMessage}</p>}

          <div className="flex items-center justify-center">
            <span className="text-sm text-gray-500">or</span>
          </div>

          <motion.button
            type="button"
            onClick={() => googleLogin()}
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full inline-flex justify-center items-center py-3 px-4 border rounded-lg shadow-md text-sm font-medium"
            style={{ backgroundColor: theme.card, color: theme.text, borderColor: theme.border }}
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
      </motion.div>
    </div>
  );
};

export default Login;
