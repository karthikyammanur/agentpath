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
      "flex flex-col h-full bg-black/80 backdrop-blur-xl text-white w-64 fixed left-0 top-0 z-40 border-r border-white/10",
      className
    )}>
      {/* Logo */}
      <div className="flex items-center px-6 py-4 border-b border-white/10">
        <div className="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center mr-3">
          <Rocket className="w-5 h-5 text-white" />
        </div>
        <span className="font-semibold text-xl text-white">
          AgentFlow
        </span>
      </div>

      {/* Enhanced Navigation */}
      <nav className="flex-1 px-4 py-6" aria-label="Main navigation">
        <ul className="space-y-2" role="list">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <div className="relative">
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-black",
                      item.active
                        ? "bg-white/10 text-white border-l-2 border-blue-500"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    )}
                    aria-current={item.active ? "page" : undefined}
                    aria-label={`Navigate to ${item.label}`}
                  >
                    <Icon className={cn(
                      "w-5 h-5 mr-3 transition-colors duration-150",
                      item.active ? "text-white" : "text-white/60"
                    )} aria-hidden="true" />
                    
                    <span className="flex-1">{item.label}</span>
                    
                    {(item as any).badge && (
                      <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded-full font-medium" aria-label={`${(item as any).badge} badge`}>
                        {(item as any).badge}
                      </span>
                    )}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center w-full bg-white/5 border border-white/10 rounded-lg p-3 hover:bg-white/5 transition-all duration-150 group focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-black"
            aria-expanded={isUserMenuOpen}
            aria-haspopup="true"
            aria-label="User menu"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center mr-3 shadow-sm shadow-blue-500/20">
              <User className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div className="flex-1 text-left">
              <div className="text-sm font-medium text-white">
                John Doe
              </div>
              <div className="text-xs text-white/60">
                john@company.com
              </div>
            </div>
            <ChevronDown className={cn(
              "w-4 h-4 text-white/60 group-hover:text-white transition-all duration-150",
              isUserMenuOpen && "rotate-180"
            )} aria-hidden="true" />
          </button>
          
          {/* User Dropdown Menu */}
          <AnimatePresence>
            {isUserMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-full left-0 right-0 mb-2 bg-black/90 backdrop-blur-xl rounded-lg shadow-xl border border-white/10"
                role="menu"
                aria-label="User menu"
              >
                <div className="py-2">
                  <button 
                    className="flex items-center w-full px-4 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
                    role="menuitem"
                  >
                    <User className="w-4 h-4 mr-3" aria-hidden="true" />
                    Profile
                  </button>
                  <button 
                    className="flex items-center w-full px-4 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
                    role="menuitem"
                  >
                    <HelpCircle className="w-4 h-4 mr-3" aria-hidden="true" />
                    Help & Support
                  </button>
                  <hr className="border-white/10 my-1" role="separator" />
                  <button 
                    className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-inset"
                    role="menuitem"
                  >
                    <LogOut className="w-4 h-4 mr-3" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;