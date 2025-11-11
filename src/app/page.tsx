'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  BarChart3, 
  ArrowRight,
  Github,
  Twitter,
  Linkedin,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui';
import StarField3D from '@/components/StarField3D';

export default function Home() {
  const [starFieldLoaded, setStarFieldLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [useStarField, setUseStarField] = useState(true); // Keep starfield as option

  useEffect(() => {
    // Detect mobile devices for performance optimization
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const features = [
    {
      icon: Zap,
      title: 'Deploy Fast',
      description: 'Upload code, get a URL. That\'s it.',
    },
    {
      icon: Shield,
      title: 'Execute Securely',
      description: 'Sandboxed execution with 10s timeout.',
    },
    {
      icon: BarChart3,
      title: 'Monitor Simply',
      description: 'Basic metrics and logs for your agents.',
    },
  ];



  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut" as const
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-black">
      {/* Skip navigation for screen readers */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-blue-500 focus:text-white focus:rounded-lg focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Keep StarField3D as option - can be toggled */}
        {useStarField && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: starFieldLoaded ? 1 : 0 }}
            transition={{ duration: 3, ease: "easeInOut" }}
            className="absolute inset-0 z-0"
            aria-hidden="true"
          >
            <StarField3D
              enableInteraction={true}
              starCount={30000}
              onLoad={() => setStarFieldLoaded(true)}
            />
          </motion.div>
        )}
        
        {/* Minimal gradient overlay */}
        <div 
          className="absolute inset-0 z-10"
          style={{
            background: useStarField 
              ? 'rgba(0, 0, 0, 0.4)'
              : 'radial-gradient(circle at top center, rgba(59, 130, 246, 0.15) 0%, transparent 50%)'
          }}
          aria-hidden="true" 
        />
      </div>

      {/* Main Content */}
      <div className="relative z-20">
        {/* Hero Section */}
        <section 
          className="pt-32 pb-20 px-4 sm:px-6 lg:px-8"
          id="main-content"
          role="banner"
          aria-labelledby="hero-heading"
        >
          <div className="max-w-7xl mx-auto text-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="space-y-8"
            >
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center px-3 py-1 rounded-md bg-white/5"
              >
                <span className="text-sm font-normal text-white/70">
                  Beta
                </span>
              </motion.div>
              
              <motion.h1
                variants={itemVariants}
                id="hero-heading"
                className="font-semibold text-5xl md:text-6xl leading-tight text-white"
                style={{ letterSpacing: '-0.02em' }}
              >
                Deploy AI Agents in Seconds
              </motion.h1>
              
              <motion.p
                variants={itemVariants}
                className="font-normal text-base md:text-lg text-white/60 max-w-2xl mx-auto leading-relaxed"
              >
                A platform for deploying and managing AI agents. Built by Karthik Yammanur.
              </motion.p>
              
              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-4"
              >
                <Button 
                  size="lg" 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 text-sm font-medium rounded-md transition-colors duration-200"
                  aria-label="Get started with AgentFlow"
                >
                  Get Started
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="bg-transparent backdrop-blur-sm text-white hover:bg-white/5 px-6 py-2.5 text-sm font-medium rounded-md transition-colors duration-200"
                  aria-label="View source code on GitHub"
                >
                  <Github className="mr-2 w-4 h-4" />
                  View on GitHub
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>



        {/* Features Section */}
        <section 
          className="py-20"
          aria-labelledby="features-heading"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ 
                    duration: 0.4, 
                    delay: index * 0.1,
                    ease: "easeOut"
                  }}
                  className="bg-t backdrop-blur-sm rounded-lg p-6 hover:bg-white/5 transition-colors duration-200"
                >
                  <div className="w-10 h-10 bg-white rounded-md flex items-center justify-center mb-4">
                    <feature.icon className="w-5 h-5 text-black" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>



        {/* Footer */}
        <footer className="py-12"> 
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center text-white/50 text-sm">
              <div className="flex items-center space-x-2 mb-4 md:mb-0">
                <span className="font-normal">Built by Karthik Yammanur</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <a 
                  href="https://github.com/karthikyammanur" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white/70 transition-colors duration-200"
                  aria-label="GitHub"
                >
                  <Github className="w-5 h-5" />
                </a>
                <a 
                  href="https://www.linkedin.com/in/karthik-yammanur/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white/70 transition-colors duration-200"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
