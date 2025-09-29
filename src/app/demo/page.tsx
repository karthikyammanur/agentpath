'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Zap } from 'lucide-react';
import AnimatedMetricCard from '@/components/AnimatedMetricCard';
import MetricsChart from '@/components/MetricsChart';
import RealTimeActivityFeed from '@/components/RealTimeActivityFeed';
import { 
  generateRequestsData, 
  generateAgentStatusData, 
  generateActivityFeed,
  type ActivityItem 
} from '@/lib/mockData';

export default function DemoPage() {
  const [isRunning, setIsRunning] = useState(true);
  const [metrics, setMetrics] = useState({
    totalRequests: 15234,
    activeAgents: 12,
    responseTime: 185,
    successRate: 99.2,
    throughput: 247,
    errorRate: 0.8
  });
  
  const [requestsData, setRequestsData] = useState(generateRequestsData());
  const [agentStatusData, setAgentStatusData] = useState(generateAgentStatusData());
  const [activities, setActivities] = useState<ActivityItem[]>(generateActivityFeed());
  
  const [updateCount, setUpdateCount] = useState(0);

  // Real-time simulation
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setUpdateCount(prev => prev + 1);
      
      setMetrics(prev => ({
        totalRequests: prev.totalRequests + Math.floor(Math.random() * 25) + 5,
        activeAgents: Math.min(15, Math.max(8, prev.activeAgents + (Math.random() > 0.5 ? 1 : -1))),
        responseTime: Math.max(150, Math.min(300, prev.responseTime + (Math.random() - 0.5) * 40)),
        successRate: Math.max(97, Math.min(99.9, prev.successRate + (Math.random() - 0.5) * 0.3)),
        throughput: Math.max(200, Math.min(400, prev.throughput + (Math.random() - 0.5) * 30)),
        errorRate: Math.max(0.1, Math.min(3, prev.errorRate + (Math.random() - 0.5) * 0.15))
      }));
      
      setRequestsData(generateRequestsData());
      setAgentStatusData(generateAgentStatusData());
      
      // Simulate new activity
      if (Math.random() > 0.6) {
        const newActivity = generateActivityFeed()[0];
        setActivities(prev => [newActivity, ...prev.slice(0, 12)]);
      }
    }, 2500); // Fast updates for demo

    return () => clearInterval(interval);
  }, [isRunning]);

  const resetDemo = () => {
    setMetrics({
      totalRequests: 15234,
      activeAgents: 12,
      responseTime: 185,
      successRate: 99.2,
      throughput: 247,
      errorRate: 0.8
    });
    setUpdateCount(0);
    setActivities(generateActivityFeed());
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Demo Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚀 AgentFlow Real-Time Dashboard Demo
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Experience live metrics, animated charts, and real-time activity feeds
          </p>
          
          {/* Demo Controls */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                isRunning 
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isRunning ? 'Pause Updates' : 'Start Updates'}</span>
            </button>
            
            <button
              onClick={resetDemo}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Reset Demo</span>
            </button>
            
            <div className="flex items-center space-x-2 px-4 py-2 bg-white rounded-lg border border-gray-200">
              <Zap className={`w-4 h-4 ${isRunning ? 'text-green-500' : 'text-gray-400'}`} />
              <span className="text-sm text-gray-600">
                Updates: <span className="font-mono font-medium">{updateCount}</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Real-time Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatedMetricCard
            title="Total Requests"
            value={metrics.totalRequests}
            icon={Zap}
            iconColor="bg-blue-500"
            trend="up"
            trendValue="+15.2%"
            isLarge
          />
          
          <AnimatedMetricCard
            title="Active Agents"
            value={metrics.activeAgents}
            icon={Play}
            iconColor="bg-green-500"
            trend="up"
            trendValue="+3"
          />
          
          <AnimatedMetricCard
            title="Response Time"
            value={metrics.responseTime}
            suffix="ms"
            icon={RotateCcw}
            iconColor="bg-orange-500"
            trend={metrics.responseTime < 200 ? 'up' : 'down'}
            trendValue="Optimal"
          />
          
          <AnimatedMetricCard
            title="Success Rate"
            value={metrics.successRate}
            suffix="%"
            decimals={1}
            icon={Play}
            iconColor="bg-purple-500"
            trend="up"
            trendValue="Excellent"
            isPercentage
          />
          
          <AnimatedMetricCard
            title="Throughput"
            value={metrics.throughput}
            suffix="/min"
            icon={Zap}
            iconColor="bg-teal-500"
            trend="up"
            trendValue="+12.8%"
          />
          
          <AnimatedMetricCard
            title="Error Rate"
            value={metrics.errorRate}
            suffix="%"
            decimals={1}
            icon={Pause}
            iconColor="bg-red-500"
            trend={metrics.errorRate < 1 ? 'up' : 'down'}
            trendValue="Low"
            isPercentage
          />
        </div>

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <MetricsChart
              requestsData={requestsData}
              agentStatusData={agentStatusData}
            />
          </div>
          
          <div>
            <RealTimeActivityFeed
              activities={activities}
              maxItems={10}
            />
          </div>
        </div>

        {/* Demo Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-8"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            ✨ Real-Time Features Showcase
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Animated Metrics</h3>
              <p className="text-sm text-gray-600">
                Numbers count up smoothly with scaling animations on value changes
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Live Charts</h3>
              <p className="text-sm text-gray-600">
                Interactive charts update with new data points and smooth transitions
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Activity Feed</h3>
              <p className="text-sm text-gray-600">
                Real-time activity updates with timestamps and status indicators
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}