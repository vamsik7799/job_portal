import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme,ThemeProvider} from '../components/common/ColorPalette';
const SignupSuccess = () => (
  <div className="min-h-screen flex flex-col items-center justify-center">
    <h1 className="text-3xl font-bold mb-4">Account Created!</h1>
    <p className="mb-6">Your account has been created successfully.</p>
    <a href="/login" className="text-blue-600 underline">Go to Login</a>
  </div>
);

export default SignupSuccess;