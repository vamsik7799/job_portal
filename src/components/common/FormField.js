// src/components/common/FormField.js - Reusable form field component
import React from 'react';
import { AlertCircle, Info } from 'lucide-react';
import ColorPalette from './ColorPalette';

const FormField = ({ 
  label, 
  required = false, 
  error, 
  helpText, 
  children, 
  className = "" 
}) => (
  <div className={className}>
    {label && (
      <label className="block text-sm font-medium mb-2" style={{ color: ColorPalette.gray700 }}>
        {label} {required && <span style={{ color: ColorPalette.error }}>*</span>}
      </label>
    )}
    {children}
    {error && (
      <div className="flex items-start gap-2 mt-2 p-2 rounded" style={{
        backgroundColor: ColorPalette.error + '10',
        border: `1px solid ${ColorPalette.error}20`
      }}>
        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: ColorPalette.error }} />
        <span className="text-sm" style={{ color: ColorPalette.error }}>{error}</span>
      </div>
    )}
    {helpText && !error && (
      <div className="flex items-start gap-2 mt-1">
        <Info className="h-3 w-3 mt-0.5 flex-shrink-0" style={{ color: ColorPalette.gray400 }} />
        <span className="text-xs" style={{ color: ColorPalette.gray500 }}>{helpText}</span>
      </div>
    )}
  </div>
);

export default FormField;