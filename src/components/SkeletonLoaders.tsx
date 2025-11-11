"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Skeleton } from './AnimatedWrapper';

// Dashboard metric card skeleton
export const MetricCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/[0.03] backdrop-blur-xl rounded-xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <Skeleton width="40%" height="1.25rem" />
        <Skeleton width="2rem" height="2rem" className="rounded-lg" />
      </div>
      <div className="space-y-2">
        <Skeleton width="60%" height="2rem" />
        <Skeleton width="80%" height="0.875rem" />
      </div>
    </div>
  );
};

// Template card skeleton
export const TemplateCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/[0.03] backdrop-blur-xl rounded-xl p-6 border border-white/10">
      <div className="flex items-center space-x-3 mb-4">
        <Skeleton width="3rem" height="3rem" className="rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton width="70%" height="1.25rem" />
          <Skeleton width="50%" height="0.875rem" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <Skeleton width="100%" height="0.875rem" />
        <Skeleton width="80%" height="0.875rem" />
      </div>
      <div className="flex items-center justify-between">
        <Skeleton width="30%" height="0.75rem" />
        <Skeleton width="20%" height="0.75rem" />
      </div>
    </div>
  );
};

// Agent card skeleton
export const AgentCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/[0.03] backdrop-blur-xl rounded-xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Skeleton width="2.5rem" height="2.5rem" className="rounded-lg" />
          <div className="space-y-2">
            <Skeleton width="8rem" height="1.25rem" />
            <Skeleton width="6rem" height="0.75rem" />
          </div>
        </div>
        <Skeleton width="1.5rem" height="1.5rem" className="rounded" />
      </div>
      
      <div className="space-y-3 mb-4">
        <div className="flex justify-between">
          <Skeleton width="30%" height="0.875rem" />
          <Skeleton width="20%" height="0.875rem" />
        </div>
        <Skeleton width="100%" height="0.5rem" className="rounded-full" />
        <Skeleton width="100%" height="0.5rem" className="rounded-full" />
      </div>
      
      <div className="flex space-x-2">
        <Skeleton width="4rem" height="2rem" className="rounded-md" />
        <Skeleton width="4rem" height="2rem" className="rounded-md" />
      </div>
    </div>
  );
};

// Chat message skeleton
export const ChatMessageSkeleton: React.FC = () => {
  return (
    <div className="flex space-x-3 p-4">
      <Skeleton width="2rem" height="2rem" className="rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="flex items-center space-x-2">
          <Skeleton width="4rem" height="0.875rem" />
          <Skeleton width="3rem" height="0.75rem" />
        </div>
        <div className="space-y-1">
          <Skeleton width="90%" height="0.875rem" />
          <Skeleton width="70%" height="0.875rem" />
          <Skeleton width="50%" height="0.875rem" />
        </div>
      </div>
    </div>
  );
};

// Chart skeleton
export const ChartSkeleton: React.FC = () => {
  // Use fixed heights to avoid hydration mismatch
  const barHeights = ['65%', '80%', '55%', '90%', '70%', '60%', '85%'];
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Skeleton width="40%" height="1.25rem" />
        <Skeleton width="20%" height="0.875rem" />
      </div>
      <div className="h-64 flex items-end space-x-2">
        {barHeights.map((height, i) => (
          <Skeleton
            key={i}
            width="100%"
            height={height}
            className="rounded-t"
          />
        ))}
      </div>
    </div>
  );
};

// Table skeleton
export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 4,
}) => {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex space-x-4">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} width="100%" height="1rem" />
        ))}
      </div>
      
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton 
              key={colIndex} 
              width="100%" 
              height="0.875rem" 
            />
          ))}
        </div>
      ))}
    </div>
  );
};

// Page content skeleton
export const PageSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton width="12rem" height="2rem" />
          <Skeleton width="20rem" height="1rem" />
        </div>
        <Skeleton width="8rem" height="2.5rem" className="rounded-lg" />
      </div>
      
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>
      
      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ChartSkeleton />
          <TableSkeleton />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white/[0.03] backdrop-blur-xl rounded-xl p-4 border border-white/10">
              <Skeleton width="60%" height="1rem" className="mb-3" />
              <div className="space-y-2">
                <Skeleton width="100%" height="0.75rem" />
                <Skeleton width="80%" height="0.75rem" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Grid skeleton for card layouts
interface GridSkeletonProps {
  columns?: number;
  rows?: number;
  CardComponent?: React.ComponentType;
}

export const GridSkeleton: React.FC<GridSkeletonProps> = ({
  columns = 3,
  rows = 2,
  CardComponent = TemplateCardSkeleton,
}) => {
  const totalItems = columns * rows;
  
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${columns} gap-6`}>
      {Array.from({ length: totalItems }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: 1, 
            y: 0,
            transition: {
              delay: i * 0.1,
              duration: 0.4,
              ease: [0.25, 0.46, 0.45, 0.94],
            },
          }}
        >
          <CardComponent />
        </motion.div>
      ))}
    </div>
  );
};

// Loading state wrapper with fade transition
interface LoadingWrapperProps {
  isLoading: boolean;
  children: React.ReactNode;
  skeleton: React.ReactNode;
  className?: string;
}

export const LoadingWrapper: React.FC<LoadingWrapperProps> = ({
  isLoading,
  children,
  skeleton,
  className = '',
}) => {
  return (
    <div className={className}>
      <motion.div
        key={isLoading ? 'loading' : 'loaded'}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {isLoading ? skeleton : children}
      </motion.div>
    </div>
  );
};

export default {
  MetricCardSkeleton,
  TemplateCardSkeleton,
  AgentCardSkeleton,
  ChatMessageSkeleton,
  ChartSkeleton,
  TableSkeleton,
  PageSkeleton,
  GridSkeleton,
  LoadingWrapper,
};