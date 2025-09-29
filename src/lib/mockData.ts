/**
 * Mock Data Generation for AgentFlow Dashboard
 * Provides realistic fake data for metrics, charts, and activity feeds
 */

export interface MetricData {
  activeAgents: number;
  requestsToday: number;
  uptime: number;
  monthlyCost: number;
}

export interface ChartDataPoint {
  date: string;
  requests: number;
  day: string;
}

export interface AgentStatusData {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

export interface ActivityItem {
  id: string;
  type: 'deployment' | 'scaling' | 'error' | 'success' | 'warning';
  message: string;
  timestamp: Date;
  agent?: string;
  details?: string;
}

// Base values for realistic metric simulation
const BASE_METRICS = {
  activeAgents: 12,
  requestsToday: 24847,
  uptime: 99.94,
  monthlyCost: 849.75
};

// Generate realistic daily request patterns
export const generateRequestsData = (): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    
    // Weekend requests are typically 30-40% lower
    const baseRequests = isWeekend ? 15000 : 25000;
    const variance = Math.random() * 8000 - 4000; // ±4k variance
    const requests = Math.max(Math.round(baseRequests + variance), 5000);
    
    data.push({
      date: date.toISOString().split('T')[0],
      requests,
      day: dayName
    });
  }
  
  return data;
};

// Generate agent status distribution
export const generateAgentStatusData = (): AgentStatusData[] => {
  const statuses = [
    { name: 'Active', basePercentage: 70, color: '#10B981' },
    { name: 'Idle', basePercentage: 20, color: '#6B7280' },
    { name: 'Error', basePercentage: 5, color: '#EF4444' },
    { name: 'Deploying', basePercentage: 5, color: '#3B82F6' }
  ];

  return statuses.map(status => {
    // Add slight variance to percentages
    const variance = (Math.random() - 0.5) * 4; // ±2% variance
    const percentage = Math.max(Math.min(status.basePercentage + variance, 100), 0);
    const value = Math.round(percentage);
    
    return {
      ...status,
      percentage,
      value
    };
  });
};

// Generate realistic activity feed items
const ACTIVITY_TEMPLATES = [
  {
    type: 'deployment' as const,
    messages: [
      'Agent "{agent}" deployed successfully',
      'New version of "{agent}" is now live',
      '"{agent}" deployment completed in 45s'
    ]
  },
  {
    type: 'scaling' as const,
    messages: [
      '"{agent}" auto-scaled to 3 instances',
      'Scaling event: {agent} +2 instances',
      '"{agent}" scaled down to 1 instance'
    ]
  },
  {
    type: 'error' as const,
    messages: [
      'High error rate detected in "{agent}"',
      '"{agent}" health check failed',
      'Memory limit exceeded in "{agent}"'
    ]
  },
  {
    type: 'success' as const,
    messages: [
      '"{agent}" processed 1M+ requests',
      'Response time improved for "{agent}"',
      '"{agent}" achieved 99.9% uptime'
    ]
  },
  {
    type: 'warning' as const,
    messages: [
      'CPU usage high in "{agent}"',
      '"{agent}" approaching rate limits',
      'Slow response time in "{agent}"'
    ]
  }
];

const AGENT_NAMES = [
  'DataProcessor', 'ImageAnalyzer', 'ChatBot', 'RecommendationEngine',
  'SearchIndexer', 'EmailHandler', 'ReportGenerator', 'APIGateway',
  'UserValidator', 'PaymentProcessor', 'NotificationService', 'FileConverter'
];

export const generateActivityFeed = (count: number = 20): ActivityItem[] => {
  const activities: ActivityItem[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const template = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
    const agent = AGENT_NAMES[Math.floor(Math.random() * AGENT_NAMES.length)];
    const messageTemplate = template.messages[Math.floor(Math.random() * template.messages.length)];
    const message = messageTemplate.replace('{agent}', agent);
    
    // Generate timestamps going backwards from now
    const minutesAgo = Math.floor(Math.random() * 720) + (i * 5); // Last 12 hours
    const timestamp = new Date(now.getTime() - (minutesAgo * 60 * 1000));
    
    activities.push({
      id: `activity-${i}`,
      type: template.type,
      message,
      timestamp,
      agent,
      details: template.type === 'error' ? 'Click to view error logs' : undefined
    });
  }
  
  return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Simulate real-time metric updates
export const updateMetrics = (current: MetricData): MetricData => {
  return {
    // Active agents: slow changes between 8-15
    activeAgents: Math.max(8, Math.min(15, 
      current.activeAgents + (Math.random() > 0.95 ? (Math.random() > 0.5 ? 1 : -1) : 0)
    )),
    
    // Requests today: increments by 1-8 every update
    requestsToday: current.requestsToday + Math.floor(Math.random() * 8) + 1,
    
    // Uptime: stays very high with tiny fluctuations
    uptime: Math.max(99.8, Math.min(99.99, 
      current.uptime + (Math.random() - 0.5) * 0.02
    )),
    
    // Monthly cost: slowly increases
    monthlyCost: Math.max(847.20, Math.min(852.30, 
      current.monthlyCost + (Math.random() > 0.8 ? Math.random() * 0.15 : 0)
    ))
  };
};

// Add new activity items over time
export const addNewActivity = (currentFeed: ActivityItem[]): ActivityItem[] => {
  // Only add new activity 20% of the time
  if (Math.random() > 0.2) return currentFeed;
  
  const template = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
  const agent = AGENT_NAMES[Math.floor(Math.random() * AGENT_NAMES.length)];
  const messageTemplate = template.messages[Math.floor(Math.random() * template.messages.length)];
  const message = messageTemplate.replace('{agent}', agent);
  
  const newActivity: ActivityItem = {
    id: `activity-${Date.now()}`,
    type: template.type,
    message,
    timestamp: new Date(),
    agent,
    details: template.type === 'error' ? 'Click to view error logs' : undefined
  };
  
  // Add to front and keep only last 20 items
  return [newActivity, ...currentFeed].slice(0, 20);
};

// Export initial data
export const INITIAL_METRICS: MetricData = BASE_METRICS;
export const INITIAL_REQUESTS_DATA = generateRequestsData();
export const INITIAL_AGENT_STATUS = generateAgentStatusData();
export const INITIAL_ACTIVITY_FEED = generateActivityFeed();