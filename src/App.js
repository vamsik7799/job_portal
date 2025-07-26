// src/App.js 
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { LoadScript } from '@react-google-maps/api';
import 'react-toastify/dist/ReactToastify.css';

// Import layout components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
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
//import JobSeekerDashboard from './pages/JobSeekerDashboard';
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
              />
              {showColorPalette && <ColorPalette />}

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

const NotFoundPage = () => {
  return (
    <div className="flex items-center justify-center min-h-96">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>404</h1>
        <p className="text-lg mb-6" style={{ color: 'var(--color-gray-600)' }}>
          Page not found
        </p>
        <a 
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-lg font-semibold transition-all"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            textDecoration: 'none'
          }}
        >
          Go Home
        </a>
      </div>
    </div>
  );
};

export default App;
