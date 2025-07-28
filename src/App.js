// src/App.js - Enhanced with Modern Theme System
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { LoadScript } from '@react-google-maps/api';
import 'react-toastify/dist/ReactToastify.css';

// Import layout components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Import Modern Theme System
import { ThemeProvider, ColorPalette } from './components/common/ColorPalette';

// Import pages
import Home from './pages/Home';
import FindJobs from './pages/FindJobs'; 
import PostJob from './pages/PostJob';  
import Login from './pages/Login';
import Signup from './pages/Signup';
import EmployerDashboard from './pages/EmployerDashboard';
import CompanyProfile from './pages/CompanyProfile'; 
import SignupSuccess from './pages/SignupSuccess';
import JobSeekerSummaryDashboard from './pages/JobSeekerSummaryDashboard';
import JobSeekerProfile from './pages/JobSeekerProfile';
import MyApplications from './pages/MyApplications';

// Import global styles
import './styles/globals.css';

const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
const mapsApiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;

const ProtectedRoute = ({ children, requireEmployer = false }) => {
  return children;
};

const EmployerRoute = ({ children }) => {
  return <ProtectedRoute requireEmployer={true}>{children}</ProtectedRoute>;
};

function App() {
  const [showColorPalette, setShowColorPalette] = useState(false);

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <ThemeProvider>
        <LoadScript googleMapsApiKey={mapsApiKey} libraries={['places']}>
          <Router>
            <div className="flex flex-col min-h-screen">
              {/* Enhanced Toast Container with Theme Integration */}
              <ToastContainer 
                position="top-right" 
                autoClose={5000} 
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                toastStyle={{
                  backgroundColor: 'var(--color-white)',
                  color: 'var(--color-text)',
                  borderRadius: '0.75rem',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)'
                }}
              />

              {/* Enhanced Color Palette Debug Component */}
              {showColorPalette && <ColorPalette />}

              {/* Debug Toggle Button (for development) */}
              {process.env.NODE_ENV === 'development' && (
                <button
                  onClick={() => setShowColorPalette(!showColorPalette)}
                  style={{
                    position: 'fixed',
                    top: '10px',
                    right: '10px',
                    zIndex: 9999,
                    backgroundColor: 'var(--color-primary)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '50px',
                    height: '50px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    fontSize: '20px'
                  }}
                  title="Toggle Color Palette Debug"
                >
                  🎨
                </button>
              )}

              <Header />
              <main className="flex-grow">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/jobs" element={<FindJobs />} />
                  <Route path="/browse-jobs" element={<FindJobs />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Signup />} />
                  <Route path="/signup" element={<SignupSuccess />} />

                  {/* Job Seeker Routes */}
                  <Route path="/jobseeker" element={<JobSeekerSummaryDashboard />} />
                  <Route path="/my-applications" element={<MyApplications />} />
                  <Route path="/find-jobs" element={<FindJobs />} />
                  <Route path="/profile" element={<JobSeekerProfile />} />

                  {/* Employer-Protected Routes */}
                  <Route path="/employers" element={
                    <EmployerRoute>
                      <EmployerDashboard />
                    </EmployerRoute>
                  } />
                  <Route path="/postjob" element={
                    <EmployerRoute>
                      <PostJob />
                    </EmployerRoute>
                  } />
                  <Route path="/companyprofile" element={
                    <EmployerRoute>
                      <CompanyProfile />
                    </EmployerRoute>
                  } />
                  <Route path="/employer-dashboard" element={
                    <EmployerRoute>
                      <EmployerDashboard />
                    </EmployerRoute>
                  } />
                  <Route path="/post-job" element={
                    <EmployerRoute>
                      <PostJob />
                    </EmployerRoute>
                  } />
                  <Route path="/company-profile" element={
                    <EmployerRoute>
                      <CompanyProfile />
                    </EmployerRoute>
                  } />

                  {/* 404 */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </LoadScript>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

// Enhanced 404 Page with Modern Theme
const NotFoundPage = () => {
  return (
    <div 
      className="flex items-center justify-center min-h-96"
      style={{
        background: 'var(--gradient-mesh1)',
        minHeight: '60vh'
      }}
    >
      <div 
        className="text-center p-8 rounded-xl"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(15px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.1)'
        }}
      >
        <h1 
          className="text-6xl font-bold mb-4" 
          style={{ 
            color: 'var(--color-primary)',
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          404
        </h1>
        <h2 
          className="text-2xl font-semibold mb-4" 
          style={{ color: 'var(--color-text)' }}
        >
          Page Not Found
        </h2>
        <p 
          className="text-lg mb-6" 
          style={{ color: 'var(--color-gray-600)' }}
        >
          The page you're looking for doesn't exist or has been moved.
        </p>
        <a 
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105 hover:shadow-lg"
          style={{
            background: 'var(--gradient-primary)',
            color: 'white',
            textDecoration: 'none',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
          }}
        >
          <svg 
            className="w-5 h-5 mr-2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" 
            />
          </svg>
          Go Home
        </a>
      </div>
    </div>
  );
};

export default App;