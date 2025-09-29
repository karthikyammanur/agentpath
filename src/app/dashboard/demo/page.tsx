'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Zap, 
  Brain, 
  Shield, 
  Clock, 
  TrendingUp,
  Users,
  Bot
} from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';

export default function DemoPage() {
  const features = [
    {
      icon: Brain,
      title: 'Intelligent Responses',
      description: 'Powered by Google Gemini AI for accurate and helpful answers',
      color: 'bg-blue-500'
    },
    {
      icon: Zap,
      title: 'Real-time Chat',
      description: 'Instant responses with smooth animations and typing indicators',
      color: 'bg-purple-500'
    },
    {
      icon: Shield,
      title: 'Reliable Fallback',
      description: 'Smart fallback responses ensure uninterrupted conversations',
      color: 'bg-green-500'
    },
    {
      icon: Clock,
      title: '24/7 Availability',
      description: 'Always ready to help with your AI agent deployment needs',
      color: 'bg-orange-500'
    }
  ];

  const useCases = [
    "How do I deploy my first AI agent?",
    "What are the best practices for scaling agents?",
    "How can I monitor agent performance?",
    "What security features does AgentFlow provide?",
    "How do I integrate with external APIs?",
    "What are the pricing tiers and limits?"
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AgentFlow AI Assistant Demo
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-6">
            Experience our intelligent AI assistant powered by Google Gemini. 
            Get instant help with AI agent deployment, scaling strategies, monitoring, and platform features.
          </p>
          
          <div className="flex flex-col items-center space-y-3">
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Live AI Responses</span>
              </div>
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4" />
                <span>Google Gemini Powered</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4" />
                <span>Reliable Fallback</span>
              </div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2">
              <p className="text-sm text-green-700">
                � <strong>Ready to Go:</strong> Powered by Google Gemini 1.5 Flash - Ask me anything about AgentFlow!
              </p>
            </div>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chat Interface */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900">Live Chat Demo</h2>
                  <p className="text-gray-600 mt-1">
                    Ask anything about AI agent deployment and management
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span>Interactive Demo</span>
                </div>
              </div>
              
              <div className="h-[600px]">
                <ChatInterface />
              </div>
            </div>
          </motion.div>

          {/* Sidebar Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-6"
          >
            {/* Features */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Features</h3>
              <div className="space-y-4">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="flex items-start space-x-3"
                  >
                    <div className={`w-8 h-8 ${feature.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <feature.icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 text-sm">{feature.title}</h4>
                      <p className="text-xs text-gray-600 mt-1">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Sample Questions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Try Asking About</h3>
              <div className="space-y-2">
                {useCases.map((useCase, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.05 }}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-sm text-gray-700 hover:text-blue-700"
                    onClick={() => {
                      // This would trigger the chat with the sample question
                      console.log('Sample question clicked:', useCase);
                    }}
                  >
                    "{useCase}"
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Demo Statistics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-sm">Conversations</span>
                  </div>
                  <span className="font-semibold">1,247</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">Active Users</span>
                  </div>
                  <span className="font-semibold">89</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm">Response Rate</span>
                  </div>
                  <span className="font-semibold">99.2%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-12 bg-white rounded-xl shadow-sm border border-gray-200 p-8"
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Deploy Your Own AI Agents?
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              This AI assistant is just one example of what you can build and deploy with AgentFlow. 
              Our platform makes it easy to create, deploy, and scale AI agents for any use case.
            </p>
            
            <div className="flex items-center justify-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                Start Building
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                View Documentation
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}