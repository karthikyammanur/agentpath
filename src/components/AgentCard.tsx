'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MoreVertical,
  Play,
  Square,
  RotateCcw,
  Trash2,
  Eye,
  FileText,
  Activity,
  Clock,
  Zap,
  TrendingUp,
  Users,
  Server,
  Cpu,
  HardDrive,
  Wifi
} from 'lucide-react';
import { Agent, getStatusColor, getStatusIndicator, formatUptime, formatResponseTime, formatNumber } from '@/lib/agentData';

interface AgentCardProps {
  agent: Agent;
  onViewDetails: (agent: Agent) => void;
  onViewLogs: (agent: Agent) => void;
  onRestart: (agent: Agent) => void;
  onStop: (agent: Agent) => void;
  onDelete: (agent: Agent) => void;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onViewDetails,
  onViewLogs,
  onRestart,
  onStop,
  onDelete
}) => {
  const [showActions, setShowActions] = useState(false);

  const getResourceUsageColor = (usage: number): string => {
    if (usage >= 80) return 'bg-red-500';
    if (usage >= 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const formatLastActivity = (timestamp: string): string => {
    const now = new Date();
    const activity = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - activity.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const canStart = agent.status === 'stopped' || agent.status === 'error';
  const canStop = agent.status === 'running' || agent.status === 'starting';
  const canRestart = agent.status === 'running' || agent.status === 'error';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        y: -6, 
        scale: 1.02,
        transition: { 
          duration: 0.3, 
          ease: [0.25, 0.46, 0.45, 0.94] 
        } 
      }}
      whileTap={{ scale: 0.98 }}
      className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 overflow-hidden group relative"
    >
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className="relative">
              <motion.div 
                whileHover={{ 
                  scale: 1.1, 
                  rotate: 3,
                  boxShadow: "0 8px 16px rgba(0,0,0,0.15)"
                }}
                transition={{ duration: 0.2 }}
                className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md"
              >
                <Server className="w-5 h-5 text-white" />
              </motion.div>
              <motion.div 
                animate={{ 
                  scale: agent.status === 'running' ? [1, 1.2, 1] : 1,
                  rotate: agent.status === 'running' ? [0, 5, -5, 0] : 0
                }}
                transition={{ 
                  duration: 2, 
                  repeat: agent.status === 'running' ? Infinity : 0,
                  ease: "easeInOut" 
                }}
                className="absolute -bottom-1 -right-1 text-lg"
              >
                {getStatusIndicator(agent.status)}
              </motion.div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-gray-900 truncate text-lg">
                  {agent.displayName}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(agent.status)}`}>
                  {agent.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 font-mono truncate">
                {agent.name}
              </p>
            </div>
          </div>
          
          {/* Enhanced Actions Menu */}
          <div className="relative">
            <motion.button
              onClick={() => setShowActions(!showActions)}
              whileHover={{ scale: 1.1, backgroundColor: "#f3f4f6" }}
              whileTap={{ scale: 0.9 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: showActions ? 1 : 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all opacity-0 group-hover:opacity-100"
            >
              <motion.div
                animate={{ rotate: showActions ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <MoreVertical className="w-4 h-4 text-gray-400" />
              </motion.div>
            </motion.button>
            
            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="absolute right-0 top-10 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-10 backdrop-blur-sm"
              >
                <div className="py-1">
                  <button
                    onClick={() => { onViewDetails(agent); setShowActions(false); }}
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Details</span>
                  </button>
                  <button
                    onClick={() => { onViewLogs(agent); setShowActions(false); }}
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View Logs</span>
                  </button>
                  
                  <hr className="my-1 border-gray-100" />
                  
                  {canStart && (
                    <button
                      onClick={() => { onRestart(agent); setShowActions(false); }}
                      className="w-full px-3 py-2 text-left text-sm text-green-600 hover:bg-green-50 flex items-center space-x-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start</span>
                    </button>
                  )}
                  
                  {canStop && (
                    <button
                      onClick={() => { onStop(agent); setShowActions(false); }}
                      className="w-full px-3 py-2 text-left text-sm text-yellow-600 hover:bg-yellow-50 flex items-center space-x-2"
                    >
                      <Square className="w-4 h-4" />
                      <span>Stop</span>
                    </button>
                  )}
                  
                  {canRestart && (
                    <button
                      onClick={() => { onRestart(agent); setShowActions(false); }}
                      className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-blue-50 flex items-center space-x-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Restart</span>
                    </button>
                  )}
                  
                  <hr className="my-1 border-gray-100" />
                  
                  <button
                    onClick={() => { onDelete(agent); setShowActions(false); }}
                    className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {agent.description}
        </p>

        {/* Template Info */}
        {agent.templateName && (
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-xs text-gray-500">Template:</span>
            <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded border border-blue-100">
              {agent.templateName}
            </span>
            <span className="text-xs text-gray-400">v{agent.version}</span>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="px-6 pb-4">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <Activity className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-500 font-medium">Requests Today</span>
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {formatNumber(agent.metrics.requestsToday)}
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-xs text-gray-500 font-medium">Uptime</span>
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {formatUptime(agent.metrics.uptime)}
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-gray-500 font-medium">Response Time</span>
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {formatResponseTime(agent.metrics.responseTime)}
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <Users className="w-4 h-4 text-purple-500" />
              <span className="text-xs text-gray-500 font-medium">Success Rate</span>
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {agent.metrics.successRate.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Resource Usage */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">CPU</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getResourceUsageColor(agent.resources.cpu)} transition-all duration-300`}
                  style={{ width: `${Math.min(agent.resources.cpu, 100)}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 font-medium w-8">
                {agent.resources.cpu}%
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <HardDrive className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Memory</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getResourceUsageColor(agent.resources.memory)} transition-all duration-300`}
                  style={{ width: `${Math.min(agent.resources.memory, 100)}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 font-medium w-8">
                {agent.resources.memory}%
              </span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>Last activity: {formatLastActivity(agent.lastActivity)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Wifi className="w-3 h-3" />
            <span>{agent.configuration.region}</span>
          </div>
        </div>
      </div>

      {/* Enhanced Hover overlay effect */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-br from-blue-600/8 to-purple-600/8 pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Status glow effect for running agents */}
      {agent.status === 'running' && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-green-400/20 pointer-events-none"
          animate={{ 
            opacity: [0, 0.3, 0],
            scale: [1, 1.02, 1]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
      )}
    </motion.div>
  );
};