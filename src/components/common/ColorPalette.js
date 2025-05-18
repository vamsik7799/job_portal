// src/components/common/ColorPalette.js
import React from 'react';

const ColorPalette = () => {
  // Professional color schemes inspired by job portals like Hyre
  const colorSchemes = [
    // Add GitLab-inspired color scheme
    {
      name: "GitLab Inspired",
      description: "Deep purple background with orange and teal accents",
      colors: {
        primary: "#4B2E83", // GitLab orange
        secondary: "#FF6E40", // Deep purple (background)
        accent: "#55C0C0", // Teal accent
        background: "#FFFFFF", // White background
        surface: "#F9F9F9", // Light gray surface
        text: "#2E2E2E", // Dark text
       // primary: "#FF6E40", // GitLab orange
       // secondary: "#4B2E83", // Deep purple (background)
       // accent: "#55C0C0", // Teal accent
       // background: "#FFFFFF", // White background
       // surface: "#F9F9F9", // Light gray surface
       // text: "#2E2E2E", // Dark text
      }
    },
    {
      name: "Hyre-Inspired Blue",
      description: "Professional blue scheme similar to the Hyre template",
      colors: {
        primary: "#2B6AF3", // Bold blue
        secondary: "#101828", // Dark navy/black
        accent: "#FF5722", // Orange accent
        background: "#FFFFFF", // White background
        surface: "#F7F9FC", // Light gray surface
        text: "#1A1D1F", // Dark text
      }
    },
    {
      name: "Modern Recruitment",
      description: "Clean, modern palette for a recruitment platform",
      colors: {
        primary: "#6366F1", // Indigo
        secondary: "#4F46E5", // Darker indigo
        accent: "#F43F5E", // Rose/pink
        background: "#FFFFFF", // White background
        surface: "#F9FAFB", // Very light gray surface
        text: "#1F2937", // Dark gray text
      }
    },
    {
      name: "Tech Talent",
      description: "Bold tech-focused color scheme",
      colors: {
        primary: "#0EA5E9", // Sky blue
        secondary: "#0369A1", // Darker blue
        accent: "#22C55E", // Green accent
        background: "#FFFFFF", // White background
        surface: "#F0F9FF", // Very light blue surface
        text: "#0F172A", // Dark blue-gray text
      }
    },
    {
      name: "Professional Purple",
      description: "Sophisticated purple scheme with gold accents",
      colors: {
        primary: "#8B5CF6", // Purple
        secondary: "#6D28D9", // Darker purple
        accent: "#F59E0B", // Amber/gold
        background: "#FFFFFF", // White background
        surface: "#F5F3FF", // Very light purple
        text: "#1E293B", // Dark slate
      }
    },
    {
      name: "Corporate Green",
      description: "Trust-building green palette",
      colors: {
        primary: "#10B981", // Emerald
        secondary: "#059669", // Darker green
        accent: "#3B82F6", // Blue accent
        background: "#FFFFFF", // White background
        surface: "#F1FDF7", // Very light green
        text: "#0F172A", // Dark blue-gray
      }
    },
    {
      name: "Talent Hub",
      description: "Warm, inviting recruitment scheme",
      colors: {
        primary: "#F97316", // Orange
        secondary: "#C2410C", // Darker orange
        accent: "#0EA5E9", // Sky blue
        background: "#FFFFFF", // White
        surface: "#FFF7ED", // Very light orange
        text: "#1E293B", // Dark slate
      }
    },
  ];

  // Customized preview renderer to handle different themes including GitLab
  const renderPreview = (scheme) => {
    const { colors, name } = scheme;
    
    // Special rendering for GitLab-inspired theme
    if (name === "GitLab Inspired") {
      return (
        <div className="rounded-lg overflow-hidden shadow-lg" style={{ maxWidth: '320px', margin: '0 auto' }}>
          {/* Header section with GitLab-style deep purple background */}
          <div style={{ 
            backgroundColor: colors.secondary, 
            color: 'white', 
            padding: '24px 16px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative elements like GitLab has */}
            <div style={{
              position: 'absolute',
              top: '10px',
              right: '20px',
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              backgroundColor: colors.accent,
              opacity: 0.7
            }}></div>
            <div style={{
              position: 'absolute',
              bottom: '30px',
              right: '50px',
              width: '10px',
              height: '10px',
              backgroundColor: colors.primary,
              transform: 'rotate(45deg)',
              opacity: 0.6
            }}></div>
            
            <h3 className="text-xl font-bold mb-2">WorkEthnic</h3>
            <p className="text-sm opacity-80">The next step in job matching</p>
            
            {/* Date similar to GitLab style */}
            <p className="text-xs mt-6 opacity-70">June 25, 2025</p>
            
            <button 
              style={{ 
                backgroundColor: colors.primary, 
                color: 'white', 
                padding: '8px 16px', 
                borderRadius: '4px',
                fontWeight: 'bold',
                marginTop: '16px',
                border: 'none'
              }}
            >
              Join us virtually
            </button>
          </div>
          
          {/* Content area */}
          <div style={{ backgroundColor: colors.background, padding: '16px' }}>
            {/* Job card */}
            <div style={{ backgroundColor: colors.surface, borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 style={{ color: colors.text, fontWeight: 'bold', marginBottom: '4px' }}>Senior Developer</h4>
                  <p style={{ color: colors.secondary, fontSize: '14px' }}>TechCorp Inc.</p>
                </div>
                <span style={{ 
                  backgroundColor: colors.accent, 
                  color: 'white', 
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px', 
                  fontWeight: 'bold'
                }}>
                  New
                </span>
              </div>
              
              <div style={{ 
                display: 'flex', 
                gap: '8px',
                marginTop: '12px',
                fontSize: '12px',
                color: colors.text
              }}>
                <span>Full-time</span>
                <span>•</span>
                <span>Remote</span>
                <span>•</span>
                <span>$120k-$150k</span>
              </div>
            </div>
            
            {/* Button */}
            <button 
              style={{ 
                backgroundColor: colors.secondary, 
                color: 'white', 
                padding: '10px 0', 
                borderRadius: '4px',
                fontWeight: 'bold',
                width: '100%',
                border: 'none'
              }}
            >
              Browse All Jobs
            </button>
          </div>
        </div>
      );
    }
    
    // Default rendering for other themes (your existing code)
    return (
      <div className="rounded-lg overflow-hidden shadow-lg" style={{ maxWidth: '320px', margin: '0 auto' }}>
        {/* Header section */}
        <div style={{ backgroundColor: colors.primary, color: 'white', padding: '24px 16px' }}>
          <h3 className="text-xl font-bold mb-2">WorkEthnic</h3>
          <p className="text-sm opacity-80">Find your perfect job match</p>
          <button 
            style={{ 
              backgroundColor: 'white', 
              color: colors.primary, 
              padding: '8px 16px', 
              borderRadius: '4px',
              fontWeight: 'bold',
              marginTop: '16px',
              border: 'none'
            }}
          >
            Get Started
          </button>
        </div>
        
        {/* Content area */}
        <div style={{ backgroundColor: colors.background, padding: '16px' }}>
          {/* Job card */}
          <div style={{ backgroundColor: colors.surface, borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h4 style={{ color: colors.text, fontWeight: 'bold', marginBottom: '4px' }}>Senior Developer</h4>
                <p style={{ color: colors.secondary, fontSize: '14px' }}>TechCorp Inc.</p>
              </div>
              <span style={{ 
                backgroundColor: colors.accent, 
                color: 'white', 
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px', 
                fontWeight: 'bold'
              }}>
                New
              </span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              gap: '8px',
              marginTop: '12px',
              fontSize: '12px',
              color: colors.text
            }}>
              <span>Full-time</span>
              <span>•</span>
              <span>Remote</span>
              <span>•</span>
              <span>$120k-$150k</span>
            </div>
          </div>
          
          {/* Button */}
          <button 
            style={{ 
              backgroundColor: colors.primary, 
              color: 'white', 
              padding: '10px 0', 
              borderRadius: '4px',
              fontWeight: 'bold',
              width: '100%',
              border: 'none'
            }}
          >
            Browse All Jobs
          </button>
        </div>
      </div>
    );
  };

  // Apply color scheme to Tailwind config
  const applyColorScheme = (scheme) => {
    // This would update the Tailwind config in the CDN
    if (window.tailwind && window.tailwind.config) {
      window.tailwind.config.theme.extend.colors.primary = {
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
      };
      
      // Add secondary colors too
      window.tailwind.config.theme.extend.colors.secondary = {
        DEFAULT: scheme.colors.secondary,
        50: adjustColor(scheme.colors.secondary, 0.9),
        100: adjustColor(scheme.colors.secondary, 0.8),
        200: adjustColor(scheme.colors.secondary, 0.6),
        300: adjustColor(scheme.colors.secondary, 0.4),
        400: adjustColor(scheme.colors.secondary, 0.2),
        500: scheme.colors.secondary,
        600: adjustColor(scheme.colors.secondary, -0.1),
        700: adjustColor(scheme.colors.secondary, -0.2),
        800: adjustColor(scheme.colors.secondary, -0.3),
        900: adjustColor(scheme.colors.secondary, -0.4),
      };
      
      window.tailwind.config.theme.extend.colors.accent = scheme.colors.accent;
      
      // Force a refresh to apply the new colors
      document.body.classList.add('refresh-styles');
      setTimeout(() => {
        document.body.classList.remove('refresh-styles');
      }, 100);
    }
  };

  // Helper function to adjust color brightness
  const adjustColor = (hex, amount) => {
    let r = parseInt(hex.substring(1, 3), 16);
    let g = parseInt(hex.substring(3, 5), 16);
    let b = parseInt(hex.substring(5, 7), 16);

    // Adjust brightness
    if (amount > 0) {
      // Lighten
      r = Math.min(255, Math.floor(r + (255 - r) * amount));
      g = Math.min(255, Math.floor(g + (255 - g) * amount));
      b = Math.min(255, Math.floor(b + (255 - b) * amount));
    } else {
      // Darken
      amount = Math.abs(amount);
      r = Math.max(0, Math.floor(r * (1 - amount)));
      g = Math.max(0, Math.floor(g * (1 - amount)));
      b = Math.max(0, Math.floor(b * (1 - amount)));
    }

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  return (
    <div className="fixed right-0 top-0 h-screen bg-white shadow-lg p-4 overflow-y-auto w-96 z-50">
      <h2 className="text-xl font-bold mb-4">Color Schemes</h2>
      
      <div className="grid gap-6">
        {colorSchemes.map((scheme, index) => (
          <div key={index} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="mb-3">
              <h3 className="font-semibold text-lg">{scheme.name}</h3>
              <p className="text-sm text-gray-600">{scheme.description}</p>
            </div>
            
            {/* Color swatches */}
            <div className="flex mb-3 gap-2">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full" style={{backgroundColor: scheme.colors.primary}}></div>
                <span className="text-xs mt-1">Primary</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full" style={{backgroundColor: scheme.colors.secondary}}></div>
                <span className="text-xs mt-1">Secondary</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full" style={{backgroundColor: scheme.colors.accent}}></div>
                <span className="text-xs mt-1">Accent</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full border" style={{backgroundColor: scheme.colors.background}}></div>
                <span className="text-xs mt-1">BG</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full" style={{backgroundColor: scheme.colors.surface}}></div>
                <span className="text-xs mt-1">Surface</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full" style={{backgroundColor: scheme.colors.text}}></div>
                <span className="text-xs mt-1">Text</span>
              </div>
            </div>
            
            {/* Preview */}
            <div className="mb-3">
              {renderPreview(scheme)}
            </div>
            
            {/* Apply button */}
            <button 
              onClick={() => applyColorScheme(scheme)}
              className="w-full py-2 bg-gray-800 text-white rounded hover:bg-gray-700 transition-colors mt-2"
            >
              Apply This Scheme
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ColorPalette;