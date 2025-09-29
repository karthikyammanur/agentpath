'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Zap, 
  TrendingUp, 
  Clock, 
  Activity, 
  Bot, 
  Cloud, 
  Shield, 
  Server,
  Cpu,
  Database,
  Rocket,
  Plus,
  FileText,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedMetricCard from '@/components/AnimatedMetricCard';
import MetricsChart from '@/components/MetricsChart';
import RealTimeActivityFeed from '@/components/RealTimeActivityFeed';
import { QuickAction } from '@/components/ui/DashboardComponents';
import { 
  PageTransition, 
  StaggerContainer, 
  AnimatedWrapper,
  staggerItem,
  pageTransition
} from '@/components/AnimatedWrapper';
import { 
  MetricCardSkeleton, 
  ChartSkeleton,
  LoadingWrapper 
} from '@/components/SkeletonLoaders';
import { 
  generateRequestsData, 
  generateAgentStatusData, 
  updateMetrics,
  generateActivityFeed,
  type MetricData,
  type ActivityItem 
} from '@/lib/mockData';

export default function DashboardPage() {
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [chartsLoading, setChartsLoading] = useState(true);
  
  // Real-time metrics state - using extended metric data
  const [metrics, setMetrics] = useState({
    activeAgents: 8,
    requestsToday: 2456,
    uptime: 99.9,
    monthlyCost: 127,
    totalRequests: 12845,
    responseTime: 245,
    successRate: 98.7,
    errorRate: 1.3,
    cpuUsage: 45.2,
    memoryUsage: 67.8,
    throughput: 156
  });

  const [previousMetrics, setPreviousMetrics] = useState(metrics);
  
  // Chart data state
  const [requestsData, setRequestsData] = useState(generateRequestsData());
  const [agentStatusData, setAgentStatusData] = useState(generateAgentStatusData());
  const [activities, setActivities] = useState<ActivityItem[]>(generateActivityFeed());

  // Simulate initial loading
  useEffect(() => {
    const loadingTimer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    
    const chartsTimer = setTimeout(() => {
      setChartsLoading(false);
    }, 2000);

    return () => {
      clearTimeout(loadingTimer);
      clearTimeout(chartsTimer);
    };
  }, []);

  // Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setPreviousMetrics(metrics);
      
      // Update metrics with small random variations
      setMetrics(prev => ({
        ...prev,
        totalRequests: prev.totalRequests + Math.floor(Math.random() * 10) + 1,
        requestsToday: prev.requestsToday + Math.floor(Math.random() * 5),
        activeAgents: Math.min(12, Math.max(6, prev.activeAgents + (Math.random() > 0.5 ? 1 : -1))),
        responseTime: Math.max(200, prev.responseTime + (Math.random() - 0.5) * 20),
        successRate: Math.max(95, Math.min(99.9, prev.successRate + (Math.random() - 0.5) * 0.5)),
        errorRate: Math.max(0.1, Math.min(5, prev.errorRate + (Math.random() - 0.5) * 0.2)),
        cpuUsage: Math.max(20, Math.min(80, prev.cpuUsage + (Math.random() - 0.5) * 10)),
        memoryUsage: Math.max(40, Math.min(85, prev.memoryUsage + (Math.random() - 0.5) * 8)),
        throughput: Math.max(100, prev.throughput + (Math.random() - 0.5) * 20),
        uptime: Math.max(98, Math.min(100, prev.uptime + (Math.random() - 0.5) * 0.1)),
        monthlyCost: Math.max(100, prev.monthlyCost + (Math.random() - 0.5) * 5)
      }));
      
      setRequestsData(generateRequestsData());
      setAgentStatusData(generateAgentStatusData());
      
      // Add new activity occasionally
      if (Math.random() > 0.7) {
        setActivities(prev => [generateActivityFeed()[0], ...prev.slice(0, 15)]);
      }
    }, 4000); // Update every 4 seconds

    return () => clearInterval(interval);
  }, [metrics]);

  const quickActions = [
    {
      icon: Rocket,
      title: 'Deploy New Agent',
      description: 'Launch a new AI agent in seconds',
      onClick: () => console.log('Deploy agent'),
    },
    {
      icon: FileText,
      title: 'Browse Templates',
      description: 'Start from pre-built agent templates',
      onClick: () => console.log('Browse templates'),
    },
    {
      icon: Plus,
      title: 'Create Custom Agent',
      description: 'Build an agent from scratch',
      onClick: () => console.log('Create custom'),
    },
    {
      icon: Settings,
      title: 'Configure Settings',
      description: 'Manage your account and preferences',
      onClick: () => console.log('Settings'),
    },
  ];

  return (
    <PageTransition className="space-y-8">
      {/* Welcome Section */}
      <AnimatedWrapper
        variant="fadeInUp"
        delay={0.1}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, John! 👋
        </h1>
        <p className="text-gray-600">
          Real-time insights and monitoring for your AI agents.
        </p>
      </AnimatedWrapper>

      {/* Real-time Metrics Grid */}
      <LoadingWrapper
        isLoading={isLoading}
        skeleton={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <MetricCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <StaggerContainer 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          staggerDelay={0.1}
        >
          <AnimatedWrapper variant="staggerItem">
            <AnimatedMetricCard
              title="Total Requests"
              value={metrics.totalRequests}
              previousValue={previousMetrics.totalRequests}
              icon={Activity}
              iconColor="bg-blue-500"
              trend={metrics.totalRequests > previousMetrics.totalRequests ? 'up' : 'neutral'}
              trendValue="+12.3%"
            />
          </AnimatedWrapper>
          <AnimatedWrapper variant="staggerItem">
            <AnimatedMetricCard
              title="Active Agents"
              value={metrics.activeAgents}
              previousValue={previousMetrics.activeAgents}
              icon={Bot}
              iconColor="bg-green-500"
              trend="up"
              trendValue="+2"
            />
          </AnimatedWrapper>
          <AnimatedWrapper variant="staggerItem">
            <AnimatedMetricCard
              title="Response Time"
              value={metrics.responseTime}
              previousValue={previousMetrics.responseTime}
              suffix="ms"
              icon={Clock}
              iconColor="bg-orange-500"
              trend={metrics.responseTime < previousMetrics.responseTime ? 'up' : 'down'}
              trendValue="-15ms"
            />
          </AnimatedWrapper>
          <AnimatedWrapper variant="staggerItem">
            <AnimatedMetricCard
              title="Success Rate"
              value={metrics.successRate}
              previousValue={previousMetrics.successRate}
              suffix="%"
              decimals={1}
              icon={TrendingUp}
              iconColor="bg-purple-500"
              trend="up"
              trendValue="+0.3%"
              isPercentage
            />
          </AnimatedWrapper>
        </StaggerContainer>
      </LoadingWrapper>

      {/* Secondary Metrics */}
      <LoadingWrapper
        isLoading={isLoading}
        skeleton={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <MetricCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <StaggerContainer 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          staggerDelay={0.1}
        >
          <AnimatedWrapper variant="staggerItem" delay={0.2}>
            <AnimatedMetricCard
              title="CPU Usage"
              value={metrics.cpuUsage}
              previousValue={previousMetrics.cpuUsage}
              suffix="%"
              decimals={1}
              icon={Cpu}
              iconColor="bg-red-500"
              trend={metrics.cpuUsage > 80 ? 'down' : 'neutral'}
              trendValue="Normal"
              isPercentage
            />
          </AnimatedWrapper>
          <AnimatedWrapper variant="staggerItem" delay={0.3}>
            <AnimatedMetricCard
              title="Memory Usage"
              value={metrics.memoryUsage}
              previousValue={previousMetrics.memoryUsage}
              suffix="%"
              decimals={1}
              icon={Database}
              iconColor="bg-indigo-500"
              trend="neutral"
              trendValue="Stable"
              isPercentage
            />
          </AnimatedWrapper>
          <AnimatedWrapper variant="staggerItem" delay={0.4}>
            <AnimatedMetricCard
              title="Throughput"
              value={metrics.throughput}
              previousValue={previousMetrics.throughput}
              suffix="/min"
              icon={Server}
              iconColor="bg-teal-500"
              trend="up"
              trendValue="+8.2%"
            />
          </AnimatedWrapper>
          <AnimatedWrapper variant="staggerItem" delay={0.5}>
            <AnimatedMetricCard
              title="Error Rate"
              value={metrics.errorRate}
              previousValue={previousMetrics.errorRate}
              suffix="%"
              decimals={1}
              icon={Shield}
              iconColor="bg-yellow-500"
              trend={metrics.errorRate < previousMetrics.errorRate ? 'up' : 'down'}
              trendValue="Low"
              isPercentage
            />
          </AnimatedWrapper>
        </StaggerContainer>
      </LoadingWrapper>

      {/* Charts and Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Real-time Charts */}
        <LoadingWrapper
          isLoading={chartsLoading}
          skeleton={
            <div className="lg:col-span-2">
              <ChartSkeleton />
            </div>
          }
        >
          <AnimatedWrapper
            variant="slideInRight" 
            delay={0.6}
            className="lg:col-span-2 space-y-6"
          >
            <MetricsChart
              requestsData={requestsData}
              agentStatusData={agentStatusData}
            />
          </AnimatedWrapper>
        </LoadingWrapper>

        {/* Activity Feed */}
        <AnimatedWrapper
          variant="fadeInScale"
          delay={0.8}
        >
          <RealTimeActivityFeed
            activities={activities}
            maxItems={8}
          />
        </AnimatedWrapper>
      </div>

      {/* Quick Actions */}
      <AnimatedWrapper
        variant="fadeInUp"
        delay={1.0}
        className="bg-white rounded-xl border border-gray-200 shadow-sm"
      >
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          <p className="text-sm text-gray-500 mt-1">
            Common tasks to manage your agents
          </p>
        </div>
        <div className="p-6">
          <StaggerContainer 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            staggerDelay={0.1}
          >
            {quickActions.map((action, index) => (
              <AnimatedWrapper key={index} variant="staggerItem">
                <QuickAction {...action} />
              </AnimatedWrapper>
            ))}
          </StaggerContainer>
        </div>
      </AnimatedWrapper>
    </PageTransition>
  );
}