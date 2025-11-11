import React from 'react';
import { cn } from '@/lib/utils';
import type { ButtonProps } from '@/types';

const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150 focus:outline-none disabled:pointer-events-none disabled:opacity-50';
  
  const variants = {
    primary: 'bg-[#0070f3] text-white hover:bg-[#0060df]',
    secondary: 'bg-white text-black border border-[#eaeaea] hover:bg-[#fafafa]',
    outline: 'border border-[#eaeaea] text-black hover:bg-[#fafafa]',
    ghost: 'text-[#666] hover:text-black',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  
  return (
    <button
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <>
          Loading...
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
