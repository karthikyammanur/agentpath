'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Rocket, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <nav 
      className="fixed top-0 w-full z-50"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Rocket className="w-5 h-5 text-blue-400" />
            <span className="font-semibold text-lg text-white tracking-tight">
              Agent<span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">Flow</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {session ? (
              <>
                <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors duration-200 text-sm font-medium">
                  Dashboard
                </Link>
                <Link href="/dashboard/agents" className="text-white/60 hover:text-white transition-colors duration-200 text-sm font-medium">
                  Agents
                </Link>
                <Link href="/dashboard/templates" className="text-white/60 hover:text-white transition-colors duration-200 text-sm font-medium">
                  Templates
                </Link>
                <Link 
                  href="/dashboard/deploy"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 rounded-lg shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 hover:scale-105"
                >
                  Deploy
                </Link>
              </>
            ) : (
              <>
                <Link 
                  href="/auth/signin"
                  className="px-4 py-2 text-sm text-white border border-white/20 hover:border-white/40 hover:bg-white/5 rounded-lg backdrop-blur-sm transition-all duration-200"
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/signin"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 rounded-lg shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 hover:scale-105"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-white/60 hover:text-white transition-colors duration-200 p-2"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-black/90 backdrop-blur-xl border-t border-white/10 rounded-b-xl"
            role="menu"
            aria-labelledby="mobile-menu-button"
          >
            <div className="px-2 pt-2 pb-6 space-y-2">
              {session ? (
                <>
                  <Link href="/dashboard" className="block px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-all duration-200 text-sm">
                    Dashboard
                  </Link>
                  <Link href="/dashboard/agents" className="block px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-all duration-200 text-sm">
                    Agents
                  </Link>
                  <Link href="/dashboard/templates" className="block px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-all duration-200 text-sm">
                    Templates
                  </Link>
                  <Link 
                    href="/dashboard/deploy"
                    className="block px-4 py-3 text-center text-white bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 rounded-lg font-medium shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 text-sm"
                  >
                    Deploy
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    href="/auth/signin"
                    className="block px-4 py-3 text-center text-white border border-white/20 hover:border-white/40 hover:bg-white/5 rounded-lg backdrop-blur-sm transition-all duration-200 text-sm"
                  >
                    Sign In
                  </Link>
                  <Link 
                    href="/auth/signin"
                    className="block px-4 py-3 text-center text-white bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 rounded-lg font-medium shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 text-sm"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;