'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// Input Component
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full',
          'bg-white/[0.05] backdrop-blur',
          'border border-white/10',
          'text-white placeholder:text-white/40',
          'px-4 py-2 rounded-lg',
          'focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
          'transition-all duration-200',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';

// Textarea Component
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full',
          'bg-white/[0.05] backdrop-blur',
          'border border-white/10',
          'text-white placeholder:text-white/40',
          'px-4 py-2 rounded-lg',
          'focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
          'transition-all duration-200',
          'resize-vertical',
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

// Select Component
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  className?: string;
  children: React.ReactNode;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'w-full',
          'bg-white/[0.05] backdrop-blur',
          'border border-white/10',
          'text-white',
          'px-4 py-2 rounded-lg',
          'focus:outline-none focus:border-blue-500',
          'transition-all duration-200',
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);

Select.displayName = 'Select';

export default { Input, Textarea, Select };
