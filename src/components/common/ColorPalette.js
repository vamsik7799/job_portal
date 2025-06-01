// Solution 1: Enhanced ColorPalette.js with Theme Provider
import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';

// Color scheme definition
const hyreColorScheme = {
  name: "Hyre-Inspired Blue",
  description: "Professional blue scheme similar to the Hyre template",
  colors: {
    primary: "#0283c6",
    secondary: "#101828",
    accent: "#FF5722",
    background: "#FFFFFF",
    surface: "#F7F9FC",
    text: "#1A1D1F",
    success: "#10B981",
    warning: "#F59E0B",
    error: "#EF4444",
    // Derived colors
    primaryLight: "#E6F0FF",
    primaryDark: "#1D41B8",
    gray50: "#F9FAFB",
    gray100: "#F3F4F6",
    gray200: "#E5E7EB",
    gray300: "#D1D5DB",
    gray400: "#9CA3AF",
    gray500: "#6B7280",
    gray600: "#4B5563",
    gray700: "#374151",
    gray800: "#1F2937",
    gray900: "#111827",
  }
};

// Theme Context
const ThemeContext = createContext();

// Custom hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme Provider Component
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(hyreColorScheme);

  useEffect(() => {
    applyColorScheme(theme);
  }, [theme]);

  const applyColorScheme = (scheme) => {
    const root = document.documentElement;
    
    // Apply CSS custom properties
    Object.entries(scheme.colors).forEach(([key, value]) => {
      const cssVar = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      root.style.setProperty(cssVar, value);
    });

    // Apply to Tailwind if available
    if (window.tailwind && window.tailwind.config) {
      window.tailwind.config.theme.extend.colors = {
        ...window.tailwind.config.theme.extend.colors,
        primary: {
          DEFAULT: scheme.colors.primary,
          50: adjustColor(scheme.colors.primary, 0.9),
          100: adjustColor(scheme.colors.primary, 0.8),
          200: adjustColor(scheme.colors.primary, 0.6),
          300: adjustColor(scheme.colors.primary, 0.4),
          400: adjustColor(scheme.colors.primary, 0.2),
          500: scheme.colors.primary,
          600: adjustColor(scheme.colors.primary, -0.1),
          700: adjustColor(scheme.colors.primary, -0.2),
          800: adjustColor(scheme.colors.primary, -0.3),
          900: adjustColor(scheme.colors.primary, -0.4),
        },
        secondary: {
          DEFAULT: scheme.colors.secondary,
          500: scheme.colors.secondary,
        },
        accent: {
          DEFAULT: scheme.colors.accent,
          500: scheme.colors.accent,
        },
        surface: scheme.colors.surface,
        success: scheme.colors.success,
        warning: scheme.colors.warning,
        error: scheme.colors.error,
      };
    }

    // Create dynamic gradients
    root.style.setProperty(
      '--gradient-primary', 
      `linear-gradient(135deg, ${scheme.colors.primary} 0%, ${scheme.colors.primaryDark} 100%)`
    );
    root.style.setProperty(
      '--gradient-hero', 
      `linear-gradient(135deg, ${scheme.colors.primary} 0%, #162F94 100%)`
    );
  };

  const adjustColor = (hex, amount) => {
    let r = parseInt(hex.substring(1, 3), 16);
    let g = parseInt(hex.substring(3, 5), 16);
    let b = parseInt(hex.substring(5, 7), 16);

    if (amount > 0) {
      r = Math.min(255, Math.floor(r + (255 - r) * amount));
      g = Math.min(255, Math.floor(g + (255 - g) * amount));
      b = Math.min(255, Math.floor(b + (255 - b) * amount));
    } else {
      amount = Math.abs(amount);
      r = Math.max(0, Math.floor(r * (1 - amount)));
      g = Math.max(0, Math.floor(g * (1 - amount)));
      b = Math.max(0, Math.floor(b * (1 - amount)));
    }

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  const contextValue = useMemo(
    () => ({ theme, setTheme, colors: theme.colors }),
    [theme, setTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

// Optional: Color Palette Component for debugging/preview
export const ColorPalette = () => {
  const { theme, colors } = useTheme();

  return (
    <div className="fixed right-0 top-0 h-screen bg-white shadow-lg p-4 overflow-y-auto w-96 z-50">
      <h2 className="text-xl font-bold mb-4">Job Portal Theme</h2>
      
      <div className="border rounded-lg p-4 shadow-sm">
        <div className="mb-3">
          <h3 className="font-semibold text-lg">{theme.name}</h3>
          <p className="text-sm text-gray-600">{theme.description}</p>
          <p className="text-xs text-green-600 mt-1">✓ Active Theme</p>
        </div>
        
        {/* Color swatches */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {Object.entries(colors).map(([name, color]) => (
            <div key={name} className="flex flex-col items-center">
              <div 
                className="w-8 h-8 rounded-full border" 
                style={{backgroundColor: color}}
              ></div>
              <span className="text-xs mt-1 capitalize">{name}</span>
            </div>
          ))}
        </div>
        
        {/* Live Preview */}
        <div className="rounded-lg overflow-hidden shadow-lg mb-4">
          <div 
            className="p-4 text-white"
            style={{ background: `var(--gradient-primary)` }}
          >
            <h3 className="text-lg font-bold">WorkEthnic</h3>
            <p className="text-sm opacity-90">Find your perfect job match</p>
          </div>
          <div className="p-4 bg-white">
            <div 
              className="p-3 rounded-lg mb-3"
              style={{ backgroundColor: colors.surface }}
            >
              <h4 className="font-bold" style={{ color: colors.text }}>Sample Job</h4>
              <p className="text-sm" style={{ color: colors.gray600 }}>Company Name</p>
              <span 
                className="inline-block px-2 py-1 rounded text-xs text-white"
                style={{ backgroundColor: colors.accent }}
              >
                New
              </span>
            </div>
            <button 
              className="w-full py-2 rounded font-semibold text-white"
              style={{ backgroundColor: colors.primary }}
            >
              Browse Jobs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeProvider;