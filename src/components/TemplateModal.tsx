'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  Clock,
  Users,
  ExternalLink,
  Copy,
  CheckCircle,
  GitBranch,
  Zap,
  TrendingUp,
  AlertCircle,
  Calendar,
  User,
  Tag,
  Settings,
  MessageSquare,
  Download,
  Play
} from 'lucide-react';
import { Template } from '@/lib/templateData';

interface TemplateModalProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
  onDeploy: (template: Template) => void;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({
  template,
  isOpen,
  onClose,
  onDeploy
}) => {
  const [copiedEnvVar, setCopiedEnvVar] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'overview' | 'environment' | 'examples' | 'instructions'>('overview');

  if (!template) return null;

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
        return <Zap className="w-4 h-4" />;
      case 'Intermediate':
        return <TrendingUp className="w-4 h-4" />;
      case 'Advanced':
        return <AlertCircle className="w-4 h-4" />;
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

  const copyToClipboard = (text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEnvVar(identifier);
    setTimeout(() => setCopiedEnvVar(null), 2000);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Settings className="w-4 h-4" /> },
    { id: 'environment', label: 'Environment', icon: <Tag className="w-4 h-4" /> },
    { id: 'examples', label: 'Examples', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'instructions', label: 'Deploy', icon: <Download className="w-4 h-4" /> },
  ];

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
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {template.icon}
                    </div>
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">{template.name}</h2>
                        <div className="flex space-x-2">
                          {template.featured && (
                            <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium rounded-full">
                              Featured
                            </span>
                          )}
                          {template.trending && (
                            <span className="px-3 py-1 bg-gradient-to-r from-pink-500 to-red-500 text-white text-xs font-medium rounded-full flex items-center space-x-1">
                              <TrendingUp className="w-3 h-3" />
                              <span>Trending</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-600 mb-3">{template.description}</p>
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{formatDeployments(template.deployments)} deployments</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span>{template.rating} rating</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{template.setupTime}</span>
                        </div>
                        <div className={`px-2 py-1 rounded-md border text-xs font-medium flex items-center space-x-1 ${getDifficultyColor(template.difficulty)}`}>
                          {getDifficultyIcon(template.difficulty)}
                          <span>{template.difficulty}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-400" />
                  </button>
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
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
                        <p className="text-gray-600 leading-relaxed mb-6">{template.longDescription}</p>
                        
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Use Cases</h3>
                        <ul className="space-y-2">
                          {template.useCases.map((useCase, index) => (
                            <li key={index} className="flex items-start space-x-2">
                              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600">{useCase}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Template Details</h3>
                        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <User className="w-4 h-4" />
                              <span>Author</span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{template.author}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>Last Updated</span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{template.lastUpdated}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <GitBranch className="w-4 h-4" />
                              <span>Version</span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{template.version}</span>
                          </div>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 mb-4 mt-6">Tags</h3>
                        <div className="flex flex-wrap gap-2">
                          {template.tags.map((tag, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full border border-blue-200"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'environment' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Environment Variables</h3>
                    <p className="text-gray-600 mb-6">Configure these environment variables to customize the template for your use case.</p>
                    
                    <div className="space-y-4">
                      {template.environmentVariables.map((envVar, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <code className="px-2 py-1 bg-gray-800 text-green-400 text-sm rounded font-mono">
                                {envVar.name}
                              </code>
                              {envVar.required && (
                                <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded font-medium">
                                  Required
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => copyToClipboard(envVar.name, envVar.name)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                              title="Copy variable name"
                            >
                              {copiedEnvVar === envVar.name ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <Copy className="w-4 h-4 text-gray-400" />
                              )}
                            </button>
                          </div>
                          <p className="text-gray-600 text-sm mb-2">{envVar.description}</p>
                          {envVar.defaultValue && (
                            <div className="text-sm">
                              <span className="text-gray-500">Default: </span>
                              <code className="px-1 py-0.5 bg-gray-200 text-gray-800 rounded text-xs">
                                {envVar.defaultValue}
                              </code>
                            </div>
                          )}
                          {envVar.example && (
                            <div className="text-sm mt-1">
                              <span className="text-gray-500">Example: </span>
                              <code className="px-1 py-0.5 bg-blue-50 text-blue-800 rounded text-xs">
                                {envVar.example}
                              </code>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'examples' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Sample Conversations</h3>
                    <p className="text-gray-600 mb-6">See how this template handles real-world scenarios.</p>
                    
                    <div className="space-y-6">
                      {template.sampleConversations.map((conversation, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                            <h4 className="font-medium text-gray-900">{conversation.title}</h4>
                          </div>
                          <div className="p-4 space-y-4">
                            {conversation.messages.map((message, msgIndex) => (
                              <div
                                key={msgIndex}
                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                              >
                                <div
                                  className={`max-w-[80%] p-3 rounded-lg ${
                                    message.role === 'user'
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-gray-100 text-gray-900'
                                  }`}
                                >
                                  <div className="text-xs opacity-70 mb-1">
                                    {message.role === 'user' ? 'User' : 'AI Assistant'}
                                  </div>
                                  <p className="text-sm leading-relaxed">{message.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'instructions' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Deployment Instructions</h3>
                    <p className="text-gray-600 mb-6">Follow these steps to deploy and configure your template.</p>
                    
                    <div className="space-y-4">
                      {template.deploymentInstructions.map((instruction, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mt-1">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-gray-700">{instruction}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">💡 Pro Tip</h4>
                      <p className="text-blue-800 text-sm">
                        After deployment, monitor your agent's performance using AgentFlow's analytics dashboard. 
                        You can adjust configuration parameters and retrain the model based on real usage patterns.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="p-6 border-t border-gray-200 bg-gray-50">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Ready to deploy in {template.setupTime}</span>
                    <span>•</span>
                    <span>Version {template.version}</span>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={onClose}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        onDeploy(template);
                        onClose();
                      }}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center space-x-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Clone & Customize</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};