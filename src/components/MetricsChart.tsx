'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

import { TrendItem } from '@/lib/api/dashboard';

interface MetricsChartProps {
  data: TrendItem[];
}

// Custom tooltip for line chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-black/90 backdrop-blur border border-white/20 rounded-lg shadow-lg p-3">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-sm text-white/70">
          <span className="inline-block w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
          Requests: <span className="font-semibold text-blue-400">
            {data.value.toLocaleString()}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

const MetricsChart: React.FC<MetricsChartProps> = ({ data }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/10 p-6"
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white mb-1">Execution Volume</h3>
        <p className="text-sm text-white/60">Requests processed per day over the last week.</p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-white/60">
          No execution data available yet.
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" strokeOpacity={0.8} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: 'rgba(255, 255, 255, 0.6)' }} 
                tickLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} 
                axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} 
              />
              <YAxis 
                tick={{ fontSize: 12, fill: 'rgba(255, 255, 255, 0.6)' }} 
                tickLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} 
                axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="requests"
                stroke="url(#blueGradient)"
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, stroke: 'rgba(255, 255, 255, 0.2)', r: 4 }}
                activeDot={{ r: 6, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
                animationDuration={800}
              />
              <defs>
                <linearGradient id="blueGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
};

export default MetricsChart;