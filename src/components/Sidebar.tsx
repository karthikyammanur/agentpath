'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Bot,
  Rocket,
  BarChart3,
  FileText,
  Settings,
  User,
  ChevronDown,
  LogOut,
  HelpCircle,
  MessageSquare,
  Grid3X3
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  AnimatedButton,
  StaggerContainer,
  AnimatedWrapper
} from './AnimatedWrapper';

interface SidebarProps {
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const pathname = usePathname();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navigationItems = [
    {
      label: 'Overview',
      href: '/dashboard',
      icon: LayoutDashboard,
      active: pathname === '/dashboard'
    },
    {
      label: 'Agents',
      href: '/dashboard/agents',
      icon: Bot,
      active: pathname.startsWith('/dashboard/agents')
    },
    {
      label: 'Deploy',
      href: '/dashboard/deploy',
      icon: Rocket,
      active: pathname.startsWith('/dashboard/deploy')
    },
    {
      label: 'Demo Agent',
      href: '/dashboard/demo',
      icon: MessageSquare,
      active: pathname.startsWith('/dashboard/demo'),
      badge: 'AI'
    },
    {
      label: 'Analytics',
      href: '/dashboard/analytics',
      icon: BarChart3,
      active: pathname.startsWith('/dashboard/analytics')
    },
    {
      label: 'Templates',
      href: '/dashboard/templates',
      icon: Grid3X3,
      active: pathname.startsWith('/dashboard/templates'),
      badge: 'New'
    },
    {
      label: 'Settings',
      href: '/dashboard/settings',
      icon: Settings,
      active: pathname.startsWith('/dashboard/settings')
    }
  ];

  return (
    <div className={cn(
      "flex flex-col h-full bg-gray-900 text-gray-100 w-64 fixed left-0 top-0 z-40 border-r border-gray-800",
      className
    )}>
      {/* Enhanced Logo */}
      <AnimatedWrapper 
        variant="fadeInUp" 
        className="flex items-center px-6 py-4 border-b border-gray-800"
      >
        <motion.div 
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          whileHover={{ 
            scale: 1.1, 
            rotate: 5,
            transition: { duration: 0.2 }
          }}
          className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center mr-3 shadow-lg"
        >
          <Rocket className="w-5 h-5 text-white" />
        </motion.div>
        <motion.span 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="font-semibold text-xl text-white"
        >
          AgentFlow
        </motion.span>
      </AnimatedWrapper>

      {/* Enhanced Navigation */}
      <nav className="flex-1 px-4 py-6">
        <StaggerContainer 
          as="ul" 
          className="space-y-2"
          staggerDelay={0.05}
        >
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <AnimatedWrapper 
                key={item.href}
                variant="staggerItem"
                as="li"
              >
                <motion.div
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative"
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group relative overflow-hidden",
                      item.active
                        ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg"
                        : "text-gray-300 hover:text-white hover:bg-gray-800"
                    )}
                  >
                    {/* Background animation on hover */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-blue-700/20 opacity-0"
                      whileHover={{ opacity: item.active ? 0 : 1 }}
                      transition={{ duration: 0.2 }}
                    />
                    
                    <motion.div
                      animate={{
                        rotate: item.active ? [0, 5, -5, 0] : 0,
                        scale: item.active ? [1, 1.1, 1] : 1
                      }}
                      transition={{
                        duration: 0.6,
                        ease: "easeInOut"
                      }}
                    >
                      <Icon className={cn(
                        "w-5 h-5 mr-3 transition-all duration-200 relative z-10",
                        item.active ? "text-white" : "text-gray-400 group-hover:text-white group-hover:scale-110"
                      )} />
                    </motion.div>
                    
                    <span className="flex-1 relative z-10">{item.label}</span>
                    
                    {(item as any).badge && (
                      <motion.span 
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.1 + 0.3, type: "spring", stiffness: 300 }}
                        whileHover={{ scale: 1.1 }}
                        className="px-2 py-0.5 text-xs bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full font-medium shadow-sm relative z-10"
                      >
                        {(item as any).badge}
                      </motion.span>
                    )}
                  </Link>
                  
                  {/* Active indicator */}
                  <AnimatePresence>
                    {item.active && (
                      <motion.div
                        className="absolute left-0 top-1/2 w-1 h-8 bg-gradient-to-b from-blue-400 to-blue-500 rounded-r-full shadow-lg"
                        layoutId="activeTab"
                        initial={{ scaleY: 0, y: "-50%" }}
                        animate={{ scaleY: 1, y: "-50%" }}
                        exit={{ scaleY: 0, y: "-50%" }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatedWrapper>
            );
          })}
        </StaggerContainer>
      </nav>

      {/* Enhanced User Profile */}
      <AnimatedWrapper 
        variant="fadeInUp" 
        delay={0.4}
        className="px-4 py-4 border-t border-gray-800"
      >
        <div className="relative">
          <AnimatedButton
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center w-full px-3 py-2.5 rounded-lg hover:bg-gray-800 transition-all duration-200 group"
          >
            <motion.div 
              whileHover={{ scale: 1.1 }}
              className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mr-3 shadow-sm"
            >
              <User className="w-4 h-4 text-white" />
            </motion.div>
            <div className="flex-1 text-left">
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm font-medium text-white"
              >
                John Doe
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xs text-gray-400"
              >
                john@company.com
              </motion.div>
            </div>
            <motion.div
              animate={{ rotate: isUserMenuOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors duration-200" />
            </motion.div>
          </AnimatedButton>
          
          {/* Enhanced User Dropdown Menu */}
          <AnimatePresence>
            {isUserMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="absolute bottom-full left-0 right-0 mb-2 bg-gray-800 rounded-lg shadow-xl border border-gray-700 backdrop-blur-sm"
              >
                <div className="py-2">
                  <motion.button
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-all duration-200"
                  >
                    <User className="w-4 h-4 mr-3" />
                    Profile
                  </motion.button>
                  <motion.button
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-all duration-200"
                  >
                    <HelpCircle className="w-4 h-4 mr-3" />
                    Help & Support
                  </motion.button>
                  <hr className="border-gray-700 my-1" />
                  <motion.button
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-gray-700 transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    Sign out
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AnimatedWrapper>
    </div>
  );
};

export default Sidebar;