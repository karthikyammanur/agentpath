'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface AnimatedMetricCardProps {
  title: string;
  value: number;
  previousValue?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  icon: LucideIcon;
  iconColor: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  isPercentage?: boolean;
  isLarge?: boolean;
}

const AnimatedMetricCard: React.FC<AnimatedMetricCardProps> = ({
  title,
  value,
  previousValue,
  prefix = '',
  suffix = '',
  decimals = 0,
  icon: Icon,
  iconColor,
  trend = 'neutral',
  trendValue,
  isPercentage = false,
  isLarge = false
}) => {
  const controls = useAnimation();
  const countRef = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef(previousValue || value);
  
  // Animate number counting
  useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = value;
    
    if (startValue === endValue) return;
    
    const duration = 1500; // 1.5 seconds
    const startTime = Date.now();
    
    const updateCount = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (endValue - startValue) * easeOutQuart;
      
      if (countRef.current) {
        const displayValue = isPercentage 
          ? currentValue.toFixed(decimals)
          : Math.round(currentValue).toLocaleString();
        countRef.current.textContent = `${prefix}${displayValue}${suffix}`;
      }
      
      if (progress < 1) {
        requestAnimationFrame(updateCount);
      }
    };
    
    updateCount();
    prevValueRef.current = value;
  }, [value, decimals, prefix, suffix, isPercentage]);

  // Animate card on value change
  useEffect(() => {
    if (previousValue !== undefined && previousValue !== value) {
      controls.start({
        scale: [1, 1.02, 1],
        transition: { duration: 0.3, ease: 'easeInOut' }
      });
    }
  }, [value, previousValue, controls]);

  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-500';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
    }
  };

  return (
    <motion.div
      animate={controls}
      className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${iconColor}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trendValue && (
          <div className={`flex items-center space-x-1 text-sm ${getTrendColor()}`}>
            <span>{getTrendIcon()}</span>
            <span className="font-medium">{trendValue}</span>
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">
          {title}
        </h3>
        <div className="flex items-baseline space-x-2">
          <span
            ref={countRef}
            className={`font-bold text-gray-900 ${
              isLarge ? 'text-3xl' : 'text-2xl'
            } tabular-nums`}
          >
            {prefix}{isPercentage ? value.toFixed(decimals) : Math.round(value).toLocaleString()}{suffix}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default AnimatedMetricCard;