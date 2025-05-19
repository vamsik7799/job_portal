// Updated App.js with ThemeProvider integration
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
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

// Import globals styles
import './styles/globals.css';
        
function App() {
  const [showColorPalette, setShowColorPalette] = useState(false); // Changed to false by default

  return (
    <ThemeProvider>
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
          {/* Color Palette - Now properly integrated */}
          {showColorPalette && <ColorPalette />}
          
          <Header />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/jobs" element={<FindJobs />} />
              <Route path="/browse-jobs" element={<FindJobs />} /> {/* Alternative route */}
              <Route path="/login" element={<Login />} />
              <Route path="/signin" element={<Login />} /> {/* Alternative route */}
              <Route path="/postjob" element={<PostJob />} />
              {/* Add more routes as needed */}
              <Route path="*" element={<NotFoundPage />} /> {/* 404 page */}
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </ThemeProvider>
  );
}

// Simple 404 Component
const NotFoundPage = () => {
  return (
    <div className="flex items-center justify-center min-h-96">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>
          404
        </h1>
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