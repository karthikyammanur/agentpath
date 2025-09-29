'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, CheckCircle2, AlertCircle, Clock, Zap } from 'lucide-react';
import { ActivityItem } from '@/lib/mockData';

interface RealTimeActivityFeedProps {
  activities: ActivityItem[];
  maxItems?: number;
  updateInterval?: number;
}

const RealTimeActivityFeed: React.FC<RealTimeActivityFeedProps> = ({
  activities,
  maxItems = 8,
  updateInterval = 5000
}) => {
  const [displayedActivities, setDisplayedActivities] = useState<ActivityItem[]>(
    activities.slice(0, maxItems)
  );

  useEffect(() => {
    setDisplayedActivities(activities.slice(0, maxItems));
  }, [activities, maxItems]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'deployment':
        return <Zap className="w-4 h-4" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4" />;
      case 'info':
        return <Activity className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getActivityColors = (type: string) => {
    switch (type) {
      case 'deployment':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-600',
          border: 'border-blue-200'
        };
      case 'success':
        return {
          bg: 'bg-green-100',
          text: 'text-green-600',
          border: 'border-green-200'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-600',
          border: 'border-yellow-200'
        };
      case 'error':
        return {
          bg: 'bg-red-100',
          text: 'text-red-600',
          border: 'border-red-200'
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-600',
          border: 'border-gray-200'
        };
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const time = timestamp;
    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)}m ago`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    } else {
      return `${Math.floor(diffInSeconds / 86400)}d ago`;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">Live</span>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {displayedActivities.map((activity, index) => {
              const colors = getActivityColors(activity.type);
              
              return (
                <motion.div
                  key={activity.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-start space-x-4 p-4 rounded-lg border hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className={`p-2 rounded-full ${colors.bg} ${colors.border} border`}>
                    <div className={colors.text}>
                      {getActivityIcon(activity.type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.message}
                        </p>
                        {activity.agent && (
                          <p className="text-sm text-gray-500 mt-1">
                            Agent: <span className="font-medium">{activity.agent}</span>
                          </p>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 whitespace-nowrap ml-2">
                        {formatTimeAgo(activity.timestamp)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        
        {activities.length > maxItems && (
          <motion.div 
            className="mt-4 pt-4 border-t border-gray-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
              View all {activities.length} activities →
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RealTimeActivityFeed;