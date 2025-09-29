'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  TrendingUp, 
  BarChart3, 
  ArrowRight, 
  CheckCircle,
  Rocket,
  Play,
  Github,
  Twitter,
  Linkedin
} from 'lucide-react';
import { Button } from '@/components/ui';

export default function Home() {
  const features = [
    {
      icon: Zap,
      title: 'One-Click Deployment',
      description: 'Deploy your AI agents instantly with our streamlined pipeline. No Docker, no Kubernetes, no headaches.',
    },
    {
      icon: TrendingUp,
      title: 'Auto-Scaling',
      description: 'Scale from zero to millions of requests automatically. Pay only for what you use with intelligent resource management.',
    },
    {
      icon: BarChart3,
      title: 'Real-Time Monitoring',
      description: 'Monitor performance, track usage, and debug issues with comprehensive observability out of the box.',
    },
  ];

  const socialProofLogos = [
    'Acme Corp', 'TechFlow', 'DataSync', 'CloudVault', 'AILabs', 'DevCorp'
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
        duration: 0.6,
        ease: "easeOut" as const
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-neutral-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-xl text-neutral-900">AgentFlow</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#" className="text-neutral-600 hover:text-neutral-900 font-medium">Documentation</a>
              <a href="#" className="text-neutral-600 hover:text-neutral-900 font-medium">Pricing</a>
              <a href="#" className="text-neutral-600 hover:text-neutral-900 font-medium">Blog</a>
              <Button variant="outline" size="sm">Sign In</Button>
              <Button size="sm">Get Started</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white overflow-hidden">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center"
          >
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center px-4 py-2 rounded-full bg-blue-500/20 border border-blue-400/30 mb-8"
            >
              <span className="text-sm font-medium text-blue-200">Now in public beta</span>
            </motion.div>
            
            <motion.h1
              variants={itemVariants}
              className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-balance leading-tight"
            >
              Deploy AI Agents in{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-200">
                Seconds, Not Hours
              </span>
            </motion.h1>
            
            <motion.p
              variants={itemVariants}
              className="text-xl md:text-2xl text-blue-100 mb-10 max-w-4xl mx-auto text-pretty font-light leading-relaxed"
            >
              The developer platform for building, deploying, and scaling AI agents. 
              From prototype to production with zero infrastructure headaches.
            </motion.p>
            
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
            >
              <Button 
                size="lg" 
                className="bg-white text-blue-900 hover:bg-blue-50 shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-4 text-lg font-semibold"
              >
                Start Building Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-blue-300 text-blue-100 hover:bg-blue-800/50 px-8 py-4 text-lg font-semibold backdrop-blur-sm"
              >
                <Play className="mr-2 w-5 h-5" />
                Watch Demo
              </Button>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex items-center justify-center gap-2 text-blue-200 text-sm"
            >
              <CheckCircle className="w-4 h-4" />
              <span>No credit card required • Deploy in under 30 seconds</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-neutral-500 text-sm font-medium mb-8">
            Trusted by teams at leading companies
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-60">
            {socialProofLogos.map((logo, index) => (
              <motion.div
                key={logo}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="text-neutral-400 font-semibold text-lg"
              >
                {logo}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-neutral-900 mb-6">
              Ship faster with less complexity
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto text-pretty">
              Focus on building great AI experiences while we handle the infrastructure. 
              Deploy, scale, and monitor with enterprise-grade reliability.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ 
                  duration: 0.6, 
                  delay: index * 0.2,
                  ease: "easeOut"
                }}
                className="group bg-white rounded-2xl p-8 shadow-sm border border-neutral-200 hover:shadow-lg hover:shadow-neutral-200/50 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors duration-300">
                  <feature.icon className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-neutral-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to transform your AI workflow?
            </h2>
            <p className="text-xl text-neutral-300 mb-10 max-w-2xl mx-auto text-pretty">
              Join thousands of developers shipping AI agents faster with AgentFlow's 
              zero-config deployment platform.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-500 shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-4 text-lg font-semibold"
              >
                Deploy Your First Agent
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-neutral-600 text-neutral-300 hover:bg-neutral-800 px-8 py-4 text-lg font-semibold"
              >
                Talk to Sales
              </Button>
            </div>
            
            <div className="flex items-center justify-center gap-2 mt-8 text-neutral-400 text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Free tier • No setup fees • Cancel anytime</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start">
            <div className="mb-8 md:mb-0">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <span className="font-semibold text-xl text-neutral-900">AgentFlow</span>
              </div>
              <p className="text-neutral-600 text-sm max-w-xs">
                The fastest way to deploy and scale AI agents in production.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
              <div>
                <h4 className="font-semibold text-neutral-900 mb-3">Product</h4>
                <ul className="space-y-2 text-neutral-600">
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Features</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Documentation</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">API Reference</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-neutral-900 mb-3">Company</h4>
                <ul className="space-y-2 text-neutral-600">
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">About</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Blog</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Contact</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-neutral-900 mb-3">Resources</h4>
                <ul className="space-y-2 text-neutral-600">
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Community</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Help Center</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Status</a></li>
                  <li><a href="#" className="hover:text-neutral-900 transition-colors">Changelog</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-neutral-900 mb-3">Connect</h4>
                <div className="flex space-x-3">
                  <a href="#" className="text-neutral-400 hover:text-neutral-600 transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a href="#" className="text-neutral-400 hover:text-neutral-600 transition-colors">
                    <Github className="w-5 h-5" />
                  </a>
                  <a href="#" className="text-neutral-400 hover:text-neutral-600 transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-neutral-200 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-neutral-500">
            <p>&copy; 2025 AgentFlow, Inc. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-neutral-700 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-neutral-700 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
