// ColorPalette.js - Modern Hyre Design System
import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';

// ===== MODERN HYRE DESIGN SYSTEM =====
const modernHyreTheme = {
  name: "Modern Hyre Design System",
  description: "Next-generation theme with animations, glassmorphism, and latest web features",
  
  // ===== COLORS (Your Hyre Brand + Enhanced) =====
  colors: {
    // Your existing Hyre brand colors (preserved exactly)
    primary: "#0283c6",
    secondary: "#101828", 
    accent: "#FF5722",
    background: "#FFFFFF",
    surface: "#F7F9FC",
    text: "#1A1D1F",
    success: "#10B981",
    warning: "#F59E0B",
    error: "#EF4444",
    
    // Enhanced Hyre color scales
    primary_scale: {
      50: "#E6F0FF", 100: "#CCE1FF", 200: "#99C4FF", 300: "#66A6FF", 400: "#3388FF",
      500: "#0283c6", 600: "#0269A3", 700: "#014F80", 800: "#01345C", 900: "#001A39"
    },
    
    secondary_scale: {
      50: "#F8F9FA", 100: "#E9ECEF", 200: "#DEE2E6", 300: "#CED4DA", 400: "#6C757D",
      500: "#101828", 600: "#0D1420", 700: "#0A1018", 800: "#070C10", 900: "#040608"
    },
    
    accent_scale: {
      50: "#FFF3E0", 100: "#FFE0B2", 200: "#FFCC80", 300: "#FFB74D", 400: "#FFA726",
      500: "#FF5722", 600: "#F4511E", 700: "#E64A19", 800: "#D84315", 900: "#BF360C"
    },
    
    // Enhanced gray scale
    gray: {
      0: "#FFFFFF", 50: "#FAFBFC", 100: "#F4F6F8", 200: "#E4E7EB", 300: "#D1D6DB", 
      400: "#9DA4AE", 500: "#6C727F", 600: "#4D5562", 700: "#384250", 
      800: "#1F2937", 900: "#111827", 1000: "#000000"
    },
    
    // Semantic colors with scales
    success_scale: {
      50: "#ECFDF5", 100: "#D1FAE5", 200: "#A7F3D0", 300: "#6EE7B7", 400: "#34D399",
      500: "#10B981", 600: "#059669", 700: "#047857", 800: "#065F46", 900: "#064E3B"
    },
    
    warning_scale: {
      50: "#FFFBEB", 100: "#FEF3C7", 200: "#FDE68A", 300: "#FCD34D", 400: "#FBBF24",
      500: "#F59E0B", 600: "#D97706", 700: "#B45309", 800: "#92400E", 900: "#78350F"
    },
    
    error_scale: {
      50: "#FEF2F2", 100: "#FEE2E2", 200: "#FECACA", 300: "#FCA5A5", 400: "#F87171",
      500: "#EF4444", 600: "#DC2626", 700: "#B91C1C", 800: "#991B1B", 900: "#7F1D1D"
    },
    
    // Glassmorphism colors
    glass: {
      white: "rgba(255, 255, 255, 0.25)",
      light: "rgba(255, 255, 255, 0.15)",
      medium: "rgba(255, 255, 255, 0.10)",
      dark: "rgba(0, 0, 0, 0.10)",
      primary: "rgba(2, 131, 198, 0.15)",
      accent: "rgba(255, 87, 34, 0.15)"
    },
    
    // Base colors (preserved for compatibility)
    white: "#FFFFFF", black: "#000000", transparent: "transparent",
    
    // Legacy support (for backward compatibility)
    primaryLight: "#E6F0FF", primaryDark: "#001A39",
    gray50: "#FAFBFC", gray100: "#F4F6F8", gray200: "#E4E7EB", gray300: "#D1D6DB",
    gray400: "#9DA4AE", gray500: "#6C727F", gray600: "#4D5562", gray700: "#384250",
    gray800: "#1F2937", gray900: "#111827"
  },

  // ===== SPACING SYSTEM =====
  spacing: {
    px: "1px", 0: "0", 0.5: "0.125rem", 1: "0.25rem", 1.5: "0.375rem", 2: "0.5rem",
    2.5: "0.625rem", 3: "0.75rem", 3.5: "0.875rem", 4: "1rem", 5: "1.25rem", 
    6: "1.5rem", 7: "1.75rem", 8: "2rem", 9: "2.25rem", 10: "2.5rem", 11: "2.75rem",
    12: "3rem", 14: "3.5rem", 16: "4rem", 20: "5rem", 24: "6rem", 28: "7rem",
    32: "8rem", 36: "9rem", 40: "10rem", 44: "11rem", 48: "12rem", 52: "13rem",
    56: "14rem", 60: "15rem", 64: "16rem", 72: "18rem", 80: "20rem", 96: "24rem",
    
    // Legacy support
    xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", xxl: "3rem"
  },

  // ===== TYPOGRAPHY =====
  typography: {
    fontFamily: {
      sans: ['Inter', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'SF Mono', 'Monaco', 'Inconsolata', 'monospace'],
      serif: ['Charter', 'Georgia', 'Times New Roman', 'serif'],
      display: ['Cal Sans', 'Inter', 'system-ui', 'sans-serif']
    },
    
    fontSize: {
      xs: "0.75rem", sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem",
      "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem", "5xl": "3rem",
      "6xl": "3.75rem", "7xl": "4.5rem", "8xl": "6rem", "9xl": "8rem"
    },
    
    fontWeight: {
      thin: "100", extralight: "200", light: "300", normal: "400", medium: "500",
      semibold: "600", bold: "700", extrabold: "800", black: "900"
    },
    
    lineHeight: {
      none: "1", tight: "1.25", snug: "1.375", normal: "1.5", relaxed: "1.625", loose: "2"
    },
    
    letterSpacing: {
      tighter: "-0.05em", tight: "-0.025em", normal: "0em", 
      wide: "0.025em", wider: "0.05em", widest: "0.1em"
    }
  },

  // ===== SHADOWS & EFFECTS =====
  shadows: {
    none: "none",
    xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    sm: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    base: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
    "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
    inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
    
    // Modern elevated shadows
    elevated: "0 32px 64px -12px rgb(0 0 0 / 0.25)",
    floating: "0 20px 40px -4px rgb(0 0 0 / 0.15)",
    
    // Branded shadows (using your colors)
    primarySm: "0 1px 2px 0 rgb(2 131 198 / 0.15)",
    primaryMd: "0 4px 6px -1px rgb(2 131 198 / 0.15), 0 2px 4px -2px rgb(2 131 198 / 0.15)",
    primaryLg: "0 10px 15px -3px rgb(2 131 198 / 0.2), 0 4px 6px -4px rgb(2 131 198 / 0.2)",
    primaryGlow: "0 0 24px rgb(2 131 198 / 0.3)",
    
    accentSm: "0 1px 2px 0 rgb(255 87 34 / 0.15)",
    accentMd: "0 4px 6px -1px rgb(255 87 34 / 0.15), 0 2px 4px -2px rgb(255 87 34 / 0.15)",
    accentGlow: "0 0 24px rgb(255 87 34 / 0.3)",
    
    // Glassmorphism shadows
    glassLight: "0 8px 32px 0 rgb(255 255 255 / 0.37)",
    glassDark: "0 8px 32px 0 rgb(0 0 0 / 0.37)"
  },

  // ===== BORDER RADIUS =====
  borderRadius: {
    none: "0", xs: "0.125rem", sm: "0.25rem", base: "0.375rem", md: "0.5rem",
    lg: "0.75rem", xl: "1rem", "2xl": "1.25rem", "3xl": "1.5rem", "4xl": "2rem",
    full: "9999px",
    
    // Modern organic shapes
    organic: "63% 37% 54% 46% / 55% 48% 52% 45%",
    blob: "30% 70% 70% 30% / 30% 30% 70% 70%",
    wave: "50% 50% 50% 50% / 60% 40% 60% 40%"
  },

  // ===== ANIMATION SYSTEM =====
  animations: {
    duration: {
      instant: "0ms", "50": "50ms", "75": "75ms", "100": "100ms", "150": "150ms",
      "200": "200ms", "300": "300ms", "500": "500ms", "700": "700ms", 
      "1000": "1000ms", "1500": "1500ms", "2000": "2000ms"
    },
    
    easing: {
      linear: "linear", ease: "ease", easeIn: "cubic-bezier(0.4, 0, 1, 1)",
      easeOut: "cubic-bezier(0, 0, 0.2, 1)", easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
      smooth: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", snappy: "cubic-bezier(0.4, 0, 0.6, 1)",
      bouncy: "cubic-bezier(0.68, -0.55, 0.265, 1.55)", elastic: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      iosEase: "cubic-bezier(0.25, 0.1, 0.25, 1)", materialEase: "cubic-bezier(0.4, 0, 0.2, 1)",
      spring: "cubic-bezier(0.175, 0.885, 0.32, 1.275)", bounce: "cubic-bezier(0.68, -0.55, 0.265, 1.55)"
    },
    
    transition: {
      all: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
      colors: "color 150ms cubic-bezier(0.4, 0, 0.2, 1), background-color 150ms cubic-bezier(0.4, 0, 0.2, 1), border-color 150ms cubic-bezier(0.4, 0, 0.2, 1)",
      opacity: "opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)",
      shadow: "box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1)",
      transform: "transform 150ms cubic-bezier(0.4, 0, 0.2, 1)",
      micro: "all 100ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      smooth: "all 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      bouncy: "all 400ms cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      elastic: "all 600ms cubic-bezier(0.175, 0.885, 0.32, 1.275)"
    }
  },

  // ===== GLASSMORPHISM SYSTEM =====
  glassmorphism: {
    light: {
      background: "rgba(255, 255, 255, 0.25)",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255, 255, 255, 0.18)",
      boxShadow: "0 8px 32px 0 rgba(255, 255, 255, 0.37)"
    },
    medium: {
      background: "rgba(255, 255, 255, 0.15)",
      backdropFilter: "blur(15px)",
      border: "1px solid rgba(255, 255, 255, 0.12)",
      boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.1)"
    },
    strong: {
      background: "rgba(255, 255, 255, 0.1)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.2)"
    },
    dark: {
      background: "rgba(0, 0, 0, 0.25)",
      backdropFilter: "blur(15px)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.4)"
    },
    primary: {
      background: "rgba(2, 131, 198, 0.15)",
      backdropFilter: "blur(15px)",
      border: "1px solid rgba(2, 131, 198, 0.2)",
      boxShadow: "0 8px 32px 0 rgba(2, 131, 198, 0.2)"
    },
    accent: {
      background: "rgba(255, 87, 34, 0.15)",
      backdropFilter: "blur(15px)",
      border: "1px solid rgba(255, 87, 34, 0.2)",
      boxShadow: "0 8px 32px 0 rgba(255, 87, 34, 0.2)"
    }
  },

  // ===== MODERN GRADIENTS =====
  gradients: {
    // Your brand gradients
    primary: `linear-gradient(135deg, #0283c6 0%, #014F80 100%)`,
    primarySoft: `linear-gradient(135deg, #E6F0FF 0%, #CCE1FF 100%)`,
    accent: `linear-gradient(135deg, #FF5722 0%, #E64A19 100%)`,
    accentSoft: `linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)`,
    
    // Modern gradient styles
    modernBlue: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
    modernPurple: `linear-gradient(135deg, #f093fb 0%, #f5576c 100%)`,
    modernOrange: `linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)`,
    
    // Mesh gradients (trendy 2024 style)
    mesh1: `radial-gradient(circle at 20% 50%, rgba(2, 131, 198, 0.3) 0%, transparent 50%), 
            radial-gradient(circle at 80% 20%, rgba(255, 87, 34, 0.3) 0%, transparent 50%), 
            radial-gradient(circle at 40% 80%, rgba(16, 185, 129, 0.2) 0%, transparent 50%)`,
    mesh2: `conic-gradient(from 90deg at 50% 50%, #0283c6, #FF5722, #10B981, #0283c6)`,
    
    // Glass gradients
    glass: `linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)`,
    glassInverse: `linear-gradient(135deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.05) 100%)`
  },

  // ===== BREAKPOINTS =====
  breakpoints: {
    xs: "475px", sm: "640px", md: "768px", lg: "1024px", 
    xl: "1280px", "2xl": "1536px", "3xl": "1920px"
  },

  // ===== Z-INDEX =====
  zIndex: {
    0: "0", 10: "10", 20: "20", 30: "30", 40: "40", 50: "50", auto: "auto",
    dropdown: "1000", sticky: "1020", fixed: "1030", modal: "1040",
    popover: "1050", tooltip: "1060", toast: "1070"
  }
};

// ===== FRAMER MOTION PRESETS =====
export const motionPresets = {
  // Page transitions
  pageTransition: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: "easeInOut" }
  },
  
  // Stagger children
  staggerContainer: {
    animate: { transition: { staggerChildren: 0.1 } }
  },
  
  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 }
  },
  
  // Hover animations
  hoverScale: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring", stiffness: 300, damping: 30 }
  },
  
  hoverLift: {
    whileHover: { y: -2, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" },
    transition: { duration: 0.2 }
  },
  
  // Button animations
  button: {
    whileHover: { scale: 1.02, y: -1 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring", stiffness: 400, damping: 25 }
  },
  
  // Card animations
  card: {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0 },
    whileHover: { y: -5, transition: { duration: 0.2 } },
    transition: { duration: 0.4, ease: "easeOut" }
  },
  
  // Modal animations
  modal: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
    transition: { duration: 0.3, ease: "easeInOut" }
  },
  
  modalOverlay: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 }
  },
  
  // Slide animations
  slideInLeft: {
    initial: { x: -100, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { duration: 0.3, ease: "easeOut" }
  },
  
  slideInRight: {
    initial: { x: 100, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { duration: 0.3, ease: "easeOut" }
  },
  
  // Loading animations
  loading: {
    animate: { rotate: 360 },
    transition: { duration: 1, repeat: Infinity, ease: "linear" }
  },
  
  pulse: {
    animate: { scale: [1, 1.05, 1] },
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
  }
};

// ===== THEME CONTEXT =====
const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// ===== UTILITY HOOKS =====

// Get theme values by path
export const useThemeValue = (path, defaultValue = null) => {
  const { theme } = useTheme();
  return path.split('.').reduce((obj, key) => obj?.[key], theme) || defaultValue;
};

// Create consistent styles
export const useStyles = (stylesFn) => {
  const { theme } = useTheme();
  return useMemo(() => stylesFn(theme), [theme, stylesFn]);
};

// Modern color utilities
export const useColors = () => {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    get: (path) => path.split('.').reduce((obj, key) => obj?.[key], theme.colors),
    
    rgba: (colorPath, alpha) => {
      const color = colorPath.split('.').reduce((obj, key) => obj?.[key], theme.colors);
      if (!color?.startsWith?.('#')) return color;
      
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    },
    
    primary: theme.colors.primary_scale,
    secondary: theme.colors.secondary_scale,
    accent: theme.colors.accent_scale,
    success: theme.colors.success_scale,
    warning: theme.colors.warning_scale,
    error: theme.colors.error_scale,
    gray: theme.colors.gray,
    glass: theme.colors.glass
  }), [theme]);
};

// Glassmorphism utility hook
export const useGlass = () => {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    ...theme.glassmorphism,
    
    custom: (background, blur = 15, borderOpacity = 0.1) => ({
      background,
      backdropFilter: `blur(${blur}px)`,
      border: `1px solid rgba(255, 255, 255, ${borderOpacity})`,
      boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.1)"
    })
  }), [theme]);
};

// Modern animation utilities
export const useAnimations = () => {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    duration: theme.animations.duration,
    easing: theme.animations.easing,
    transition: theme.animations.transition,
    
    fadeIn: {
      opacity: 0,
      animation: `fadeIn ${theme.animations.duration[300]} ${theme.animations.easing.smooth} forwards`
    },
    
    slideUp: {
      transform: 'translateY(20px)',
      opacity: 0,
      animation: `slideUp ${theme.animations.duration[400]} ${theme.animations.easing.smooth} forwards`
    },
    
    scaleIn: {
      transform: 'scale(0.95)',
      opacity: 0,
      animation: `scaleIn ${theme.animations.duration[300]} ${theme.animations.easing.smooth} forwards`
    },
    
    hover: {
      lift: {
        transition: theme.animations.transition.transform,
        ':hover': { transform: 'translateY(-2px)' }
      },
      
      scale: {
        transition: theme.animations.transition.transform,
        ':hover': { transform: 'scale(1.02)' }
      },
      
      glow: {
        transition: theme.animations.transition.shadow,
        ':hover': { boxShadow: theme.shadows.primaryGlow }
      },
      
      glass: {
        transition: theme.animations.transition.all,
        ':hover': {
          background: "rgba(255, 255, 255, 0.35)",
          transform: 'translateY(-1px)'
        }
      }
    }
  }), [theme]);
};

// Responsive utilities
export const useResponsive = () => {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    above: (breakpoint) => `@media (min-width: ${theme.breakpoints[breakpoint]})`,
    below: (breakpoint) => `@media (max-width: ${parseInt(theme.breakpoints[breakpoint]) - 1}px)`,
    between: (min, max) => `@media (min-width: ${theme.breakpoints[min]}) and (max-width: ${parseInt(theme.breakpoints[max]) - 1}px)`,
    
    xs: `@media (min-width: ${theme.breakpoints.xs})`,
    sm: `@media (min-width: ${theme.breakpoints.sm})`,
    md: `@media (min-width: ${theme.breakpoints.md})`,
    lg: `@media (min-width: ${theme.breakpoints.lg})`,
    xl: `@media (min-width: ${theme.breakpoints.xl})`,
    "2xl": `@media (min-width: ${theme.breakpoints["2xl"]})`
  }), [theme]);
};

// ===== COMPONENT STYLE BUILDERS =====

// Enhanced button styles
export const useButtonStyles = () => {
  const { theme } = useTheme();
  const glass = useGlass();
  
  return useMemo(() => ({
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      borderRadius: theme.borderRadius.lg,
      fontWeight: theme.typography.fontWeight.medium,
      fontFamily: theme.typography.fontFamily.sans.join(', '),
      border: 'none',
      cursor: 'pointer',
      transition: theme.animations.transition.all,
      outline: 'none',
      textDecoration: 'none',
      userSelect: 'none'
    },
    
    sizes: {
      xs: { padding: `${theme.spacing[1.5]} ${theme.spacing[2.5]}`, fontSize: theme.typography.fontSize.xs },
      sm: { padding: `${theme.spacing[2]} ${theme.spacing[3]}`, fontSize: theme.typography.fontSize.sm },
      md: { padding: `${theme.spacing[3]} ${theme.spacing[4]}`, fontSize: theme.typography.fontSize.base },
      lg: { padding: `${theme.spacing[4]} ${theme.spacing[6]}`, fontSize: theme.typography.fontSize.lg },
      xl: { padding: `${theme.spacing[5]} ${theme.spacing[8]}`, fontSize: theme.typography.fontSize.xl }
    },
    
    variants: {
      primary: {
        background: theme.gradients.primary,
        color: theme.colors.white,
        boxShadow: theme.shadows.primaryMd,
        ':hover': {
          transform: 'translateY(-1px)',
          boxShadow: theme.shadows.primaryLg,
          filter: 'brightness(1.05)'
        },
        ':focus': { boxShadow: `0 0 0 3px ${theme.colors.primary_scale[500]}40` },
        ':active': { transform: 'translateY(0)' }
      },
      
      primaryGlass: {
        ...glass.primary,
        color: theme.colors.primary,
        ':hover': {
          ...glass.primary,
          background: "rgba(2, 131, 198, 0.25)",
          transform: 'translateY(-1px)'
        }
      },
      
      accent: {
        background: theme.gradients.accent,
        color: theme.colors.white,
        boxShadow: theme.shadows.accentMd,
        ':hover': {
          transform: 'translateY(-1px)',
          boxShadow: theme.shadows.accentGlow,
          filter: 'brightness(1.05)'
        }
      },
      
      glass: {
        ...glass.light,
        color: theme.colors.gray[800],
        ':hover': {
          ...glass.medium,
          transform: 'translateY(-1px)'
        }
      },
      
      outline: {
        background: 'transparent',
        color: theme.colors.primary,
        border: `2px solid ${theme.colors.primary}`,
        ':hover': {
          background: theme.colors.primary,
          color: theme.colors.white,
          transform: 'translateY(-1px)'
        }
      },
      
      secondary: {
        backgroundColor: theme.colors.gray[100],
        color: theme.colors.gray[900],
        ':hover': {
          backgroundColor: theme.colors.gray[200],
          transform: 'translateY(-1px)',
          boxShadow: theme.shadows.md
        }
      },
      
      success: {
        backgroundColor: theme.colors.success,
        color: theme.colors.white,
        ':hover': {
          backgroundColor: theme.colors.success_scale[600],
          transform: 'translateY(-1px)',
          boxShadow: theme.shadows.md
        }
      },
      
      danger: {
        backgroundColor: theme.colors.error,
        color: theme.colors.white,
        ':hover': {
          backgroundColor: theme.colors.error_scale[600],
          transform: 'translateY(-1px)',
          boxShadow: theme.shadows.md
        }
      }
    }
  }), [theme, glass]);
};

// Enhanced input styles
export const useInputStyles = () => {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    base: {
      width: '100%',
      padding: theme.spacing[3],
      border: `2px solid ${theme.colors.gray[200]}`,
      borderRadius: theme.borderRadius.lg,
      fontSize: theme.typography.fontSize.base,
      fontFamily: theme.typography.fontFamily.sans.join(', '),
      backgroundColor: theme.colors.white,
      color: theme.colors.text,
      transition: theme.animations.transition.all,
      outline: 'none',
      
      ':focus': {
        borderColor: theme.colors.primary,
        boxShadow: `0 0 0 3px ${theme.colors.primary_scale[500]}20`,
        transform: 'translateY(-1px)'
      },
      
      ':disabled': {
        backgroundColor: theme.colors.gray[50],
        color: theme.colors.gray[500],
        cursor: 'not-allowed'
      }
    },
    
    states: {
      error: {
        borderColor: theme.colors.error,
        ':focus': {
          borderColor: theme.colors.error,
          boxShadow: `0 0 0 3px ${theme.colors.error_scale[500]}20`
        }
      },
      
      success: {
        borderColor: theme.colors.success,
        ':focus': {
          borderColor: theme.colors.success,
          boxShadow: `0 0 0 3px ${theme.colors.success_scale[500]}20`
        }
      }
    },
    
    variants: {
      glass: {
        background: theme.colors.glass.light,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${theme.colors.glass.light}`,
        ':focus': {
          background: theme.colors.glass.medium,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 0 3px ${theme.colors.primary_scale[500]}20`
        }
      }
    }
  }), [theme]);
};

// Enhanced card styles
export const useCardStyles = () => {
  const { theme } = useTheme();
  const glass = useGlass();
  
  return useMemo(() => ({
    base: {
      backgroundColor: theme.colors.white,
      borderRadius: theme.borderRadius.xl,
      padding: theme.spacing[6],
      transition: theme.animations.transition.all
    },
    
    variants: {
      default: {
        border: `1px solid ${theme.colors.gray[200]}`,
        boxShadow: theme.shadows.sm
      },
      
      elevated: {
        boxShadow: theme.shadows.lg,
        ':hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows.xl
        }
      },
      
      interactive: {
        cursor: 'pointer',
        border: `1px solid ${theme.colors.gray[200]}`,
        ':hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows.lg,
          borderColor: theme.colors.primary_scale[300]
        }
      },
      
      glass: {
        ...glass.light,
        border: `1px solid ${theme.colors.glass.light}`,
        ':hover': {
          ...glass.medium,
          transform: 'translateY(-1px)'
        }
      },
      
      gradient: {
        background: theme.gradients.mesh1,
        border: 'none',
        color: theme.colors.white,
        ':hover': { transform: 'translateY(-2px) scale(1.02)' }
      },
      
      neon: {
        background: theme.colors.gray[900],
        border: `2px solid ${theme.colors.primary}`,
        boxShadow: `0 0 20px ${theme.colors.primary}40, inset 0 0 20px ${theme.colors.primary}10`,
        color: theme.colors.white,
        ':hover': {
          boxShadow: `0 0 30px ${theme.colors.primary}60, inset 0 0 30px ${theme.colors.primary}15`,
          transform: 'translateY(-2px)'
        }
      }
    }
  }), [theme, glass]);
};

// ===== PROVIDER COMPONENT =====
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(modernHyreTheme);

  useEffect(() => {
    applyThemeToDOM(theme);
    injectModernKeyframes();
  }, [theme]);

  const applyThemeToDOM = (themeData) => {
    const root = document.documentElement;
    
    // Apply color variables
    Object.entries(themeData.colors).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([shade, hex]) => {
          root.style.setProperty(`--color-${key}-${shade}`, hex);
        });
      } else {
        root.style.setProperty(`--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, value);
      }
    });
    
    // Apply spacing variables
    Object.entries(themeData.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });
    
    // Apply typography variables
    Object.entries(themeData.typography.fontSize).forEach(([key, value]) => {
      root.style.setProperty(`--font-size-${key}`, value);
    });
    
    // Apply gradients
    Object.entries(themeData.gradients).forEach(([key, value]) => {
      root.style.setProperty(`--gradient-${key}`, value);
    });
  };

  const injectModernKeyframes = () => {
    if (typeof document === 'undefined') return;
    
    const keyframes = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      @keyframes slideDown {
        from { opacity: 0; transform: translateY(-20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      @keyframes slideLeft {
        from { opacity: 0; transform: translateX(-20px); }
        to { opacity: 1; transform: translateX(0); }
      }
      
      @keyframes slideRight {
        from { opacity: 0; transform: translateX(20px); }
        to { opacity: 1; transform: translateX(0); }
      }
      
      @keyframes scaleIn {
        from { opacity: 0; transform: scale(0.95); }
        to { opacity: 1; transform: scale(1); }
      }
      
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      
      @keyframes bounce {
        0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); }
        40%, 43% { transform: translate3d(0, -30px, 0); }
        70% { transform: translate3d(0, -15px, 0); }
        90% { transform: translate3d(0, -4px, 0); }
      }
      
      @keyframes shimmer {
        0% { background-position: -200px 0; }
        100% { background-position: calc(200px + 100%) 0; }
      }
      
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }
      
      @keyframes glow {
        0%, 100% { box-shadow: 0 0 5px currentColor; }
        50% { box-shadow: 0 0 20px currentColor, 0 0 30px currentColor; }
      }
    `;
    
    if (!document.querySelector('#modern-theme-keyframes')) {
      const style = document.createElement('style');
      style.id = 'modern-theme-keyframes';
      style.textContent = keyframes;
      document.head.appendChild(style);
    }
  };

  const contextValue = useMemo(() => ({
    theme,
    setTheme,
    colors: theme.colors,
    spacing: theme.spacing,
    typography: theme.typography,
    shadows: theme.shadows,
    borderRadius: theme.borderRadius,
    animations: theme.animations,
    glassmorphism: theme.glassmorphism,
    gradients: theme.gradients,
    breakpoints: theme.breakpoints,
    zIndex: theme.zIndex,
    motionPresets
  }), [theme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

// ===== BACKWARD COMPATIBILITY =====
export const useCompatTheme = () => {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    colors: {
      // Legacy support - your existing code still works!
      primary: theme.colors.primary,
      primaryHover: theme.colors.primary_scale[600],
      primaryLight: theme.colors.primary_scale[100],
      secondary: theme.colors.secondary,
      accent: theme.colors.accent,
      background: theme.colors.background,
      surface: theme.colors.surface,
      text: theme.colors.text,
      success: theme.colors.success,
      warning: theme.colors.warning,
      error: theme.colors.error,
      white: theme.colors.white,
      black: theme.colors.black,
      
      // Legacy gray names
      gray50: theme.colors.gray[50],
      gray100: theme.colors.gray[100],
      gray200: theme.colors.gray[200],
      gray300: theme.colors.gray[300],
      gray400: theme.colors.gray[400],
      gray500: theme.colors.gray[500],
      gray600: theme.colors.gray[600],
      gray700: theme.colors.gray[700],
      gray800: theme.colors.gray[800],
      gray900: theme.colors.gray[900],
      
      // Enhanced access
      primaryScale: theme.colors.primary_scale,
      secondaryScale: theme.colors.secondary_scale,
      accentScale: theme.colors.accent_scale
    },
    
    spacing: theme.spacing,
    typography: theme.typography,
    shadows: theme.shadows,
    borderRadius: theme.borderRadius,
    animations: theme.animations,
    glassmorphism: theme.glassmorphism,
    gradients: theme.gradients,
    breakpoints: theme.breakpoints,
    zIndex: theme.zIndex
  }), [theme]);
};

// Debug component
export const ColorPalette = () => {
  const { theme } = useTheme();
  const glass = useGlass();

  return (
    <div className="fixed right-0 top-0 h-screen bg-white shadow-lg p-4 overflow-y-auto w-96 z-50">
      <div style={{...glass.light, padding: '1rem', borderRadius: '1rem', marginBottom: '1rem'}}>
        <h2 className="text-xl font-bold mb-2">🚀 Modern Hyre Theme</h2>
        <p className="text-sm text-gray-600 mb-2">{theme.description}</p>
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center">
            <div style={{backgroundColor: theme.colors.primary, width: '2rem', height: '2rem', borderRadius: '50%', margin: '0 auto'}}></div>
            <span className="text-xs">Primary</span>
          </div>
          <div className="text-center">
            <div style={{backgroundColor: theme.colors.secondary, width: '2rem', height: '2rem', borderRadius: '50%', margin: '0 auto'}}></div>
            <span className="text-xs">Secondary</span>
          </div>
          <div className="text-center">
            <div style={{backgroundColor: theme.colors.accent, width: '2rem', height: '2rem', borderRadius: '50%', margin: '0 auto'}}></div>
            <span className="text-xs">Accent</span>
          </div>
        </div>
        
        <div className="text-xs space-y-1">
          <div>✨ Glassmorphism effects</div>
          <div>🎨 Modern gradients & mesh</div>
          <div>🔄 Framer Motion presets</div>
          <div>📱 Advanced responsive system</div>
          <div>🎭 Component style builders</div>
          <div>⚡ Latest web design features</div>
        </div>
      </div>
      
      {/* Live preview */}
      <div style={{...glass.medium, borderRadius: '1rem', padding: '1rem'}}>
        <h3 className="font-bold mb-2" style={{color: theme.colors.primary}}>Live Preview</h3>
        <div style={{
          background: theme.gradients.mesh1,
          padding: '1rem',
          borderRadius: '0.5rem',
          marginBottom: '0.5rem',
          color: 'white'
        }}>
          <div className="font-bold">Job Portal Dashboard</div>
          <div className="text-sm opacity-90">Latest modern design</div>
        </div>
        
        <button style={{
          background: theme.gradients.primary,
          color: 'white',
          padding: '0.5rem 1rem',
          borderRadius: '0.5rem',
          border: 'none',
          width: '100%',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          marginBottom: '0.5rem'
        }}>
          Modern Button
        </button>
        
        <div style={{
          ...glass.light,
          padding: '0.75rem',
          borderRadius: '0.5rem',
          border: `1px solid ${theme.colors.primary_scale[200]}`
        }}>
          <div className="text-sm font-medium">Glass Card</div>
          <div className="text-xs opacity-75">With glassmorphism effect</div>
        </div>
      </div>
    </div>
  );
};

export default ThemeProvider;