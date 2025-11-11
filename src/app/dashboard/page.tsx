'use client';

import { Activity, AlertCircle, Clock, RefreshCw, Zap } from 'lucide-react';

import MetricsChart from '@/components/MetricsChart';
import { MetricCardSkeleton, ChartSkeleton } from '@/components/SkeletonLoaders';
import { useDashboardData } from '@/lib/hooks/useDashboardData';

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function DashboardPage() {
  const { stats, loading, error, refresh } = useDashboardData();

  if (loading && !stats) {
    return (
      <div className="max-w-[1200px] mx-auto p-8 space-y-8">
        <header className="space-y-2">
          <div className="h-6 w-48 bg-white/5 rounded animate-pulse" />
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <MetricCardSkeleton key={index} />
          ))}
        </div>

        <ChartSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mb-2" />
        <h3 className="text-white text-lg font-semibold">Error Loading Dashboard</h3>
        <p className="text-white/70">{error}</p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex items-center space-x-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 hover:shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] px-4 py-2 text-white font-medium transition-all duration-200"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  
  const metricCards = [
    {
      title: 'Active Agents',
      value: stats.activeAgents,
      icon: Zap,
    },
    {
      title: 'Executions Today',
      value: stats.executionsToday,
      icon: Activity,
    },
    {
      title: 'Uptime',
      value: `${stats.uptimePercentage}%`,
      icon: Clock,
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto p-8 space-y-12">
      <header>
        <p className="text-sm text-white/70">Welcome back • {timeString}</p>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {metricCards.map(({ title, value, icon: Icon }) => (
          <div 
            key={title}
            className="bg-white/[0.03] backdrop-blur-xl rounded-lg border border-white/10 p-6 hover:bg-white/[0.05] hover:border-white/20 transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <Icon className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-5xl font-semibold text-white mb-2">{value}</div>
            <div className="text-sm text-white/60 uppercase tracking-wide">
              {title}
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MetricsChart data={stats.executionTrends} />
        </div>

        <div className="bg-white/[0.03] backdrop-blur-xl rounded-lg border border-white/10">
          <div className="border-b border-white/10 px-6 py-4">
            <h2 className="text-base font-medium text-white">Recent Activity</h2>
          </div>
          <div className="max-h-96 overflow-y-auto p-6">
            {stats.recentActivity.length === 0 ? (
              <p className="text-sm text-white/60">No executions recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {stats.recentActivity.map((activity) => {
                  const timestamp = new Date(activity.timestamp);
                  const timeAgo = getTimeAgo(timestamp);
                  return (
                    <div 
                      key={activity.id} 
                      className="py-2 px-3 hover:bg-white/5 rounded transition-colors duration-200 cursor-default"
                    >
                      <p className="text-sm text-white/70">
                        {activity.agentName} executed • <span className="text-white/50">{timeAgo}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}