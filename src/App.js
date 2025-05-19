import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import layout components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ColorPalette from './components/common/ColorPalette';

// Import pages
import Home from './pages/Home';
import FindJobs from './pages/FindJobs'; // Add this import
import Login from  './pages/Login';
        
function App() {
  const [showColorPalette, setShowColorPalette] = useState(true);

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} />
        
        {/* Color Palette Toggle Button */}
        <button 
          className="fixed bottom-4 right-4 z-50 bg-primary-600 text-white p-2 rounded-full shadow-lg hover:bg-primary-700"
          onClick={() => setShowColorPalette(!showColorPalette)}
        >
          {showColorPalette ? '×' : '🎨'}
        </button>
        
        {/* Color Palette */}
        {/*{showColorPalette && <ColorPalette />}*/}
        
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<FindJobs />} /> {/* Add this route */}
            <Route path="/login" element={<Login />} /> {/* Add this route */}
            {/* Add more routes as we build them */}
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;