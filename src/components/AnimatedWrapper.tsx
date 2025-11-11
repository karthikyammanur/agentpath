"use client";

import React from 'react';
import { motion, Variants } from 'framer-motion';

// Simplified animation - only fade in
export const fadeIn: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
};

interface AnimatedWrapperProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'fadeIn' | 'fadeInUp' | 'fadeInScale' | 'staggerItem';
  delay?: number;
}

// Simple wrapper - minimal animations
export function AnimatedWrapper({ 
  children, 
  className = '', 
  variant = 'fadeIn',
  delay = 0 
}: AnimatedWrapperProps) {
  // All variants now just fade in
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

// Simplified stagger container - just shows items
export function StaggerContainer({ 
  children, 
  className = '',
  staggerDelay = 0.05
}: StaggerContainerProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
}

// Simple card - no animations
export function AnimatedCard({ children, className = '' }: AnimatedCardProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

// Simple page wrapper - just fade in
export function PageTransition({ children, className = '' }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}

// Simple skeleton loader
export function Skeleton({ width = '100%', height = '1rem', className = '' }: SkeletonProps) {
  return (
    <div
      className={`bg-white/5 animate-pulse rounded ${className}`}
      style={{ width, height }}
    />
  );
}

export default AnimatedWrapper;
