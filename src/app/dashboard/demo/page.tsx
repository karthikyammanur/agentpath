'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Bot
} from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';

export default function DemoPage() {
  const [triggerPrompt, setTriggerPrompt] = useState<string | null>(null);

  const useCases = [
    "How do I deploy my first AI agent?",
    "What are the best practices for scaling agents?",
    "How can I monitor agent performance?",
    "What security features does AgentFlow provide?",
    "How do I integrate with external APIs?",
    "What are the pricing tiers and limits?"
  ];

  const handlePromptClick = (prompt: string) => {
    setTriggerPrompt(prompt);
    // Reset after a brief delay to allow re-clicking the same prompt
    setTimeout(() => setTriggerPrompt(null), 100);
  };

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-4">
            AgentFlow AI Assistant Demo
          </h1>
          <p className="text-xl text-white/60 max-w-3xl mx-auto mb-6">
            Experience our intelligent AI assistant powered by Google Gemini. 
            Get instant help with AI agent deployment, scaling strategies, monitoring, and platform features.
          </p>
          
          <div className="flex items-center justify-center space-x-6 text-sm text-white/40">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Live AI Responses</span>
            </div>
            <div className="flex items-center space-x-2">
              <Bot className="w-4 h-4" />
              <span>Google Gemini Powered</span>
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
            <div className="bg-white/[0.03] border border-white/10 rounded-xl backdrop-blur-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-semibold text-white">Live Chat Demo</h2>
                  <p className="text-white/60 mt-1">
                    Ask anything about AI agent deployment and management
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-sm text-white/40">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span>Interactive Demo</span>
                </div>
              </div>
              
              <div className="h-[600px]">
                <ChatInterface triggerPrompt={triggerPrompt} />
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
            {/* Sample Questions */}
            <div className="bg-white/[0.03] border border-white/10 rounded-xl backdrop-blur-sm p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Try Asking About</h3>
              <div className="space-y-2">
                {useCases.map((useCase, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.05 }}
                    className="w-full text-left p-3 rounded-lg border border-white/10 hover:border-blue-500/50 hover:bg-white/5 transition-all text-sm text-white/70 hover:text-white group"
                    onClick={() => handlePromptClick(useCase)}
                  >
                    <span className="group-hover:translate-x-1 inline-block transition-transform">
                      "{useCase}"
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
