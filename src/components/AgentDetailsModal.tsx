'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Play,
  Square,
  RotateCcw,
  Settings,
  Activity,
  FileText,
  History,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  Clock,
  Calendar,
  User,
  GitBranch,
  CheckCircle,
  XCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  TrendingUp,
  Zap,
  Users,
  Database,
  Globe
} from 'lucide-react';
import { Agent, getStatusColor, getStatusIndicator, formatUptime, formatResponseTime, formatNumber } from '@/lib/agentData';

interface AgentDetailsModalProps {
  agent: Agent | null;
  isOpen: boolean;
  onClose: () => void;
  onRestart: (agent: Agent) => void;
  onStop: (agent: Agent) => void;
  onConfigure: (agent: Agent) => void;
}

export const AgentDetailsModal: React.FC<AgentDetailsModalProps> = ({
  agent,
  isOpen,
  onClose,
  onRestart,
  onStop,
  onConfigure
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'environment' | 'history'>('overview');
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [logs, setLogs] = useState(agent?.logs || []);

  // Simulate real-time logs
  useEffect(() => {
    if (!agent || !isOpen || activeTab !== 'logs') return;

    const interval = setInterval(() => {
      if (agent.status === 'running') {
        const newLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          level: Math.random() > 0.8 ? 'warn' : 'info' as 'info' | 'warn' | 'error' | 'debug',
          message: getRandomLogMessage(),
          source: getRandomSource()
        };
        setLogs(prev => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
      }
    }, 3000 + Math.random() * 2000); // Random interval 3-5 seconds

    return () => clearInterval(interval);
  }, [agent, isOpen, activeTab]);

  const getRandomLogMessage = () => {
    const messages = [
      'Request processed successfully',
      'Health check completed',
      'Cache refreshed',
      'New conversation started',
      'Response generated in 240ms',
      'Auto-scaling check performed',
      'Database connection pool optimized',
      'Memory usage: 67% (normal)',
      'Processing queue: 3 items',
      'Webhook delivered successfully'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const getRandomSource = () => {
    const sources = ['request-handler', 'health-monitor', 'cache-manager', 'conversation-engine', 'auto-scaler'];
    return sources[Math.floor(Math.random() * sources.length)];
  };

  if (!agent) return null;

  const copyToClipboard = (text: string, varName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVar(varName);
    setTimeout(() => setCopiedVar(null), 2000);
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-600 bg-red-50';
      case 'warn': return 'text-yellow-600 bg-yellow-50';
      case 'debug': return 'text-purple-600 bg-purple-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const getDeploymentStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'in_progress': return <AlertCircle className="w-4 h-4 text-blue-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Activity className="w-4 h-4" /> },
    { id: 'logs', label: 'Logs', icon: <FileText className="w-4 h-4" /> },
    { id: 'environment', label: 'Environment', icon: <Settings className="w-4 h-4" /> },
    { id: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
  ];

  const canStart = agent.status === 'stopped' || agent.status === 'error';
  const canStop = agent.status === 'running' || agent.status === 'starting';
  const canRestart = agent.status === 'running' || agent.status === 'error';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <Server className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 text-2xl">
                        {getStatusIndicator(agent.status)}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">{agent.displayName}</h2>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(agent.status)}`}>
                          {agent.status}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2">{agent.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="font-mono">{agent.name}</span>
                        <span>•</span>
                        <span>v{agent.version}</span>
                        <span>•</span>
                        <span>{agent.configuration.region}</span>
                        <span>•</span>
                        <span>{agent.configuration.instanceType}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {/* Action Buttons */}
                    {canStart && (
                      <button
                        onClick={() => onRestart(agent)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        <Play className="w-4 h-4" />
                        <span>Start</span>
                      </button>
                    )}
                    
                    {canStop && (
                      <button
                        onClick={() => onStop(agent)}
                        className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center space-x-2"
                      >
                        <Square className="w-4 h-4" />
                        <span>Stop</span>
                      </button>
                    )}
                    
                    {canRestart && (
                      <button
                        onClick={() => onRestart(agent)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Restart</span>
                      </button>
                    )}
                    
                    <button
                      onClick={() => onConfigure(agent)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Configure</span>
                    </button>
                    
                    <button
                      onClick={onClose}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-200 bg-gray-50">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 px-6 py-3 text-sm font-medium flex items-center justify-center space-x-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {activeTab === 'overview' && (
                  <div className="p-6">
                    {/* Performance Metrics */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                            <div className="flex items-center space-x-2 mb-2">
                              <Activity className="w-5 h-5 text-blue-500" />
                              <span className="text-sm font-medium text-blue-700">Requests Today</span>
                            </div>
                            <div className="text-2xl font-bold text-blue-900">
                              {formatNumber(agent.metrics.requestsToday)}
                            </div>
                            <div className="text-xs text-blue-600 mt-1">
                              Total: {formatNumber(agent.metrics.requestsTotal)}
                            </div>
                          </div>
                          
                          <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                            <div className="flex items-center space-x-2 mb-2">
                              <TrendingUp className="w-5 h-5 text-green-500" />
                              <span className="text-sm font-medium text-green-700">Uptime</span>
                            </div>
                            <div className="text-2xl font-bold text-green-900">
                              {formatUptime(agent.metrics.uptime)}
                            </div>
                            <div className="text-xs text-green-600 mt-1">
                              Success: {agent.metrics.successRate}%
                            </div>
                          </div>
                          
                          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
                            <div className="flex items-center space-x-2 mb-2">
                              <Zap className="w-5 h-5 text-yellow-500" />
                              <span className="text-sm font-medium text-yellow-700">Response Time</span>
                            </div>
                            <div className="text-2xl font-bold text-yellow-900">
                              {formatResponseTime(agent.metrics.responseTime)}
                            </div>
                            <div className="text-xs text-yellow-600 mt-1">
                              Error Rate: {agent.metrics.errorRate}%
                            </div>
                          </div>
                          
                          <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                            <div className="flex items-center space-x-2 mb-2">
                              <Users className="w-5 h-5 text-purple-500" />
                              <span className="text-sm font-medium text-purple-700">Success Rate</span>
                            </div>
                            <div className="text-2xl font-bold text-purple-900">
                              {agent.metrics.successRate.toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resource Usage</h3>
                        <div className="space-y-4">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <Cpu className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">CPU Usage</span>
                              </div>
                              <span className="text-sm font-bold text-gray-900">{agent.resources.cpu}%</span>
                            </div>
                            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  agent.resources.cpu >= 80 ? 'bg-red-500' : 
                                  agent.resources.cpu >= 60 ? 'bg-yellow-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${Math.min(agent.resources.cpu, 100)}%` }}
                              />
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <HardDrive className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Memory Usage</span>
                              </div>
                              <span className="text-sm font-bold text-gray-900">{agent.resources.memory}%</span>
                            </div>
                            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  agent.resources.memory >= 80 ? 'bg-red-500' : 
                                  agent.resources.memory >= 60 ? 'bg-yellow-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${Math.min(agent.resources.memory, 100)}%` }}
                              />
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <Database className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Storage</span>
                              </div>
                              <span className="text-sm font-bold text-gray-900">{agent.resources.storage} MB</span>
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <Wifi className="w-5 h-5 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Bandwidth Today</span>
                              </div>
                              <span className="text-sm font-bold text-gray-900">{agent.resources.bandwidth} MB</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Configuration Info */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration</h3>
                        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Environment:</span>
                            <span className="text-sm font-medium text-gray-900 capitalize">{agent.configuration.environment}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Region:</span>
                            <span className="text-sm font-medium text-gray-900">{agent.configuration.region}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Instance Type:</span>
                            <span className="text-sm font-medium text-gray-900">{agent.configuration.instanceType}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Auto Scale:</span>
                            <span className="text-sm font-medium text-gray-900">
                              {agent.configuration.autoScale ? 'Enabled' : 'Disabled'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Instances:</span>
                            <span className="text-sm font-medium text-gray-900">
                              {agent.configuration.minInstances}-{agent.configuration.maxInstances}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Status</h3>
                        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Health Check:</span>
                            <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                              agent.healthCheck.status === 'healthy' ? 'bg-green-100 text-green-800' :
                              agent.healthCheck.status === 'degraded' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {agent.healthCheck.status}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Last Check:</span>
                            <span className="text-sm font-medium text-gray-900">
                              {formatTimestamp(agent.healthCheck.lastCheck)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Endpoint:</span>
                            <span className="text-sm font-medium text-gray-900">{agent.healthCheck.endpoint}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Created:</span>
                            <span className="text-sm font-medium text-gray-900">
                              {formatTimestamp(agent.createdAt)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Last Deployed:</span>
                            <span className="text-sm font-medium text-gray-900">
                              {formatTimestamp(agent.lastDeployed)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'logs' && (
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Real-time Logs</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span>Live</span>
                      </div>
                    </div>
                    
                    <div className="bg-black rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
                      <div className="space-y-1">
                        {logs.map((log, index) => (
                          <div key={log.id} className="flex items-start space-x-3">
                            <span className="text-gray-400 text-xs whitespace-nowrap">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                            <span className={`text-xs px-1 rounded ${getLogLevelColor(log.level)} whitespace-nowrap`}>
                              {log.level.toUpperCase()}
                            </span>
                            <span className="text-gray-300 text-xs flex-1">
                              [{log.source}] {log.message}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'environment' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Environment Variables</h3>
                    
                    <div className="space-y-4">
                      {Object.entries(agent.environmentVariables).map(([key, value]) => (
                        <div key={key} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <code className="px-2 py-1 bg-gray-800 text-green-400 text-sm rounded font-mono">
                              {key}
                            </code>
                            <button
                              onClick={() => copyToClipboard(value, key)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                              title="Copy value"
                            >
                              {copiedVar === key ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <Copy className="w-4 h-4 text-gray-400" />
                              )}
                            </button>
                          </div>
                          <div className="text-sm text-gray-600 font-mono bg-white p-2 rounded border">
                            {value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'history' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Deployment History</h3>
                    
                    <div className="space-y-6">
                      {agent.deploymentHistory.map((deployment, index) => (
                        <div key={deployment.id} className="relative">
                          {/* Timeline line */}
                          {index < agent.deploymentHistory.length - 1 && (
                            <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-200"></div>
                          )}
                          
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0">
                              {getDeploymentStatusIcon(deployment.status)}
                            </div>
                            
                            <div className="flex-1 bg-gray-50 rounded-lg p-4">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-3">
                                  <span className="font-semibold text-gray-900">
                                    Version {deployment.version}
                                  </span>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    deployment.status === 'success' ? 'bg-green-100 text-green-800' :
                                    deployment.status === 'failed' ? 'bg-red-100 text-red-800' :
                                    'bg-blue-100 text-blue-800'
                                  }`}>
                                    {deployment.status}
                                  </span>
                                </div>
                                <span className="text-sm text-gray-500">
                                  {formatTimestamp(deployment.timestamp)}
                                </span>
                              </div>
                              
                              <div className="text-sm text-gray-600 mb-3">
                                <div className="flex items-center space-x-4 mb-2">
                                  <div className="flex items-center space-x-1">
                                    <User className="w-3 h-3" />
                                    <span>by {deployment.deployedBy}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    <span>{deployment.duration}s</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div>
                                <span className="text-sm font-medium text-gray-700 mb-2 block">Changes:</span>
                                <ul className="text-sm text-gray-600 space-y-1">
                                  {deployment.changes.map((change, idx) => (
                                    <li key={idx} className="flex items-start space-x-2">
                                      <span className="text-gray-400 mt-1">•</span>
                                      <span>{change}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};