"use client";

import React from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

// Animation variants for common patterns
export const fadeInUp: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94], // easeOutQuart
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export const fadeInScale: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export const slideInRight: Variants = {
  initial: {
    opacity: 0,
    x: 30,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    x: -30,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

export const staggerItem: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.2,
    },
  },
};

// Page transition variants
export const pageTransition: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Modal variants
export const modalBackdrop: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: "easeIn",
    },
  },
};

export const modalContent: Variants = {
  initial: {
    opacity: 0,
    scale: 0.9,
    y: 20,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
      type: "spring",
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 20,
    transition: {
      duration: 0.2,
      ease: "easeIn",
    },
  },
};

// Button interaction variants
export const buttonHover: Variants = {
  rest: {
    scale: 1,
  },
  hover: {
    scale: 1.02,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: 0.1,
      ease: "easeOut",
    },
  },
};

export const buttonPress: Variants = {
  rest: {
    scale: 1,
  },
  tap: {
    scale: 0.95,
    transition: {
      duration: 0.1,
      ease: "easeOut",
    },
  },
};

// Card interaction variants
export const cardHover: Variants = {
  rest: {
    scale: 1,
    y: 0,
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
  },
  hover: {
    scale: 1.02,
    y: -4,
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Loading skeleton variants
export const skeletonPulse: Variants = {
  loading: {
    opacity: [0.6, 1, 0.6],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// Chart animation variants
export const chartBar: Variants = {
  initial: {
    scaleY: 0,
    originY: 1,
  },
  animate: {
    scaleY: 1,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export const chartLine = {
  initial: {
    pathLength: 0,
    opacity: 0,
  },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      duration: 1,
      ease: "easeInOut",
    },
  },
};

// Status change animations
export const statusChange: Variants = {
  initial: { scale: 1 },
  change: {
    scale: [1, 1.1, 1],
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
};

interface AnimatedWrapperProps {
  children: React.ReactNode;
  variant?: 'fadeInUp' | 'fadeInScale' | 'slideInRight' | 'staggerContainer' | 'staggerItem';
  className?: string;
  delay?: number;
  duration?: number;
  as?: keyof typeof motion;
}

export const AnimatedWrapper: React.FC<AnimatedWrapperProps> = ({
  children,
  variant = 'fadeInUp',
  className = '',
  delay = 0,
  duration,
  as = 'div',
}) => {
  const MotionComponent = motion[as];
  
  const variants = {
    fadeInUp,
    fadeInScale,
    slideInRight,
    staggerContainer,
    staggerItem,
  };

  const selectedVariant = variants[variant];
  
  // Custom duration override
  const customVariant = duration ? {
    ...selectedVariant,
    animate: {
      ...selectedVariant.animate,
      transition: {
        ...selectedVariant.animate.transition,
        duration,
        delay,
      },
    },
  } : {
    ...selectedVariant,
    animate: {
      ...selectedVariant.animate,
      transition: {
        ...selectedVariant.animate.transition,
        delay,
      },
    },
  };

  return (
    <MotionComponent
      className={className}
      variants={customVariant}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </MotionComponent>
  );
};

// Stagger container component
interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  as?: keyof typeof motion;
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  staggerDelay = 0.1,
  as = 'div',
}) => {
  const MotionComponent = motion[as];
  
  const customStagger: Variants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.1,
      },
    },
  };

  return (
    <MotionComponent
      className={className}
      variants={customStagger}
      initial="initial"
      animate="animate"
    >
      {children}
    </MotionComponent>
  );
};

// Page transition wrapper
interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  className = '',
}) => {
  return (
    <motion.div
      className={className}
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
};

// Loading skeleton component
interface SkeletonProps {
  className?: string;
  height?: string | number;
  width?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  height = '1rem',
  width = '100%',
}) => {
  return (
    <motion.div
      className={`bg-gray-200 rounded ${className}`}
      style={{ height, width }}
      variants={skeletonPulse}
      animate="loading"
    />
  );
};

// Animated button component
interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'hover' | 'press';
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  variant = 'hover',
  className = '',
  ...props
}) => {
  const variants = variant === 'hover' ? buttonHover : buttonPress;
  
  return (
    <motion.button
      className={className}
      variants={variants}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      {...props}
    >
      {children}
    </motion.button>
  );
};

// Animated card component
interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  return (
    <motion.div
      className={className}
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
};

// Status indicator with animation
interface AnimatedStatusProps {
  status: string;
  className?: string;
  children: React.ReactNode;
}

export const AnimatedStatus: React.FC<AnimatedStatusProps> = ({
  status,
  className = '',
  children,
}) => {
  return (
    <motion.div
      className={className}
      variants={statusChange}
      initial="initial"
      animate="change"
      key={status} // Re-animate when status changes
    >
      {children}
    </motion.div>
  );
};

export default AnimatedWrapper;