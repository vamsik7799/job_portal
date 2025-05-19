// src/components/common/ColorPalette.js
import React from 'react';

const ColorPalette = () => {
  // Single Hyre-Inspired Blue color scheme
  const hyreColorScheme = {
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
  };

  // Apply the Hyre color scheme automatically when component mounts
  React.useEffect(() => {
    applyColorScheme(hyreColorScheme);
  }, []);

  // Preview renderer for the Hyre theme
  const renderPreview = () => {
    const { colors } = hyreColorScheme;
    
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

    // Also set CSS custom properties for easier use
    document.documentElement.style.setProperty('--color-primary', scheme.colors.primary);
    document.documentElement.style.setProperty('--color-secondary', scheme.colors.secondary);
    document.documentElement.style.setProperty('--color-accent', scheme.colors.accent);
    document.documentElement.style.setProperty('--color-background', scheme.colors.background);
    document.documentElement.style.setProperty('--color-surface', scheme.colors.surface);
    document.documentElement.style.setProperty('--color-text', scheme.colors.text);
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
      <h2 className="text-xl font-bold mb-4">Job Portal Theme</h2>
      
      <div className="border rounded-lg p-4 shadow-sm">
        <div className="mb-3">
          <h3 className="font-semibold text-lg">{hyreColorScheme.name}</h3>
          <p className="text-sm text-gray-600">{hyreColorScheme.description}</p>
          <p className="text-xs text-green-600 mt-1">✓ Active Theme</p>
        </div>
        
        {/* Color swatches */}
        <div className="flex mb-3 gap-2">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full" style={{backgroundColor: hyreColorScheme.colors.primary}}></div>
            <span className="text-xs mt-1">Primary</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full" style={{backgroundColor: hyreColorScheme.colors.secondary}}></div>
            <span className="text-xs mt-1">Secondary</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full" style={{backgroundColor: hyreColorScheme.colors.accent}}></div>
            <span className="text-xs mt-1">Accent</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full border" style={{backgroundColor: hyreColorScheme.colors.background}}></div>
            <span className="text-xs mt-1">BG</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full" style={{backgroundColor: hyreColorScheme.colors.surface}}></div>
            <span className="text-xs mt-1">Surface</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full" style={{backgroundColor: hyreColorScheme.colors.text}}></div>
            <span className="text-xs mt-1">Text</span>
          </div>
        </div>
        
        {/* Preview */}
        <div className="mb-3">
          {renderPreview()}
        </div>
        
        <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded border-l-4 border-blue-400">
          <p className="font-medium">Theme Applied</p>
          <p>This Hyre-inspired blue theme is now the default for your job portal. All components will use these colors automatically.</p>
        </div>
      </div>
    </div>
  );
};

export default ColorPalette;