'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { 
  Send, 
  Copy, 
  Bot, 
  User, 
  CheckCircle, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import { 
  fadeIn
} from './AnimatedWrapper';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  source?: 'gemini' | 'mock' | 'fallback';
  warning?: string;
}

interface ChatInterfaceProps {
  className?: string;
  triggerPrompt?: string | null;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ className = '', triggerPrompt = null }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm your AgentFlow AI assistant. I'm here to help you with deploying AI agents, monitoring performance, scaling strategies, and platform features. What would you like to know?",
      role: 'assistant',
      timestamp: new Date(),
      source: 'mock'
    }
  ]);
  
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      role: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          conversationHistory: messages.map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle API errors
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: data.message || 'Sorry, I encountered an error. Please check that your API key is configured correctly.',
          role: 'assistant',
          timestamp: new Date(),
          warning: 'API Error'
        };
        setMessages(prev => [...prev, errorMessage]);
        return;
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.message,
        role: 'assistant',
        timestamp: new Date(data.timestamp),
        source: data.source,
        warning: data.warning
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I apologize, but I'm experiencing technical difficulties right now. Please try again in a moment, or refresh the page if the issue persists.",
        role: 'assistant',
        timestamp: new Date(),
        warning: 'Connection error'
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handle external prompt trigger
  useEffect(() => {
    if (triggerPrompt && triggerPrompt.trim()) {
      setInputValue(triggerPrompt);
      // Auto-send after a brief delay to allow the user to see it
      setTimeout(() => {
        sendMessage();
      }, 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerPrompt]);

  const copyMessage = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const getSourceBadge = (source?: string, warning?: string) => {
    if (warning || !source) {
      return (
        <div className="flex items-center space-x-1 text-xs text-red-400">
          <AlertCircle className="w-3 h-3" />
          <span>Error</span>
        </div>
      );
    }

    if (source === 'gemini') {
      return (
        <div className="flex items-center space-x-1 text-xs text-green-400">
          <CheckCircle className="w-3 h-3" />
          <span>Gemini AI</span>
        </div>
      );
    }

    return (
      <div className="flex items-center space-x-1 text-xs text-white/40">
        <Bot className="w-3 h-3" />
        <span>Assistant</span>
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-full bg-black/40 backdrop-blur-sm rounded-lg border border-white/10 shadow-sm ${className}`}>
      {/* Enhanced Chat Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 backdrop-blur-sm"
      >
        <div className="flex items-center space-x-3">
          <motion.div 
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            whileHover={{ 
              scale: 1.1,
              rotate: 5,
              transition: { duration: 0.2 }
            }}
            className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm"
          >
            <Bot className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <motion.h3 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="font-semibold text-white"
            >
              AgentFlow AI Assistant
            </motion.h3>
            <AnimatePresence mode="wait">
              <motion.p 
                key={isLoading ? 'typing' : 'online'}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="text-sm text-white/60"
              >
                {isLoading ? (
                  <span className="flex items-center space-x-1">
                    <span>Typing</span>
                    <motion.span
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      ...
                    </motion.span>
                  </span>
                ) : (
                  'Online'
                )}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="flex items-center space-x-2"
        >
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="w-2 h-2 bg-green-500 rounded-full"
          />
          <span className="text-xs text-white/60 font-medium">Live</span>
        </motion.div>
      </motion.div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-96">
        <AnimatePresence mode="popLayout">
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ 
                opacity: 0, 
                y: 20, 
                scale: 0.95,
                x: message.role === 'user' ? 30 : -30
              }}
              animate={{ 
                opacity: 1, 
                y: 0, 
                scale: 1,
                x: 0
              }}
              exit={{ 
                opacity: 0, 
                y: -10, 
                scale: 0.95,
                transition: { duration: 0.2 }
              }}
              transition={{ 
                duration: 0.4, 
                ease: [0.25, 0.46, 0.45, 0.94],
                delay: index === messages.length - 1 ? 0.1 : 0
              }}
              className={`flex group ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                <motion.div 
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  whileHover={{ 
                    scale: 1.02,
                    transition: { duration: 0.2 }
                  }}
                  className={`
                    relative px-4 py-3 rounded-2xl shadow-sm cursor-default
                    ${message.role === 'user' 
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-md' 
                      : 'bg-white/10 backdrop-blur-sm text-white rounded-bl-md border border-white/10'
                    }
                  `}
                >
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.3 }}
                    className="text-sm leading-relaxed whitespace-pre-wrap"
                  >
                    {message.content}
                  </motion.p>
                  
                  {/* Copy button for assistant messages */}
                  {message.role === 'assistant' && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileHover={{ 
                        opacity: 1, 
                        scale: 1.1,
                        transition: { duration: 0.2 }
                      }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => copyMessage(message.id, message.content)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full shadow-sm flex items-center justify-center hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <AnimatePresence mode="wait">
                        {copiedMessageId === message.id ? (
                          <motion.div
                            key="check"
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            transition={{ duration: 0.3 }}
                          >
                            <CheckCircle className="w-3 h-3 text-green-500" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="copy"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Copy className="w-3 h-3 text-white" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  )}
                </motion.div>
                
                {/* Message metadata */}
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.2 }}
                  className={`flex items-center mt-1 space-x-2 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {message.role === 'user' ? (
                      <User className="w-3 h-3 text-white/40" />
                    ) : (
                      <Bot className="w-3 h-3 text-white/40" />
                    )}
                    <span className="text-xs text-white/40">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                  {getSourceBadge(message.source, message.warning)}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Enhanced Typing Indicator */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ 
                opacity: 1, 
                y: 0, 
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 30
                }
              }}
              exit={{ 
                opacity: 0, 
                y: -20, 
                scale: 0.9,
                transition: { duration: 0.2 }
              }}
              className="flex justify-start"
            >
              <motion.div 
                animate={{
                  boxShadow: [
                    '0 2px 4px rgba(0,0,0,0.1)',
                    '0 4px 8px rgba(0,0,0,0.15)',
                    '0 2px 4px rgba(0,0,0,0.1)'
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="bg-white/10 backdrop-blur-sm px-4 py-3 rounded-2xl rounded-bl-md border border-white/10"
              >
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-blue-500 rounded-full"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.7, 1, 0.7]
                        }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          delay: i * 0.2,
                          ease: "easeInOut"
                        }}
                      />
                    ))}
                  </div>
                  <motion.span 
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-xs text-white/60 font-medium"
                  >
                    AI is thinking...
                  </motion.span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Enhanced Input Area */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="border-t border-white/10 p-4 bg-white/5 backdrop-blur-sm"
      >
        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <motion.input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about deploying AI agents..."
              disabled={isLoading}
              whileFocus={{ 
                scale: 1.01,
                transition: { duration: 0.2 }
              }}
              className="w-full px-4 py-3 pr-16 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-white/5 disabled:cursor-not-allowed transition-all duration-200"
            />
            <motion.div 
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
              animate={{
                opacity: inputValue.length > 400 ? [1, 0.5, 1] : 1,
                color: inputValue.length > 450 ? '#ef4444' : '#9ca3af'
              }}
              transition={{ duration: 1, repeat: inputValue.length > 400 ? Infinity : 0 }}
            >
              <span className="text-xs text-white/40">
                {inputValue.length}/500
              </span>
            </motion.div>
          </div>
          
          <button
            onClick={sendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 shadow-sm"
          >
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2 }}
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                </motion.div>
              ) : (
                <motion.div
                  key="send"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Send className="w-4 h-4" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          className="mt-3 text-xs text-white/40 text-center flex items-center justify-center space-x-2"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <Bot className="w-3 h-3" />
          </motion.div>
          <span>Powered by Google Gemini AI • AgentFlow Assistant</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ChatInterface;