'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';

// Dynamically import DashboardStarfield for better performance
const DashboardStarfield = dynamic(() => import('@/components/DashboardStarfield'), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-black" />
});

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black">
      {/* Skip to main content for accessibility */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-blue-500 focus:text-white focus:rounded-lg focus:font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        Skip to main content
      </a>

      {/* Starfield Background */}
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <DashboardStarfield />
      </div>
      
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden md:block fixed left-0 top-0 bottom-0 z-50">
        <Sidebar />
      </div>
      
      {/* Mobile Hamburger Menu */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="w-12 h-12 bg-white/5 backdrop-blur border border-white/10 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all duration-200"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6 text-white" />
        </button>
      </div>
      
      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Slide-out Sidebar */}
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-64 z-50"
            >
              <Sidebar />
              {/* Close button */}
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-white/10 backdrop-blur border border-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all duration-200"
                aria-label="Close menu"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Main Content */}
      <div className="md:pl-64 relative z-10 min-h-screen">
        {/* Page Content with Simple Fade */}
        <main id="main-content" className="p-4 md:p-6 relative z-10" role="main">
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}