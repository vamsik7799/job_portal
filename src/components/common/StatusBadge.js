// src/components/common/StatusBadge.js - Reusable status badge component
import React from 'react';
import { AlertCircle, Star, CheckCircle, Clock, Shield, Zap } from 'lucide-react';
import ColorPalette from './ColorPalette';

const StatusBadge = ({ type, children, size = 'sm' }) => {
  const config = {
    urgent: {
      icon: AlertCircle,
      backgroundColor: ColorPalette.error + '20',
      color: ColorPalette.error
    },
    featured: {
      icon: Star,
      backgroundColor: ColorPalette.warning + '20',
      color: ColorPalette.warning
    },
    success: {
      icon: CheckCircle,
      backgroundColor: ColorPalette.success + '20',
      color: ColorPalette.success
    },
    verified: {
      icon: Shield,
      backgroundColor: ColorPalette.success + '20',
      color: ColorPalette.success
    },
    pending: {
      icon: Clock,
      backgroundColor: ColorPalette.gray400 + '20',
      color: ColorPalette.gray600
    },
    active: {
      icon: Zap,
      backgroundColor: ColorPalette.primary + '20',
      color: ColorPalette.primary
    }
  };

  const sizes = {
    xs: {
      padding: 'px-1.5 py-0.5',
      text: 'text-xs',
      icon: 'h-2.5 w-2.5'
    },
    sm: {
      padding: 'px-2 py-1',
      text: 'text-xs',
      icon: 'h-3 w-3'
    },
    md: {
      padding: 'px-3 py-1.5',
      text: 'text-sm',
      icon: 'h-4 w-4'
    }
  };

  const { icon: Icon, backgroundColor, color } = config[type] || config.pending;
  const { padding, text, icon } = sizes[size];

  return (
    <span 
      className={`inline-flex items-center gap-1 ${padding} rounded-full font-medium ${text}`}
      style={{ backgroundColor, color }}
    >
      <Icon className={icon} />
      {children}
    </span>
  );
};

export default StatusBadge;