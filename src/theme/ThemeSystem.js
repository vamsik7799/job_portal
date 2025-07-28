// ThemeSystem.js - Centralized theme with animations and motions
const ThemeSystem = {
  // ===== COLORS =====
  colors: {
    // Primary palette
    primary: {
      50: '#EFF6FF',
      100: '#DBEAFE',
      200: '#BFDBFE',
      300: '#93C5FD',
      400: '#60A5FA',
      500: '#3B82F6', // Main primary
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A'
    },
    
    // Secondary palette
    secondary: {
      50: '#F5F3FF',
      100: '#EDE9FE',
      200: '#DDD6FE',
      300: '#C4B5FD',
      400: '#A78BFA',
      500: '#8B5CF6', // Main secondary
      600: '#7C3AED',
      700: '#6D28D9',
      800: '#5B21B6',
      900: '#4C1D95'
    },
    
    // Semantic colors
    success: {
      50: '#ECFDF5',
      100: '#D1FAE5',
      200: '#A7F3D0',
      300: '#6EE7B7',
      400: '#34D399',
      500: '#10B981', // Main success
      600: '#059669',
      700: '#047857',
      800: '#065F46',
      900: '#064E3B'
    },
    
    warning: {
      50: '#FFFBEB',
      100: '#FEF3C7',
      200: '#FDE68A',
      300: '#FCD34D',
      400: '#FBBF24',
      500: '#F59E0B', // Main warning
      600: '#D97706',
      700: '#B45309',
      800: '#92400E',
      900: '#78350F'
    },
    
    error: {
      50: '#FEF2F2',
      100: '#FEE2E2',
      200: '#FECACA',
      300: '#FCA5A5',
      400: '#F87171',
      500: '#EF4444', // Main error
      600: '#DC2626',
      700: '#B91C1C',
      800: '#991B1B',
      900: '#7F1D1D'
    },
    
    // Neutral grays
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827'
    },
    
    // Base colors
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
    
    // Quick access (for backward compatibility)
    primaryMain: '#3B82F6',
    primaryHover: '#2563EB',
    primaryLight: '#EFF6FF',
    secondaryMain: '#8B5CF6',
    secondaryHover: '#7C3AED',
    successMain: '#10B981',
    warningMain: '#F59E0B',
    errorMain: '#EF4444'
  },

  // ===== TYPOGRAPHY =====
  typography: {
    fontFamily: {
      sans: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      mono: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace',
      serif: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif'
    },
    
    fontSize: {
      xs: '0.75rem',     // 12px
      sm: '0.875rem',    // 14px
      base: '1rem',      // 16px
      lg: '1.125rem',    // 18px
      xl: '1.25rem',     // 20px
      '2xl': '1.5rem',   // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
      '5xl': '3rem',     // 48px
      '6xl': '3.75rem',  // 60px
      '7xl': '4.5rem',   // 72px
      '8xl': '6rem',     // 96px
      '9xl': '8rem'      // 128px
    },
    
    fontWeight: {
      thin: '100',
      extralight: '200',
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
      black: '900'
    },
    
    lineHeight: {
      none: '1',
      tight: '1.25',
      snug: '1.375',
      normal: '1.5',
      relaxed: '1.625',
      loose: '2'
    },
    
    letterSpacing: {
      tighter: '-0.05em',
      tight: '-0.025em',
      normal: '0em',
      wide: '0.025em',
      wider: '0.05em',
      widest: '0.1em'
    }
  },

  // ===== SPACING =====
  spacing: {
    px: '1px',
    0: '0',
    0.5: '0.125rem',   // 2px
    1: '0.25rem',      // 4px
    1.5: '0.375rem',   // 6px
    2: '0.5rem',       // 8px
    2.5: '0.625rem',   // 10px
    3: '0.75rem',      // 12px
    3.5: '0.875rem',   // 14px
    4: '1rem',         // 16px
    5: '1.25rem',      // 20px
    6: '1.5rem',       // 24px
    7: '1.75rem',      // 28px
    8: '2rem',         // 32px
    9: '2.25rem',      // 36px
    10: '2.5rem',      // 40px
    11: '2.75rem',     // 44px
    12: '3rem',        // 48px
    14: '3.5rem',      // 56px
    16: '4rem',        // 64px
    20: '5rem',        // 80px
    24: '6rem',        // 96px
    28: '7rem',        // 112px
    32: '8rem',        // 128px
    36: '9rem',        // 144px
    40: '10rem',       // 160px
    44: '11rem',       // 176px
    48: '12rem',       // 192px
    52: '13rem',       // 208px
    56: '14rem',       // 224px
    60: '15rem',       // 240px
    64: '16rem',       // 256px
    72: '18rem',       // 288px
    80: '20rem',       // 320px
    96: '24rem',       // 384px
    
    // Semantic spacing (for backward compatibility)
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem'
  },

  // ===== SHADOWS =====
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    
    // Colored shadows
    primarySm: '0 1px 2px 0 rgb(59 130 246 / 0.15)',
    primaryMd: '0 4px 6px -1px rgb(59 130 246 / 0.15), 0 2px 4px -2px rgb(59 130 246 / 0.15)',
    primaryLg: '0 10px 15px -3px rgb(59 130 246 / 0.2), 0 4px 6px -4px rgb(59 130 246 / 0.2)',
    
    successSm: '0 1px 2px 0 rgb(16 185 129 / 0.15)',
    successMd: '0 4px 6px -1px rgb(16 185 129 / 0.15), 0 2px 4px -2px rgb(16 185 129 / 0.15)',
    
    errorSm: '0 1px 2px 0 rgb(239 68 68 / 0.15)',
    errorMd: '0 4px 6px -1px rgb(239 68 68 / 0.15), 0 2px 4px -2px rgb(239 68 68 / 0.15)'
  },

  // ===== BORDER RADIUS =====
  borderRadius: {
    none: '0',
    sm: '0.125rem',    // 2px
    base: '0.25rem',   // 4px
    md: '0.375rem',    // 6px
    lg: '0.5rem',      // 8px
    xl: '0.75rem',     // 12px
    '2xl': '1rem',     // 16px
    '3xl': '1.5rem',   // 24px
    full: '9999px'
  },

  // ===== ANIMATIONS =====
  animations: {
    // Duration presets
    duration: {
      instant: '0ms',
      fastest: '100ms',
      faster: '150ms',
      fast: '200ms',
      normal: '300ms',
      slow: '500ms',
      slower: '700ms',
      slowest: '1000ms'
    },
    
    // Easing functions
    easing: {
      linear: 'linear',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      
      // Custom easings for different effects
      bounceIn: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      bounceOut: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      
      // Smooth and professional
      smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      snappy: 'cubic-bezier(0.4, 0, 0.6, 1)',
      gentle: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    },
    
    // Common keyframes (as CSS strings)
    keyframes: {
      fadeIn: `
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `,
      
      fadeInUp: `
        @keyframes fadeInUp {
          from { 
            opacity: 0; 
            transform: translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
      `,
      
      fadeInDown: `
        @keyframes fadeInDown {
          from { 
            opacity: 0; 
            transform: translateY(-20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
      `,
      
      slideInLeft: `
        @keyframes slideInLeft {
          from { 
            opacity: 0; 
            transform: translateX(-100%); 
          }
          to { 
            opacity: 1; 
            transform: translateX(0); 
          }
        }
      `,
      
      slideInRight: `
        @keyframes slideInRight {
          from { 
            opacity: 0; 
            transform: translateX(100%); 
          }
          to { 
            opacity: 1; 
            transform: translateX(0); 
          }
        }
      `,
      
      scaleIn: `
        @keyframes scaleIn {
          from { 
            opacity: 0; 
            transform: scale(0.9); 
          }
          to { 
            opacity: 1; 
            transform: scale(1); 
          }
        }
      `,
      
      spin: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `,
      
      pulse: `
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `,
      
      bounce: `
        @keyframes bounce {
          0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); }
          40%, 43% { transform: translate3d(0, -30px, 0); }
          70% { transform: translate3d(0, -15px, 0); }
          90% { transform: translate3d(0, -4px, 0); }
        }
      `,
      
      shake: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
      `,
      
      heartbeat: `
        @keyframes heartbeat {
          0% { transform: scale(1); }
          14% { transform: scale(1.3); }
          28% { transform: scale(1); }
          42% { transform: scale(1.3); }
          70% { transform: scale(1); }
        }
      `
    }
  },

  // ===== MOTION PRESETS =====
  motions: {
    // Entrance animations
    entrance: {
      fadeIn: {
        opacity: '0',
        animation: 'fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      slideUp: {
        opacity: '0',
        transform: 'translateY(20px)',
        animation: 'fadeInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      slideDown: {
        opacity: '0',
        transform: 'translateY(-20px)',
        animation: 'fadeInDown 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      slideLeft: {
        opacity: '0',
        transform: 'translateX(-20px)',
        animation: 'slideInLeft 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      slideRight: {
        opacity: '0',
        transform: 'translateX(20px)',
        animation: 'slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      scale: {
        opacity: '0',
        transform: 'scale(0.95)',
        animation: 'scaleIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      bounce: {
        opacity: '0',
        transform: 'scale(0.3)',
        animation: 'scaleIn 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards'
      }
    },
    
    // Hover effects
    hover: {
      lift: {
        transform: 'translateY(-2px)',
        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      liftMore: {
        transform: 'translateY(-4px)',
        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      scale: {
        transform: 'scale(1.02)',
        transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      scaleDown: {
        transform: 'scale(0.98)',
        transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      glow: {
        boxShadow: '0 0 20px rgb(59 130 246 / 0.3)',
        transition: 'box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      shimmer: {
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 2s infinite linear'
      }
    },
    
    // Focus states
    focus: {
      ring: {
        outline: 'none',
        boxShadow: '0 0 0 3px rgb(59 130 246 / 0.2)',
        borderColor: '#3B82F6',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      ringError: {
        outline: 'none',
        boxShadow: '0 0 0 3px rgb(239 68 68 / 0.2)',
        borderColor: '#EF4444',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      ringSuccess: {
        outline: 'none',
        boxShadow: '0 0 0 3px rgb(16 185 129 / 0.2)',
        borderColor: '#10B981',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      }
    },
    
    // Loading states
    loading: {
      spin: {
        animation: 'spin 1s linear infinite'
      },
      
      pulse: {
        animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      },
      
      bounce: {
        animation: 'bounce 1s infinite'
      },
      
      heartbeat: {
        animation: 'heartbeat 1.5s ease-in-out infinite'
      }
    },
    
    // Press/active states
    press: {
      scale: {
        transform: 'scale(0.95)',
        transition: 'transform 0.1s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      sink: {
        transform: 'translateY(1px)',
        transition: 'transform 0.1s cubic-bezier(0.4, 0, 0.2, 1)'
      }
    }
  },

  // ===== COMPONENT PRESETS =====
  components: {
    // Button styles
    button: {
      base: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '0.5rem',
        fontSize: '0.875rem',
        fontWeight: '500',
        padding: '0.5rem 1rem',
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        outline: 'none',
        textDecoration: 'none',
        userSelect: 'none'
      },
      
      variants: {
        primary: {
          backgroundColor: '#3B82F6',
          color: '#FFFFFF',
          ':hover': {
            backgroundColor: '#2563EB',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
          },
          ':focus': {
            boxShadow: '0 0 0 3px rgb(59 130 246 / 0.2)'
          },
          ':active': {
            transform: 'translateY(0)'
          }
        },
        
        secondary: {
          backgroundColor: '#F3F4F6',
          color: '#374151',
          ':hover': {
            backgroundColor: '#E5E7EB',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
          },
          ':focus': {
            boxShadow: '0 0 0 3px rgb(156 163 175 / 0.2)'
          }
        },
        
        success: {
          backgroundColor: '#10B981',
          color: '#FFFFFF',
          ':hover': {
            backgroundColor: '#059669',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
          }
        },
        
        danger: {
          backgroundColor: '#EF4444',
          color: '#FFFFFF',
          ':hover': {
            backgroundColor: '#DC2626',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
          }
        },
        
        ghost: {
          backgroundColor: 'transparent',
          color: '#374151',
          ':hover': {
            backgroundColor: '#F3F4F6'
          }
        },
        
        outline: {
          backgroundColor: 'transparent',
          color: '#3B82F6',
          border: '1px solid #3B82F6',
          ':hover': {
            backgroundColor: '#3B82F6',
            color: '#FFFFFF',
            transform: 'translateY(-1px)'
          }
        }
      },
      
      sizes: {
        sm: {
          padding: '0.375rem 0.75rem',
          fontSize: '0.75rem'
        },
        md: {
          padding: '0.5rem 1rem',
          fontSize: '0.875rem'
        },
        lg: {
          padding: '0.75rem 1.5rem',
          fontSize: '1rem'
        },
        xl: {
          padding: '1rem 2rem',
          fontSize: '1.125rem'
        }
      }
    },
    
    // Input styles
    input: {
      base: {
        width: '100%',
        padding: '0.75rem',
        border: '2px solid #E5E7EB',
        borderRadius: '0.5rem',
        fontSize: '1rem',
        backgroundColor: '#FFFFFF',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        outline: 'none',
        ':focus': {
          borderColor: '#3B82F6',
          boxShadow: '0 0 0 3px rgb(59 130 246 / 0.1)'
        },
        ':disabled': {
          backgroundColor: '#F9FAFB',
          color: '#6B7280',
          cursor: 'not-allowed'
        }
      },
      
      variants: {
        error: {
          borderColor: '#EF4444',
          ':focus': {
            borderColor: '#EF4444',
            boxShadow: '0 0 0 3px rgb(239 68 68 / 0.1)'
          }
        },
        
        success: {
          borderColor: '#10B981',
          ':focus': {
            borderColor: '#10B981',
            boxShadow: '0 0 0 3px rgb(16 185 129 / 0.1)'
          }
        }
      }
    },
    
    // Card styles
    card: {
      base: {
        backgroundColor: '#FFFFFF',
        borderRadius: '0.75rem',
        padding: '1.5rem',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        border: '1px solid #E5E7EB',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      
      variants: {
        elevated: {
          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          ':hover': {
            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
            transform: 'translateY(-2px)'
          }
        },
        
        interactive: {
          cursor: 'pointer',
          ':hover': {
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            transform: 'translateY(-1px)'
          }
        }
      }
    },
    
    // Modal/Dialog styles
    modal: {
      overlay: {
        position: 'fixed',
        top: '0',
        left: '0',
        right: '0',
        bottom: '0',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: '1000',
        opacity: '0',
        animation: 'fadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      
      content: {
        backgroundColor: '#FFFFFF',
        borderRadius: '0.75rem',
        padding: '1.5rem',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        transform: 'scale(0.95)',
        animation: 'scaleIn 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      }
    }
  },

  // ===== UTILITY FUNCTIONS =====
  utils: {
    // Generate CSS from theme values
    css: (styles) => {
      return Object.entries(styles).reduce((acc, [key, value]) => {
        if (typeof value === 'object' && !Array.isArray(value)) {
          acc[key] = ThemeSystem.utils.css(value);
        } else {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    
    // Get color with opacity
    rgba: (color, opacity) => {
      // Simple implementation for hex colors
      if (color.startsWith('#')) {
        const hex = color.slice(1);
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
      return color;
    },
    
    // Combine multiple animation styles
    combineAnimations: (...animations) => {
      return animations.reduce((acc, animation) => {
        return { ...acc, ...animation };
      }, {});
    },
    
    // Create responsive styles helper
    responsive: (styles) => {
      const breakpoints = {
        sm: '@media (min-width: 640px)',
        md: '@media (min-width: 768px)',
        lg: '@media (min-width: 1024px)',
        xl: '@media (min-width: 1280px)',
        '2xl': '@media (min-width: 1536px)'
      };
      
      return Object.entries(styles).reduce((acc, [key, value]) => {
        if (breakpoints[key]) {
          acc[breakpoints[key]] = value;
        } else {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    
    // Generate all keyframes as CSS string
    getAllKeyframes: () => {
      return Object.values(ThemeSystem.animations.keyframes).join('\n');
    },
    
    // Create transition string
    transition: (properties, duration = 'normal', easing = 'smooth') => {
      const dur = ThemeSystem.animations.duration[duration] || duration;
      const ease = ThemeSystem.animations.easing[easing] || easing;
      
      if (Array.isArray(properties)) {
        return properties.map(prop => `${prop} ${dur} ${ease}`).join(', ');
      }
      
      return `${properties} ${dur} ${ease}`;
    }
  }
};

export default ThemeSystem;