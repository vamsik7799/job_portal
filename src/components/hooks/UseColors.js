// Solution 2: Hook-based Approach with Styled Components

// hooks/useColors.js
import { useEffect, useState } from 'react';

// Your color scheme
const colorScheme = {
  primary: "#2B6AF3",
  secondary: "#101828", 
  accent: "#FF5722",
  background: "#FFFFFF",
  surface: "#F7F9FC",
  text: "#1A1D1F",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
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
};

// Custom hook to get colors
export const useColors = () => {
  const [colors, setColors] = useState(colorScheme);

  useEffect(() => {
    // Apply colors to CSS variables
    const root = document.documentElement;
    Object.entries(colors).forEach(([key, value]) => {
      const cssVar = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      root.style.setProperty(cssVar, value);
    });

    // Create gradients
    root.style.setProperty(
      '--gradient-primary', 
      `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`
    );
  }, [colors]);

  // Helper functions for common color operations
  const getColor = (colorName) => colors[colorName] || colorName;
  
  const getGradient = (type = 'primary') => {
    switch(type) {
      case 'primary':
        return `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`;
      case 'hero':
        return `linear-gradient(135deg, ${colors.primary} 0%, #162F94 100%)`;
      default:
        return `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`;
    }
  };

  const getButtonStyle = (variant = 'primary') => {
    const baseStyle = {
      padding: '12px 24px',
      borderRadius: '8px',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      border: 'none',
      cursor: 'pointer',
    };

    switch(variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: colors.primary,
          color: 'white',
          ':hover': {
            backgroundColor: colors.primaryDark,
            transform: 'translateY(-1px)',
          }
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          color: colors.primary,
          border: `2px solid ${colors.primary}`,
          ':hover': {
            backgroundColor: colors.primary,
            color: 'white',
          }
        };
      case 'accent':
        return {
          ...baseStyle,
          backgroundColor: colors.accent,
          color: 'white',
          ':hover': {
            backgroundColor: '#E65100',
          }
        };
      default:
        return baseStyle;
    }
  };

  const getCardStyle = () => ({
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease',
    border: `1px solid ${colors.gray100}`,
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    }
  });

  return {
    colors,
    setColors,
    getColor,
    getGradient,
    getButtonStyle,
    getCardStyle,
  };
};

export default useColors;