'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'destructive' | 'link';
  children: React.ReactNode;
  className?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', children, className, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200';
    
    const variants = {
      primary: `
        bg-gradient-to-r from-blue-500 to-cyan-400
        text-white
        px-4 py-2
        hover:shadow-lg hover:shadow-blue-500/30
        hover:scale-[1.02]
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
      `,
      secondary: `
        bg-white/5 border border-white/10
        text-white
        px-4 py-2
        hover:bg-white/10 hover:border-white/20
      `,
      destructive: `
        bg-red-500/10 border border-red-500/20
        text-red-400
        px-4 py-2
        hover:bg-red-500/20
      `,
      link: `
        text-blue-400
        hover:text-blue-300 hover:underline
        transition-colors duration-150
      `,
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
