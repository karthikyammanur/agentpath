export interface Agent {
  id: string;
  name: string;
  displayName: string;
  description: string;
  status: AgentStatus;
  templateId?: string;
  templateName?: string;
  createdAt: string;
  lastDeployed: string;
  lastActivity: string;
  version: string;
  
  // Performance Metrics
  metrics: {
    requestsToday: number;
    requestsTotal: number;
    uptime: number; // percentage
    responseTime: number; // ms
    errorRate: number; // percentage
    successRate: number; // percentage
  };
  
  // Resource Usage
  resources: {
    cpu: number; // percentage
    memory: number; // percentage
    storage: number; // MB
    bandwidth: number; // MB/day
  };
  
  // Configuration
  configuration: {
    environment: 'production' | 'staging' | 'development';
    region: string;
    instanceType: string;
    autoScale: boolean;
    minInstances: number;
    maxInstances: number;
  };
  
  // Environment Variables
  environmentVariables: Record<string, string>;
  
  // Deployment History
  deploymentHistory: DeploymentEvent[];
  
  // Logs
  logs: LogEntry[];
  
  // Health Check
  healthCheck: {
    status: 'healthy' | 'unhealthy' | 'degraded';
    lastCheck: string;
    endpoint: string;
  };
}

export type AgentStatus = 'running' | 'stopped' | 'error' | 'starting' | 'stopping' | 'deploying';

export interface DeploymentEvent {
  id: string;
  version: string;
  status: 'success' | 'failed' | 'in_progress';
  timestamp: string;
  duration: number; // seconds
  deployedBy: string;
  changes: string[];
  rollback?: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source: string;
  metadata?: Record<string, any>;
}

// Utility functions
export const getStatusColor = (status: AgentStatus): string => {
  switch (status) {
    case 'running':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'stopped':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'error':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'starting':
    case 'deploying':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'stopping':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getStatusIndicator = (status: AgentStatus): string => {
  switch (status) {
    case 'running':
      return '🟢';
    case 'stopped':
      return '🔴';
    case 'error':
      return '🟡';
    case 'starting':
    case 'deploying':
      return '🔵';
    case 'stopping':
      return '⚫';
    default:
      return '⚪';
  }
};

export const formatUptime = (uptime: number): string => {
  if (uptime >= 99.9) return '99.9%';
  return `${uptime.toFixed(1)}%`;
};

export const formatResponseTime = (ms: number): string => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

// Mock deployed agents
export const agents: Agent[] = [
  {
    id: 'agent-001',
    name: 'customer-support-bot',
    displayName: 'Customer Support Bot',
    description: 'AI-powered customer service agent handling inquiries 24/7',
    status: 'running',
    templateId: 'support-bot-pro',
    templateName: 'Support Bot Pro',
    createdAt: '2025-09-15T10:30:00Z',
    lastDeployed: '2025-09-28T09:15:00Z',
    lastActivity: '2025-09-28T14:32:00Z',
    version: '2.1.3',
    metrics: {
      requestsToday: 1247,
      requestsTotal: 45623,
      uptime: 99.8,
      responseTime: 340,
      errorRate: 0.2,
      successRate: 99.8
    },
    resources: {
      cpu: 23,
      memory: 67,
      storage: 2048,
      bandwidth: 15600
    },
    configuration: {
      environment: 'production',
      region: 'us-east-1',
      instanceType: 'c5.large',
      autoScale: true,
      minInstances: 2,
      maxInstances: 10
    },
    environmentVariables: {
      'OPENAI_API_KEY': '*********************',
      'MAX_CONVERSATIONS': '1000',
      'RESPONSE_TIMEOUT': '30000',
      'ESCALATION_THRESHOLD': '0.7'
    },
    deploymentHistory: [
      {
        id: 'dep-001',
        version: '2.1.3',
        status: 'success',
        timestamp: '2025-09-28T09:15:00Z',
        duration: 180,
        deployedBy: 'sarah.wilson@company.com',
        changes: ['Updated conversation memory', 'Improved escalation logic', 'Fixed timeout issues']
      },
      {
        id: 'dep-002',
        version: '2.1.2',
        status: 'success',
        timestamp: '2025-09-26T14:22:00Z',
        duration: 165,
        deployedBy: 'mike.johnson@company.com',
        changes: ['Added new language support', 'Performance optimizations']
      }
    ],
    logs: [
      {
        id: 'log-001',
        timestamp: '2025-09-28T14:32:15Z',
        level: 'info',
        message: 'Conversation completed successfully - Customer ID: 12847',
        source: 'conversation-handler'
      },
      {
        id: 'log-002',
        timestamp: '2025-09-28T14:31:48Z',
        level: 'info',
        message: 'New conversation started - Session ID: sess_9834',
        source: 'session-manager'
      },
      {
        id: 'log-003',
        timestamp: '2025-09-28T14:29:12Z',
        level: 'warn',
        message: 'High response time detected: 850ms',
        source: 'performance-monitor'
      }
    ],
    healthCheck: {
      status: 'healthy',
      lastCheck: '2025-09-28T14:30:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-002',
    name: 'content-writer-v2',
    displayName: 'Content Writer v2',
    description: 'Advanced blog and content generation system with SEO optimization',
    status: 'running',
    templateId: 'blog-writer-ai',
    templateName: 'Blog Writer AI',
    createdAt: '2025-09-20T16:45:00Z',
    lastDeployed: '2025-09-27T11:30:00Z',
    lastActivity: '2025-09-28T14:28:00Z',
    version: '1.4.7',
    metrics: {
      requestsToday: 89,
      requestsTotal: 2567,
      uptime: 99.2,
      responseTime: 2340,
      errorRate: 0.8,
      successRate: 99.2
    },
    resources: {
      cpu: 45,
      memory: 78,
      storage: 4096,
      bandwidth: 8900
    },
    configuration: {
      environment: 'production',
      region: 'us-west-2',
      instanceType: 'c5.xlarge',
      autoScale: true,
      minInstances: 1,
      maxInstances: 5
    },
    environmentVariables: {
      'OPENAI_API_KEY': '*********************',
      'SEO_API_KEY': '*********************',
      'MAX_CONTENT_LENGTH': '5000',
      'BRAND_VOICE_PROFILE': 'professional-tech'
    },
    deploymentHistory: [
      {
        id: 'dep-003',
        version: '1.4.7',
        status: 'success',
        timestamp: '2025-09-27T11:30:00Z',
        duration: 220,
        deployedBy: 'emma.davis@company.com',
        changes: ['Enhanced SEO optimization', 'Added new content templates', 'Improved error handling']
      }
    ],
    logs: [
      {
        id: 'log-004',
        timestamp: '2025-09-28T14:28:33Z',
        level: 'info',
        message: 'Blog post generated successfully - 2,340 words',
        source: 'content-generator'
      },
      {
        id: 'log-005',
        timestamp: '2025-09-28T14:25:12Z',
        level: 'info',
        message: 'SEO analysis completed - Score: 92/100',
        source: 'seo-analyzer'
      }
    ],
    healthCheck: {
      status: 'healthy',
      lastCheck: '2025-09-28T14:25:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-003',
    name: 'data-analyzer-prod',
    displayName: 'Data Analyzer (Production)',
    description: 'Real-time business intelligence and report generation',
    status: 'error',
    templateId: 'report-generator-pro',
    templateName: 'Report Generator Pro',
    createdAt: '2025-09-12T08:20:00Z',
    lastDeployed: '2025-09-28T13:45:00Z',
    lastActivity: '2025-09-28T14:12:00Z',
    version: '3.2.1',
    metrics: {
      requestsToday: 23,
      requestsTotal: 8934,
      uptime: 87.3,
      responseTime: 1890,
      errorRate: 12.7,
      successRate: 87.3
    },
    resources: {
      cpu: 89,
      memory: 94,
      storage: 8192,
      bandwidth: 25400
    },
    configuration: {
      environment: 'production',
      region: 'eu-west-1',
      instanceType: 'c5.2xlarge',
      autoScale: false,
      minInstances: 3,
      maxInstances: 3
    },
    environmentVariables: {
      'DATABASE_URL': '*********************',
      'REDIS_URL': '*********************',
      'MAX_QUERY_TIME': '30000',
      'CACHE_TTL': '3600'
    },
    deploymentHistory: [
      {
        id: 'dep-004',
        version: '3.2.1',
        status: 'failed',
        timestamp: '2025-09-28T13:45:00Z',
        duration: 45,
        deployedBy: 'alex.chen@company.com',
        changes: ['Database connection optimization', 'Memory leak fix attempt']
      }
    ],
    logs: [
      {
        id: 'log-006',
        timestamp: '2025-09-28T14:12:45Z',
        level: 'error',
        message: 'Database connection timeout - Retrying in 30s',
        source: 'database-connector'
      },
      {
        id: 'log-007',
        timestamp: '2025-09-28T14:11:23Z',
        level: 'error',
        message: 'Memory usage critical: 94% - GC triggered',
        source: 'memory-monitor'
      }
    ],
    healthCheck: {
      status: 'unhealthy',
      lastCheck: '2025-09-28T14:10:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-004',
    name: 'social-media-manager',
    displayName: 'Social Media Manager',
    description: 'Multi-platform social content creation and scheduling',
    status: 'running',
    templateId: 'social-media-manager',
    templateName: 'Social Media Manager',
    createdAt: '2025-09-18T12:10:00Z',
    lastDeployed: '2025-09-25T16:20:00Z',
    lastActivity: '2025-09-28T14:35:00Z',
    version: '1.8.3',
    metrics: {
      requestsToday: 156,
      requestsTotal: 4892,
      uptime: 98.7,
      responseTime: 890,
      errorRate: 1.3,
      successRate: 98.7
    },
    resources: {
      cpu: 18,
      memory: 42,
      storage: 1536,
      bandwidth: 7200
    },
    configuration: {
      environment: 'production',
      region: 'us-central-1',
      instanceType: 'c5.medium',
      autoScale: true,
      minInstances: 1,
      maxInstances: 4
    },
    environmentVariables: {
      'TWITTER_API_KEY': '*********************',
      'LINKEDIN_API_KEY': '*********************',
      'INSTAGRAM_API_KEY': '*********************',
      'POSTING_SCHEDULE': '{"twitter": "9,13,17", "linkedin": "8,12,17"}'
    },
    deploymentHistory: [
      {
        id: 'dep-005',
        version: '1.8.3',
        status: 'success',
        timestamp: '2025-09-25T16:20:00Z',
        duration: 135,
        deployedBy: 'lisa.park@company.com',
        changes: ['Instagram integration updates', 'New hashtag generation', 'Scheduling improvements']
      }
    ],
    logs: [
      {
        id: 'log-008',
        timestamp: '2025-09-28T14:35:22Z',
        level: 'info',
        message: 'Social post scheduled successfully - Twitter, LinkedIn',
        source: 'scheduler'
      },
      {
        id: 'log-009',
        timestamp: '2025-09-28T14:33:15Z',
        level: 'info',
        message: 'Content generated: Tech Innovation Post',
        source: 'content-generator'
      }
    ],
    healthCheck: {
      status: 'healthy',
      lastCheck: '2025-09-28T14:30:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-005',
    name: 'code-reviewer-dev',
    displayName: 'Code Reviewer (Dev)',
    description: 'Automated code review and quality analysis for development team',
    status: 'starting',
    templateId: 'code-reviewer-ai',
    templateName: 'Code Reviewer AI',
    createdAt: '2025-09-28T14:00:00Z',
    lastDeployed: '2025-09-28T14:30:00Z',
    lastActivity: '2025-09-28T14:30:00Z',
    version: '1.0.0',
    metrics: {
      requestsToday: 0,
      requestsTotal: 0,
      uptime: 0,
      responseTime: 0,
      errorRate: 0,
      successRate: 0
    },
    resources: {
      cpu: 5,
      memory: 15,
      storage: 512,
      bandwidth: 0
    },
    configuration: {
      environment: 'development',
      region: 'us-east-1',
      instanceType: 'c5.small',
      autoScale: false,
      minInstances: 1,
      maxInstances: 1
    },
    environmentVariables: {
      'GITHUB_TOKEN': '*********************',
      'REVIEW_RULES': '{"max_function_length": 50, "require_tests": true}',
      'PROGRAMMING_LANGUAGES': 'javascript,typescript,python'
    },
    deploymentHistory: [
      {
        id: 'dep-006',
        version: '1.0.0',
        status: 'in_progress',
        timestamp: '2025-09-28T14:30:00Z',
        duration: 0,
        deployedBy: 'tom.wilson@company.com',
        changes: ['Initial deployment', 'Basic configuration setup']
      }
    ],
    logs: [
      {
        id: 'log-010',
        timestamp: '2025-09-28T14:30:45Z',
        level: 'info',
        message: 'Container starting up...',
        source: 'container-runtime'
      },
      {
        id: 'log-011',
        timestamp: '2025-09-28T14:30:30Z',
        level: 'info',
        message: 'Deployment initiated',
        source: 'deployment-manager'
      }
    ],
    healthCheck: {
      status: 'degraded',
      lastCheck: '2025-09-28T14:30:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-006',
    name: 'lead-qualifier-staging',
    displayName: 'Lead Qualifier (Staging)',
    description: 'Sales lead scoring and qualification system - staging environment',
    status: 'stopped',
    templateId: 'lead-qualifier-ai',
    templateName: 'Lead Qualifier AI',
    createdAt: '2025-09-22T09:15:00Z',
    lastDeployed: '2025-09-27T10:45:00Z',
    lastActivity: '2025-09-28T08:15:00Z',
    version: '2.3.0',
    metrics: {
      requestsToday: 0,
      requestsTotal: 1456,
      uptime: 0,
      responseTime: 0,
      errorRate: 0,
      successRate: 96.8
    },
    resources: {
      cpu: 0,
      memory: 0,
      storage: 1024,
      bandwidth: 0
    },
    configuration: {
      environment: 'staging',
      region: 'us-west-1',
      instanceType: 'c5.medium',
      autoScale: false,
      minInstances: 1,
      maxInstances: 2
    },
    environmentVariables: {
      'CRM_API_KEY': '*********************',
      'SCORING_CRITERIA': '{"company_size": 0.3, "budget": 0.4}',
      'QUALIFICATION_THRESHOLD': '75'
    },
    deploymentHistory: [
      {
        id: 'dep-007',
        version: '2.3.0',
        status: 'success',
        timestamp: '2025-09-27T10:45:00Z',
        duration: 195,
        deployedBy: 'anna.garcia@company.com',
        changes: ['Updated scoring algorithm', 'CRM integration improvements']
      }
    ],
    logs: [
      {
        id: 'log-012',
        timestamp: '2025-09-28T08:15:30Z',
        level: 'info',
        message: 'Agent stopped by user request',
        source: 'lifecycle-manager'
      }
    ],
    healthCheck: {
      status: 'unhealthy',
      lastCheck: '2025-09-28T08:15:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-007',
    name: 'faq-assistant-eu',
    displayName: 'FAQ Assistant (EU)',
    description: 'European region FAQ bot with multilingual support',
    status: 'running',
    templateId: 'faq-assistant',
    templateName: 'FAQ Assistant',
    createdAt: '2025-09-10T14:30:00Z',
    lastDeployed: '2025-09-26T08:20:00Z',
    lastActivity: '2025-09-28T14:31:00Z',
    version: '1.3.4',
    metrics: {
      requestsToday: 678,
      requestsTotal: 18945,
      uptime: 99.9,
      responseTime: 245,
      errorRate: 0.1,
      successRate: 99.9
    },
    resources: {
      cpu: 12,
      memory: 38,
      storage: 768,
      bandwidth: 4800
    },
    configuration: {
      environment: 'production',
      region: 'eu-central-1',
      instanceType: 'c5.small',
      autoScale: true,
      minInstances: 2,
      maxInstances: 6
    },
    environmentVariables: {
      'KNOWLEDGE_BASE_URL': 'https://kb.company.com/eu/api',
      'SUPPORTED_LANGUAGES': 'en,de,fr,es,it',
      'FALLBACK_MESSAGE': 'Bitte kontaktieren Sie unser Support-Team'
    },
    deploymentHistory: [
      {
        id: 'dep-008',
        version: '1.3.4',
        status: 'success',
        timestamp: '2025-09-26T08:20:00Z',
        duration: 155,
        deployedBy: 'hans.mueller@company.com',
        changes: ['Added Italian language support', 'Improved German responses', 'Performance optimizations']
      }
    ],
    logs: [
      {
        id: 'log-013',
        timestamp: '2025-09-28T14:31:18Z',
        level: 'info',
        message: 'FAQ response served - Language: German',
        source: 'faq-handler'
      },
      {
        id: 'log-014',
        timestamp: '2025-09-28T14:30:52Z',
        level: 'info',
        message: 'Knowledge base updated - 15 new articles',
        source: 'kb-sync'
      }
    ],
    healthCheck: {
      status: 'healthy',
      lastCheck: '2025-09-28T14:30:00Z',
      endpoint: '/health'
    }
  },
  {
    id: 'agent-008',
    name: 'email-composer-marketing',
    displayName: 'Email Composer (Marketing)',
    description: 'Personalized email campaign generator for marketing team',
    status: 'running',
    templateId: 'email-composer-ai',
    templateName: 'Email Composer AI',
    createdAt: '2025-09-16T11:40:00Z',
    lastDeployed: '2025-09-24T15:10:00Z',
    lastActivity: '2025-09-28T14:29:00Z',
    version: '1.7.5',
    metrics: {
      requestsToday: 43,
      requestsTotal: 1789,
      uptime: 97.8,
      responseTime: 1240,
      errorRate: 2.2,
      successRate: 97.8
    },
    resources: {
      cpu: 28,
      memory: 51,
      storage: 2048,
      bandwidth: 5600
    },
    configuration: {
      environment: 'production',
      region: 'us-east-1',
      instanceType: 'c5.large',
      autoScale: true,
      minInstances: 1,
      maxInstances: 3
    },
    environmentVariables: {
      'SENDGRID_API_KEY': '*********************',
      'SENDER_PROFILE': '{"name": "Sarah from Marketing", "voice": "friendly"}',
      'PERSONALIZATION_FIELDS': 'name,company,role,industry'
    },
    deploymentHistory: [
      {
        id: 'dep-009',
        version: '1.7.5',
        status: 'success',
        timestamp: '2025-09-24T15:10:00Z',
        duration: 170,
        deployedBy: 'sarah.martinez@company.com',
        changes: ['Enhanced personalization', 'A/B testing improvements', 'Template updates']
      }
    ],
    logs: [
      {
        id: 'log-015',
        timestamp: '2025-09-28T14:29:35Z',
        level: 'info',
        message: 'Email campaign generated - 250 recipients',
        source: 'campaign-generator'
      },
      {
        id: 'log-016',
        timestamp: '2025-09-28T14:27:12Z',
        level: 'info',
        message: 'Personalization complete - Success rate: 98%',
        source: 'personalization-engine'
      }
    ],
    healthCheck: {
      status: 'healthy',
      lastCheck: '2025-09-28T14:25:00Z',
      endpoint: '/health'
    }
  }
];

// Utility functions for filtering and searching
export const getAgentsByStatus = (status: AgentStatus): Agent[] => {
  return agents.filter(agent => agent.status === status);
};

export const searchAgents = (query: string): Agent[] => {
  const searchTerm = query.toLowerCase();
  return agents.filter(agent => 
    agent.name.toLowerCase().includes(searchTerm) ||
    agent.displayName.toLowerCase().includes(searchTerm) ||
    agent.description.toLowerCase().includes(searchTerm)
  );
};

export const getRunningAgents = (): Agent[] => {
  return agents.filter(agent => agent.status === 'running');
};

export const getTotalRequests = (): number => {
  return agents.reduce((total, agent) => total + agent.metrics.requestsToday, 0);
};

export const getAverageUptime = (): number => {
  const runningAgents = agents.filter(agent => agent.status === 'running');
  if (runningAgents.length === 0) return 0;
  
  const totalUptime = runningAgents.reduce((total, agent) => total + agent.metrics.uptime, 0);
  return totalUptime / runningAgents.length;
};