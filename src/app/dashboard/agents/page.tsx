'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  RefreshCw,
  Plus,
  MoreHorizontal,
  Activity,
  Server,
  TrendingUp,
  Clock,
  Users,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Pause,
  Play
} from 'lucide-react';
import { AgentCard } from '@/components/AgentCard';
import { AgentDetailsModal } from '@/components/AgentDetailsModal';
import { 
  PageTransition, 
  StaggerContainer, 
  AnimatedWrapper,
  AnimatedCard,
  AnimatedButton,
  AnimatedStatus
} from '@/components/AnimatedWrapper';
import { 
  AgentCardSkeleton, 
  GridSkeleton,
  LoadingWrapper,
  MetricCardSkeleton 
} from '@/components/SkeletonLoaders';
import {
  agents,
  Agent,
  AgentStatus,
  getAgentsByStatus,
  searchAgents,
  getRunningAgents,
  getTotalRequests,
  getAverageUptime
} from '@/lib/agentData';

type FilterStatus = 'all' | AgentStatus;

export default function AgentsPage() {
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulate loading on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // Simulate search loading
  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        setIsSearching(false);
      }, 200);
      
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  // Filter and search agents
  const filteredAgents = useMemo(() => {
    let filtered = agents;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = searchAgents(searchQuery.trim());
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(agent => agent.status === filterStatus);
    }

    return filtered;
  }, [searchQuery, filterStatus]);

  // Calculate stats
  const runningAgents = getRunningAgents();
  const totalRequests = getTotalRequests();
  const averageUptime = getAverageUptime();
  const errorAgents = agents.filter(agent => agent.status === 'error');

  const handleViewDetails = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsModalOpen(true);
  };

  const handleViewLogs = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsModalOpen(true);
    // Could set a specific tab here if needed
  };

  const handleRestart = (agent: Agent) => {
    console.log('Restarting agent:', agent.name);
    // In a real app, this would make an API call
    alert(`Restarting "${agent.displayName}"...\n\nThis would trigger the restart process.`);
  };

  const handleStop = (agent: Agent) => {
    console.log('Stopping agent:', agent.name);
    alert(`Stopping "${agent.displayName}"...\n\nThis would gracefully stop the agent.`);
  };

  const handleDelete = (agent: Agent) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${agent.displayName}"?\n\nThis action cannot be undone.`
    );
    if (confirmed) {
      console.log('Deleting agent:', agent.name);
      alert(`"${agent.displayName}" would be deleted from the system.`);
    }
  };

  const handleConfigure = (agent: Agent) => {
    console.log('Configuring agent:', agent.name);
    alert(`Opening configuration for "${agent.displayName}"...\n\nThis would open the agent configuration panel.`);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const handleBulkAction = (action: string) => {
    console.log('Bulk action:', action);
    alert(`Bulk action "${action}" would be applied to selected agents.`);
  };

  const statusOptions = [
    { value: 'all', label: 'All Agents', count: agents.length },
    { value: 'running', label: 'Running', count: agents.filter(a => a.status === 'running').length },
    { value: 'stopped', label: 'Stopped', count: agents.filter(a => a.status === 'stopped').length },
    { value: 'error', label: 'Error', count: agents.filter(a => a.status === 'error').length },
    { value: 'starting', label: 'Starting', count: agents.filter(a => a.status === 'starting').length },
  ];

  return (
    <PageTransition className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-8">
          <AnimatedWrapper 
            variant="fadeInUp" 
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Agents</h1>
              <p className="text-gray-600 mt-1">
                Manage and monitor your deployed AI agents
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <AnimatedButton
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </AnimatedButton>
              <AnimatedButton className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Deploy Agent</span>
              </AnimatedButton>
            </div>
          </AnimatedWrapper>

          {/* Stats Cards */}
          <LoadingWrapper
            isLoading={isLoading}
            skeleton={
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <MetricCardSkeleton key={i} />
                ))}
              </div>
            }
          >
            <StaggerContainer 
              className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6"
              staggerDelay={0.1}
            >
              <AnimatedWrapper variant="staggerItem">
                <AnimatedCard className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-700 text-sm font-medium">Total Agents</p>
                      <p className="text-3xl font-bold text-blue-900">{agents.length}</p>
                      <p className="text-blue-600 text-sm mt-1">
                        {runningAgents.length} running
                      </p>
                    </div>
                    <div className="p-3 bg-blue-600 rounded-lg">
                      <Server className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </AnimatedCard>
              </AnimatedWrapper>

              <AnimatedWrapper variant="staggerItem">
                <AnimatedCard className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border border-green-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-700 text-sm font-medium">Running</p>
                      <AnimatedStatus status={runningAgents.length.toString()}>
                        <p className="text-3xl font-bold text-green-900">{runningAgents.length}</p>
                      </AnimatedStatus>
                      <p className="text-green-600 text-sm mt-1">
                        {averageUptime.toFixed(1)}% avg uptime
                      </p>
                    </div>
                    <div className="p-3 bg-green-600 rounded-lg">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </AnimatedCard>
              </AnimatedWrapper>

              <AnimatedWrapper variant="staggerItem">
                <AnimatedCard className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg p-6 border border-purple-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-700 text-sm font-medium">Requests Today</p>
                      <p className="text-3xl font-bold text-purple-900">
                        {totalRequests.toLocaleString()}
                      </p>
                      <p className="text-purple-600 text-sm mt-1">
                        Across all agents
                      </p>
                    </div>
                    <div className="p-3 bg-purple-600 rounded-lg">
                      <Activity className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </AnimatedCard>
              </AnimatedWrapper>

              <AnimatedWrapper variant="staggerItem">
                <AnimatedCard className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg p-6 border border-yellow-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-yellow-700 text-sm font-medium">Issues</p>
                      <AnimatedStatus status={errorAgents.length.toString()}>
                        <p className="text-3xl font-bold text-yellow-900">{errorAgents.length}</p>
                      </AnimatedStatus>
                      <p className="text-yellow-600 text-sm mt-1">
                        {errorAgents.length > 0 ? 'Need attention' : 'All healthy'}
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-600 rounded-lg">
                      <AlertTriangle className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </AnimatedCard>
              </AnimatedWrapper>
            </StaggerContainer>
          </LoadingWrapper>

          {/* Search and Filters */}
          <AnimatedWrapper 
            variant="fadeInScale" 
            delay={0.4}
            className="bg-white rounded-lg border border-gray-200 p-4"
          >
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search agents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Status Filter */}
              <div className="flex space-x-2">
                {statusOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setFilterStatus(option.value as FilterStatus)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${
                      filterStatus === option.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span>{option.label}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                      filterStatus === option.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {option.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            {filteredAgents.length > 0 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  Showing {filteredAgents.length} of {agents.length} agents
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Quick actions:</span>
                  <button
                    onClick={() => handleBulkAction('start-all')}
                    className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition-colors flex items-center space-x-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>Start All</span>
                  </button>
                  <button
                    onClick={() => handleBulkAction('stop-all')}
                    className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded hover:bg-yellow-200 transition-colors flex items-center space-x-1"
                  >
                    <Pause className="w-3 h-3" />
                    <span>Stop All</span>
                  </button>
                </div>
              </div>
            )}
          </AnimatedWrapper>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="p-6">
        <LoadingWrapper
          isLoading={isLoading || isSearching}
          skeleton={
            <GridSkeleton
              columns={3}
              rows={2}
              CardComponent={AgentCardSkeleton}
            />
          }
        >
          {filteredAgents.length > 0 ? (
            <StaggerContainer 
              className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
              staggerDelay={0.08}
            >
              <AnimatePresence mode="popLayout">
                {filteredAgents.map((agent, index) => (
                  <AnimatedWrapper
                    key={agent.id}
                    variant="staggerItem"
                  >
                    <AgentCard
                      agent={agent}
                      onViewDetails={handleViewDetails}
                      onViewLogs={handleViewLogs}
                      onRestart={handleRestart}
                      onStop={handleStop}
                      onDelete={handleDelete}
                    />
                  </AnimatedWrapper>
                ))}
              </AnimatePresence>
            </StaggerContainer>
          ) : (
            <AnimatedWrapper
              variant="fadeInUp"
              className="text-center py-12"
            >
              <div className="text-gray-400 mb-4">
                <Server className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchQuery || filterStatus !== 'all' ? 'No agents found' : 'No agents deployed'}
              </h3>
              <p className="text-gray-600 mb-6 max-w-sm mx-auto">
                {searchQuery || filterStatus !== 'all'
                  ? 'Try adjusting your search criteria or filters to find what you\'re looking for.'
                  : 'Get started by deploying your first AI agent from our template gallery.'
                }
              </p>
              {(!searchQuery && filterStatus === 'all') ? (
                <AnimatedButton className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto">
                  <Plus className="w-4 h-4" />
                  <span>Deploy Your First Agent</span>
                </AnimatedButton>
              ) : (
                <AnimatedButton
                  onClick={() => {
                    setSearchQuery('');
                    setFilterStatus('all');
                  }}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Clear Filters
                </AnimatedButton>
              )}
            </AnimatedWrapper>
          )}
        </LoadingWrapper>
      </div>

      {/* Agent Details Modal */}
      <AgentDetailsModal
        agent={selectedAgent}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAgent(null);
        }}
        onRestart={handleRestart}
        onStop={handleStop}
        onConfigure={handleConfigure}
      />
    </PageTransition>
  );
}