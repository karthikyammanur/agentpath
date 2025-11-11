'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Activity, Clock } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="max-w-[1200px] mx-auto p-8 space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-white mb-2" style={{ letterSpacing: '-0.02em' }}>
          Analytics
        </h1>
        <p className="text-white/60 text-sm">
          Monitor your agent performance and usage metrics
        </p>
      </header>

      {/* Coming Soon State */}
      <div className="flex flex-col items-center justify-center py-20 space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-400/20 border border-blue-500/30 flex items-center justify-center">
          <BarChart3 className="w-10 h-10 text-blue-400" />
        </div>
        
        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold text-white">
            Analytics Dashboard Coming Soon
          </h3>
          <p className="text-white/60 max-w-md">
            Get detailed insights into your agent performance, usage patterns, and execution metrics.
          </p>
        </div>

        {/* Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl mt-8">
          <div className="bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/10 p-6 space-y-2">
            <TrendingUp className="w-8 h-8 text-green-400 mb-2" />
            <h4 className="text-white font-medium">Performance Metrics</h4>
            <p className="text-white/60 text-sm">
              Track response times, success rates, and throughput
            </p>
          </div>

          <div className="bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/10 p-6 space-y-2">
            <Activity className="w-8 h-8 text-blue-400 mb-2" />
            <h4 className="text-white font-medium">Usage Analytics</h4>
            <p className="text-white/60 text-sm">
              Monitor API calls, active users, and resource consumption
            </p>
          </div>

          <div className="bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/10 p-6 space-y-2">
            <Clock className="w-8 h-8 text-purple-400 mb-2" />
            <h4 className="text-white font-medium">Historical Data</h4>
            <p className="text-white/60 text-sm">
              View trends over time and compare agent performance
            </p>
          </div>
        </div>

        <div className="mt-8">
          <div className="px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm">
            Available in the next release
          </div>
        </div>
      </div>
    </div>
  );
}
