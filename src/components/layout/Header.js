 
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiMenu, FiX, FiUser } from 'react-icons/fi';
import { useTheme } from '../common/ColorPalette';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { colors } = useTheme();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="shadow" style={{ backgroundColor: 'white', borderBottom: `1px solid ${colors.gray200}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="text-2xl font-bold transition-colors" style={{ color: colors.primary }}>
                WorkEthnic
              </Link>
            </div>
            <nav className="hidden md:ml-6 md:flex md:space-x-8">
              <Link to="/" className="inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-all" style={{ color: isActive('/') ? colors.primary : colors.gray700, borderBottomColor: isActive('/') ? colors.primary : 'transparent' }}>
                Home
              </Link>
              <Link to="/jobs" className="inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-all" style={{ color: isActive('/jobs') ? colors.primary : colors.gray700, borderBottomColor: isActive('/jobs') ? colors.primary : 'transparent' }}>
                Browse Jobs
              </Link>
              <Link to="/postjob" className="inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-all" style={{ color: isActive('/postjob') ? colors.primary : colors.gray700, borderBottomColor: isActive('/postjob') ? colors.primary : 'transparent' }}>
                Post Jobs
              </Link>
              <Link to="/employers" className="inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-all" style={{ color: isActive('/employers') ? colors.primary : colors.gray700, borderBottomColor: isActive('/employers') ? colors.primary : 'transparent' }}>
                For Employers
              </Link>
              <Link to="/about" className="inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-all" style={{ color: isActive('/about') ? colors.primary : colors.gray700, borderBottomColor: isActive('/about') ? colors.primary : 'transparent' }}>
                About
              </Link>
            </nav>
          </div>
          <div className="hidden md:ml-6 md:flex md:items-center">
            <Link to="/login" className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md transition-all" style={{ color: colors.primary, backgroundColor: 'white', borderColor: colors.primary }}>
              Sign in
            </Link>
            <Link to="/register" className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white transition-all" style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
              Sign up
            </Link>
            
          </div>
          <div className="-mr-2 flex items-center md:hidden">
            <button onClick={() => setMobileMenuOpen(true)} className="inline-flex items-center justify-center p-2 rounded-md transition-colors" style={{ color: colors.gray400 }}>
              <span className="sr-only">Open main menu</span>
              <FiMenu className="block h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
