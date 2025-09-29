'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Star, 
  Clock, 
  TrendingUp, 
  Users, 
  ExternalLink, 
  Play,
  Zap,
  AlertCircle
} from 'lucide-react';
import { Template } from '@/lib/templateData';

interface TemplateCardProps {
  template: Template;
  onPreview: (template: Template) => void;
  onDeploy: (template: Template) => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onPreview,
  onDeploy
}) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Advanced':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return <Zap className="w-3 h-3" />;
      case 'Intermediate':
        return <TrendingUp className="w-3 h-3" />;
      case 'Advanced':
        return <AlertCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const formatDeployments = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        rotateX: 2,
        transition: { 
          duration: 0.3, 
          ease: [0.25, 0.46, 0.45, 0.94] 
        } 
      }}
      whileTap={{ scale: 0.98 }}
      className="group bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 overflow-hidden relative"
    >
      {/* Header with badges */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <motion.div 
              whileHover={{ 
                scale: 1.1, 
                rotate: 5,
                boxShadow: "0 8px 16px rgba(0,0,0,0.15)"
              }}
              className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg"
            >
              {template.icon}
            </motion.div>
            <div>
              <motion.h3 
                whileHover={{ x: 2 }}
                className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-all duration-200"
              >
                {template.name}
              </motion.h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm text-gray-500">{template.category}</span>
                {template.featured && (
                  <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium rounded-full">
                    Featured
                  </span>
                )}
                {template.trending && (
                  <span className="px-2 py-0.5 bg-gradient-to-r from-pink-500 to-red-500 text-white text-xs font-medium rounded-full flex items-center space-x-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>Trending</span>
                  </span>
                )}
                {template.newest && (
                  <span className="px-2 py-0.5 bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs font-medium rounded-full">
                    New
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">
          {template.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {template.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md border"
            >
              {tag}
            </span>
          ))}
          {template.tags.length > 3 && (
            <span className="px-2 py-1 bg-gray-50 text-gray-500 text-xs rounded-md border">
              +{template.tags.length - 3} more
            </span>
          )}
        </div>

        {/* Stats Row */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{formatDeployments(template.deployments)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span>{template.rating}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{template.setupTime}</span>
            </div>
          </div>
          
          <div className={`px-2 py-1 rounded-md border text-xs font-medium flex items-center space-x-1 ${getDifficultyColor(template.difficulty)}`}>
            {getDifficultyIcon(template.difficulty)}
            <span>{template.difficulty}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 pb-6">
        <div className="flex space-x-3">
          <motion.button
            onClick={() => onPreview(template)}
            whileHover={{ 
              scale: 1.02,
              backgroundColor: "#f3f4f6"
            }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm transition-all flex items-center justify-center space-x-2 group/btn"
          >
            <motion.div
              whileHover={{ scale: 1.1, color: "#2563eb" }}
              transition={{ duration: 0.2 }}
            >
              <Play className="w-4 h-4" />
            </motion.div>
            <span>Preview</span>
          </motion.button>
          <motion.button
            onClick={() => onDeploy(template)}
            whileHover={{ 
              scale: 1.02,
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.4)"
            }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 group/btn"
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              <ExternalLink className="w-4 h-4" />
            </motion.div>
            <span>Deploy</span>
          </motion.button>
        </div>
      </div>

      {/* Enhanced Hover overlay effect */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-br from-blue-600/8 to-purple-600/8 pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Animated border gradient */}
      <motion.div
        className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 pointer-events-none"
        initial={{ opacity: 0, rotate: 0 }}
        whileHover={{ 
          opacity: 0.1, 
          rotate: 180,
          transition: { duration: 2, ease: "linear" }
        }}
      />
    </motion.div>
  );
};