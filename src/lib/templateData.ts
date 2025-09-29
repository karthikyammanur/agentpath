export interface Template {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  category: TemplateCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  setupTime: string;
  icon: string;
  image?: string;
  tags: string[];
  deployments: number;
  rating: number;
  featured: boolean;
  trending: boolean;
  newest: boolean;
  useCases: string[];
  environmentVariables: EnvironmentVariable[];
  sampleConversations: SampleConversation[];
  deploymentInstructions: string[];
  author: string;
  lastUpdated: string;
  version: string;
}

export interface EnvironmentVariable {
  name: string;
  description: string;
  required: boolean;
  defaultValue?: string;
  example?: string;
}

export interface SampleConversation {
  title: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export type TemplateCategory = 
  | 'Customer Service'
  | 'Content Creation'
  | 'Data Analysis'
  | 'Development'
  | 'Sales & Marketing';

export const templateCategories: TemplateCategory[] = [
  'Customer Service',
  'Content Creation', 
  'Data Analysis',
  'Development',
  'Sales & Marketing'
];

export const templates: Template[] = [
  // Customer Service Templates
  {
    id: 'support-bot-pro',
    name: 'Support Bot Pro',
    description: 'Advanced AI customer support agent with multilingual capabilities and CRM integration',
    longDescription: 'A sophisticated customer support bot that handles complex inquiries, escalates appropriately, and integrates seamlessly with your existing CRM systems. Features natural language understanding, sentiment analysis, and automatic ticket creation.',
    category: 'Customer Service',
    difficulty: 'Intermediate',
    setupTime: '15 minutes',
    icon: '🎧',
    tags: ['Customer Support', 'Multilingual', 'CRM Integration', 'Escalation'],
    deployments: 2847,
    rating: 4.8,
    featured: true,
    trending: true,
    newest: false,
    useCases: [
      'Handle customer inquiries 24/7',
      'Reduce support ticket volume by 60%',
      'Provide instant responses in multiple languages',
      'Automatically escalate complex issues to human agents'
    ],
    environmentVariables: [
      {
        name: 'CRM_API_KEY',
        description: 'API key for your CRM system integration',
        required: true,
        example: 'crm_key_abc123...'
      },
      {
        name: 'SUPPORTED_LANGUAGES',
        description: 'Comma-separated list of supported language codes',
        required: false,
        defaultValue: 'en,es,fr,de',
        example: 'en,es,fr,de,ja,zh'
      },
      {
        name: 'ESCALATION_THRESHOLD',
        description: 'Confidence threshold for escalating to human agents',
        required: false,
        defaultValue: '0.7',
        example: '0.8'
      }
    ],
    sampleConversations: [
      {
        title: 'Product Return Request',
        messages: [
          { role: 'user', content: 'I want to return a product I bought last week. The item number is ABC123.' },
          { role: 'assistant', content: 'I\'d be happy to help you with your return for item ABC123. Let me look up your order details. I can see you purchased this on [date]. Since it\'s within our 30-day return window, you\'re eligible for a full refund. Would you like me to generate a return label and schedule a pickup?' }
        ]
      },
      {
        title: 'Technical Support',
        messages: [
          { role: 'user', content: 'My app keeps crashing when I try to upload files.' },
          { role: 'assistant', content: 'I\'m sorry to hear about the app crashes. Let me help troubleshoot this issue. First, could you tell me: 1) What type of files are you trying to upload? 2) What device and operating system are you using? 3) When did this issue start occurring?' }
        ]
      }
    ],
    deploymentInstructions: [
      'Configure your CRM API credentials in the environment variables',
      'Set up supported languages and escalation thresholds',
      'Test the integration with sample customer inquiries',
      'Configure escalation workflows to your support team',
      'Deploy to production and monitor initial interactions'
    ],
    author: 'AgentFlow Team',
    lastUpdated: '2025-09-20',
    version: '2.1.0'
  },
  {
    id: 'faq-assistant',
    name: 'FAQ Assistant',
    description: 'Intelligent FAQ bot that learns from your knowledge base and provides instant answers',
    longDescription: 'Transform your static FAQ pages into an intelligent, conversational assistant. This template automatically ingests your knowledge base and provides contextual answers with source citations.',
    category: 'Customer Service',
    difficulty: 'Beginner',
    setupTime: '10 minutes',
    icon: '❓',
    tags: ['FAQ', 'Knowledge Base', 'Quick Setup', 'Self-Service'],
    deployments: 1923,
    rating: 4.6,
    featured: false,
    trending: false,
    newest: true,
    useCases: [
      'Reduce repetitive support queries',
      'Provide instant answers from your knowledge base',
      'Guide customers to relevant documentation',
      'Collect analytics on common questions'
    ],
    environmentVariables: [
      {
        name: 'KNOWLEDGE_BASE_URL',
        description: 'URL to your knowledge base or FAQ content',
        required: true,
        example: 'https://help.yourcompany.com/api/articles'
      },
      {
        name: 'FALLBACK_MESSAGE',
        description: 'Message shown when no answer is found',
        required: false,
        defaultValue: 'I couldn\'t find an answer. Let me connect you with a human agent.',
        example: 'Please contact our support team for further assistance.'
      }
    ],
    sampleConversations: [
      {
        title: 'Billing Question',
        messages: [
          { role: 'user', content: 'How do I update my billing information?' },
          { role: 'assistant', content: 'You can update your billing information by going to Account Settings > Billing > Payment Methods. From there, you can add a new payment method or edit existing ones. The changes will take effect on your next billing cycle. Source: Account Management Guide' }
        ]
      }
    ],
    deploymentInstructions: [
      'Provide your knowledge base URL or upload FAQ content',
      'Customize the fallback message for unknown questions',
      'Test with common customer questions',
      'Deploy and monitor question patterns',
      'Regularly update knowledge base content'
    ],
    author: 'Community',
    lastUpdated: '2025-09-25',
    version: '1.3.2'
  },
  {
    id: 'ticket-router',
    name: 'Smart Ticket Router',
    description: 'AI-powered ticket classification and routing system for efficient support workflows',
    longDescription: 'Automatically classify and route support tickets to the right teams based on content analysis, urgency detection, and custom business rules. Reduces response times and improves customer satisfaction.',
    category: 'Customer Service',
    difficulty: 'Advanced',
    setupTime: '30 minutes',
    icon: '🎯',
    tags: ['Ticket Management', 'Classification', 'Routing', 'Workflow Automation'],
    deployments: 856,
    rating: 4.9,
    featured: true,
    trending: false,
    newest: false,
    useCases: [
      'Automatically route tickets to specialized teams',
      'Detect urgent issues and prioritize accordingly',
      'Reduce manual ticket triage time by 80%',
      'Ensure SLA compliance with intelligent routing'
    ],
    environmentVariables: [
      {
        name: 'HELPDESK_API_KEY',
        description: 'API key for your helpdesk system (Zendesk, Freshdesk, etc.)',
        required: true,
        example: 'zd_key_abc123...'
      },
      {
        name: 'ROUTING_RULES',
        description: 'JSON configuration for custom routing rules',
        required: true,
        example: '{"billing": "billing-team", "technical": "engineering-team"}'
      },
      {
        name: 'URGENCY_KEYWORDS',
        description: 'Comma-separated keywords that indicate urgent tickets',
        required: false,
        defaultValue: 'urgent,critical,down,outage,emergency',
        example: 'urgent,critical,broken,not working,emergency'
      }
    ],
    sampleConversations: [
      {
        title: 'Ticket Classification',
        messages: [
          { role: 'user', content: 'System Analysis: "Customer reports login issues with mobile app. Error message: Authentication failed. Affecting multiple users since 2 hours ago."' },
          { role: 'assistant', content: 'Classification: TECHNICAL - HIGH PRIORITY\nRoute to: Engineering Team\nReason: Authentication system issue affecting multiple users\nEstimated Resolution Time: 2-4 hours\nAuto-assigned to on-call engineer\nSLA: 2 hour response time activated' }
        ]
      }
    ],
    deploymentInstructions: [
      'Connect your helpdesk system API',
      'Configure routing rules for your team structure',
      'Set up urgency detection keywords',
      'Test classification with sample tickets',
      'Monitor routing accuracy and adjust rules as needed'
    ],
    author: 'Enterprise Solutions',
    lastUpdated: '2025-09-18',
    version: '3.0.1'
  },

  // Content Creation Templates
  {
    id: 'blog-writer-ai',
    name: 'Blog Writer AI',
    description: 'Professional blog content generator with SEO optimization and brand voice consistency',
    longDescription: 'Create high-quality, SEO-optimized blog posts that match your brand voice. Includes research capabilities, outline generation, and content optimization based on target keywords and audience analysis.',
    category: 'Content Creation',
    difficulty: 'Intermediate',
    setupTime: '20 minutes',
    icon: '✍️',
    tags: ['Blog Writing', 'SEO', 'Content Marketing', 'Brand Voice'],
    deployments: 3241,
    rating: 4.7,
    featured: true,
    trending: true,
    newest: false,
    useCases: [
      'Generate 2000+ word blog posts in minutes',
      'Maintain consistent brand voice across content',
      'Optimize content for search engines',
      'Research and incorporate trending topics'
    ],
    environmentVariables: [
      {
        name: 'BRAND_VOICE_PROFILE',
        description: 'Description of your brand\'s writing style and tone',
        required: true,
        example: 'Professional yet approachable, technical but accessible, with occasional humor'
      },
      {
        name: 'TARGET_AUDIENCE',
        description: 'Description of your target audience',
        required: true,
        example: 'B2B software developers and technical decision makers'
      },
      {
        name: 'SEO_KEYWORDS',
        description: 'Primary and secondary keywords for SEO optimization',
        required: false,
        example: 'AI development, machine learning, automation tools'
      }
    ],
    sampleConversations: [
      {
        title: 'Blog Post Generation',
        messages: [
          { role: 'user', content: 'Write a blog post about "The Future of AI in Software Development" targeting developers and CTOs. Include current trends and practical applications.' },
          { role: 'assistant', content: 'I\'ll create a comprehensive blog post on "The Future of AI in Software Development." Here\'s the structure:\n\n# The Future of AI in Software Development: Transforming How We Build Tomorrow\n\n## Introduction\nThe software development landscape is experiencing a seismic shift as artificial intelligence moves from experimental tool to essential workflow component...\n\n[Full optimized blog post with SEO headings, keyword integration, and brand-consistent tone]' }
        ]
      }
    ],
    deploymentInstructions: [
      'Define your brand voice profile and target audience',
      'Set up SEO keywords and content guidelines',
      'Test with sample blog topics',
      'Configure content review workflow',
      'Monitor content performance and engagement metrics'
    ],
    author: 'Content Pro',
    lastUpdated: '2025-09-22',
    version: '2.4.0'
  },
  {
    id: 'social-media-manager',
    name: 'Social Media Manager',
    description: 'Multi-platform social media content creator with scheduling and engagement tracking',
    longDescription: 'Automate your social media presence across platforms. Creates platform-specific content, suggests optimal posting times, and tracks engagement metrics to improve performance.',
    category: 'Content Creation',
    difficulty: 'Beginner',
    setupTime: '15 minutes',
    icon: '📱',
    tags: ['Social Media', 'Multi-platform', 'Scheduling', 'Engagement'],
    deployments: 4123,
    rating: 4.5,
    featured: false,
    trending: true,
    newest: false,
    useCases: [
      'Create platform-specific content automatically',
      'Schedule posts for optimal engagement times',
      'Generate trending hashtags and captions',
      'Track performance across multiple platforms'
    ],
    environmentVariables: [
      {
        name: 'SOCIAL_PLATFORMS',
        description: 'Comma-separated list of platforms to manage',
        required: true,
        example: 'twitter,linkedin,instagram,facebook'
      },
      {
        name: 'BRAND_HASHTAGS',
        description: 'Brand-specific hashtags to include',
        required: false,
        defaultValue: '#YourBrand',
        example: '#AgentFlow,#AIAutomation,#Innovation'
      },
      {
        name: 'POSTING_SCHEDULE',
        description: 'Optimal posting times for each platform',
        required: false,
        example: '{"twitter": "9,13,17", "linkedin": "8,12,17"}'
      }
    ],
    sampleConversations: [
      {
        title: 'Multi-Platform Content Creation',
        messages: [
          { role: 'user', content: 'Create social media posts about our new AI feature launch for Twitter, LinkedIn, and Instagram.' },
          { role: 'assistant', content: '🐦 **Twitter Post:**\n🚀 Excited to announce our new AI feature! Now you can automate complex workflows with just a few clicks. The future of productivity is here. #AIInnovation #Automation #TechLaunch\n\n💼 **LinkedIn Post:**\nWe\'re thrilled to introduce our latest AI-powered feature that revolutionizes workflow automation. This advancement represents months of research and development...\n\n📸 **Instagram Post:**\n✨ The future is here! ✨ Our new AI feature makes work feel like magic. Swipe to see how it transforms your daily tasks ➡️ #Innovation #AI #WorkSmarter' }
        ]
      }
    ],
    deploymentInstructions: [
      'Connect your social media platform APIs',
      'Configure brand hashtags and messaging guidelines',
      'Set up optimal posting schedules',
      'Test content generation for each platform',
      'Monitor engagement and adjust strategy'
    ],
    author: 'Marketing Automation',
    lastUpdated: '2025-09-26',
    version: '1.8.3'
  },

  // Data Analysis Templates
  {
    id: 'report-generator-pro',
    name: 'Report Generator Pro',
    description: 'Automated business report creation with data visualization and insights extraction',
    longDescription: 'Transform raw data into professional business reports with automated analysis, trend identification, and actionable insights. Supports multiple data sources and customizable report templates.',
    category: 'Data Analysis',
    difficulty: 'Advanced',
    setupTime: '25 minutes',
    icon: '📊',
    tags: ['Business Intelligence', 'Data Visualization', 'Automated Reports', 'Analytics'],
    deployments: 1456,
    rating: 4.8,
    featured: true,
    trending: false,
    newest: false,
    useCases: [
      'Generate weekly/monthly business reports automatically',
      'Extract insights from multiple data sources',
      'Create executive dashboards and summaries',
      'Identify trends and anomalies in business data'
    ],
    environmentVariables: [
      {
        name: 'DATA_SOURCE_URLS',
        description: 'URLs to your data sources (APIs, databases, etc.)',
        required: true,
        example: 'https://api.analytics.com/data,https://db.company.com/metrics'
      },
      {
        name: 'REPORT_TEMPLATE',
        description: 'Report template configuration in JSON format',
        required: true,
        example: '{"sections": ["executive_summary", "metrics", "trends", "recommendations"]}'
      },
      {
        name: 'CHART_PREFERENCES',
        description: 'Preferred chart types for different data visualizations',
        required: false,
        defaultValue: 'bar,line,pie,table',
        example: 'bar,line,scatter,heatmap'
      }
    ],
    sampleConversations: [
      {
        title: 'Monthly Report Generation',
        messages: [
          { role: 'user', content: 'Generate the monthly performance report for September 2025 including sales, user engagement, and revenue metrics.' },
          { role: 'assistant', content: '📈 **September 2025 Performance Report**\n\n## Executive Summary\nSeptember showed strong performance with 23% MoM growth in revenue and 18% increase in active users...\n\n## Key Metrics\n- Revenue: $847K (+23% MoM)\n- Active Users: 12,340 (+18% MoM)\n- Conversion Rate: 3.2% (+0.4% MoM)\n\n## Trends & Insights\n1. Mobile engagement increased 31%\n2. Feature adoption rate improved significantly\n3. Customer acquisition cost decreased by 12%\n\n[Detailed analysis with charts and recommendations follows]' }
        ]
      }
    ],
    deploymentInstructions: [
      'Configure data source connections and authentication',
      'Set up report templates and visualization preferences',
      'Test data ingestion and report generation',
      'Schedule automated report delivery',
      'Monitor data quality and report accuracy'
    ],
    author: 'Data Intelligence',
    lastUpdated: '2025-09-15',
    version: '4.2.1'
  },
  {
    id: 'trend-analyzer',
    name: 'Trend Analyzer',
    description: 'Real-time trend detection and market analysis across multiple data streams',
    longDescription: 'Monitor market trends, social sentiment, and industry developments in real-time. Provides early warning signals for emerging opportunities and potential risks.',
    category: 'Data Analysis',
    difficulty: 'Intermediate',
    setupTime: '20 minutes',
    icon: '📈',
    tags: ['Trend Analysis', 'Market Research', 'Real-time', 'Predictive Analytics'],
    deployments: 987,
    rating: 4.6,
    featured: false,
    trending: true,
    newest: true,
    useCases: [
      'Monitor industry trends and competitor activity',
      'Detect emerging market opportunities',
      'Track social sentiment and brand perception',
      'Predict market movements and consumer behavior'
    ],
    environmentVariables: [
      {
        name: 'MONITORING_KEYWORDS',
        description: 'Keywords and topics to monitor for trends',
        required: true,
        example: 'artificial intelligence,machine learning,automation,digital transformation'
      },
      {
        name: 'DATA_SOURCES',
        description: 'Sources to monitor (social media, news, financial data)',
        required: true,
        example: 'twitter,reddit,google_trends,news_api'
      },
      {
        name: 'ALERT_THRESHOLD',
        description: 'Threshold for trend significance alerts',
        required: false,
        defaultValue: '0.8',
        example: '0.75'
      }
    ],
    sampleConversations: [
      {
        title: 'Trend Alert',
        messages: [
          { role: 'user', content: 'What are the current trending topics in AI development?' },
          { role: 'assistant', content: '🔥 **Current AI Development Trends (Last 24h)**\n\n**Trending Up (+347% mentions):**\n1. "Multi-modal AI" - 23K mentions\n2. "Edge AI deployment" - 18K mentions  \n3. "AI safety protocols" - 15K mentions\n\n**Emerging Topics:**\n• Federated learning implementations\n• AI model compression techniques\n• Autonomous agent frameworks\n\n**Sentiment Analysis:**\n• Overall positive (78%)\n• Key concerns: Privacy, scalability\n• Opportunity areas: Healthcare, finance\n\n**Recommendation:** Consider focusing on edge AI solutions - showing strongest growth momentum with enterprise adoption accelerating.' }
        ]
      }
    ],
    deploymentInstructions: [
      'Define monitoring keywords and data sources',
      'Configure alert thresholds and notification preferences',
      'Set up real-time data stream connections',
      'Test trend detection algorithms',
      'Monitor accuracy and adjust parameters'
    ],
    author: 'Market Intelligence',
    lastUpdated: '2025-09-27',
    version: '2.1.4'
  },

  // Development Templates  
  {
    id: 'code-reviewer-ai',
    name: 'Code Reviewer AI',
    description: 'Intelligent code review assistant with security scanning and best practice enforcement',
    longDescription: 'Automated code review that catches bugs, security vulnerabilities, and style issues before they reach production. Integrates with GitHub, GitLab, and other version control systems.',
    category: 'Development',
    difficulty: 'Advanced',
    setupTime: '35 minutes',
    icon: '🔍',
    tags: ['Code Review', 'Security', 'Best Practices', 'CI/CD'],
    deployments: 2156,
    rating: 4.9,
    featured: true,
    trending: true,
    newest: false,
    useCases: [
      'Automated pull request reviews',
      'Security vulnerability detection',
      'Code style and best practice enforcement',
      'Performance optimization suggestions'
    ],
    environmentVariables: [
      {
        name: 'GITHUB_TOKEN',
        description: 'GitHub personal access token for repository access',
        required: true,
        example: 'ghp_abcd1234...'
      },
      {
        name: 'REVIEW_RULES',
        description: 'Custom review rules and coding standards',
        required: true,
        example: '{"max_function_length": 50, "require_tests": true, "security_scan": true}'
      },
      {
        name: 'PROGRAMMING_LANGUAGES',
        description: 'Languages to review (comma-separated)',
        required: false,
        defaultValue: 'javascript,typescript,python,java,go',
        example: 'python,javascript,typescript,rust'
      }
    ],
    sampleConversations: [
      {
        title: 'Pull Request Review',
        messages: [
          { role: 'user', content: 'Review this pull request: Added user authentication with JWT tokens' },
          { role: 'assistant', content: '🔍 **Code Review Summary**\n\n**✅ Strengths:**\n• Proper JWT implementation\n• Good error handling structure\n• Clear function naming\n\n**⚠️ Issues Found:**\n1. **Security**: JWT secret should be in environment variable (line 23)\n2. **Performance**: Missing rate limiting on auth endpoint\n3. **Testing**: No unit tests for token validation\n4. **Style**: Inconsistent variable naming in auth.js\n\n**🚀 Suggestions:**\n• Add bcrypt for password hashing\n• Implement token refresh mechanism\n• Consider adding 2FA support\n\n**Overall Score: B+** - Good implementation with minor security improvements needed.' }
        ]
      }
    ],
    deploymentInstructions: [
      'Configure version control system integration',
      'Set up coding standards and review rules',
      'Test with sample pull requests',
      'Configure CI/CD pipeline integration',
      'Monitor review accuracy and team feedback'
    ],
    author: 'DevOps Pro',
    lastUpdated: '2025-09-19',
    version: '3.1.2'
  },
  {
    id: 'documentation-writer',
    name: 'Documentation Writer',
    description: 'Automatic technical documentation generator from code and comments',
    longDescription: 'Generate comprehensive technical documentation automatically from your codebase. Creates API docs, user guides, and developer documentation that stays synchronized with your code.',
    category: 'Development',
    difficulty: 'Beginner',
    setupTime: '10 minutes',
    icon: '📝',
    tags: ['Documentation', 'API Docs', 'Code Analysis', 'Automation'],
    deployments: 1834,
    rating: 4.4,
    featured: false,
    trending: false,
    newest: false,
    useCases: [
      'Generate API documentation automatically',
      'Create user guides from code comments',
      'Maintain synchronized documentation',
      'Generate changelogs and release notes'
    ],
    environmentVariables: [
      {
        name: 'REPOSITORY_URL',
        description: 'URL to your code repository',
        required: true,
        example: 'https://github.com/company/project'
      },
      {
        name: 'DOC_FORMAT',
        description: 'Output format for documentation',
        required: false,
        defaultValue: 'markdown',
        example: 'markdown,html,pdf'
      },
      {
        name: 'INCLUDE_PRIVATE',
        description: 'Include private methods and classes',
        required: false,
        defaultValue: 'false',
        example: 'true'
      }
    ],
    sampleConversations: [
      {
        title: 'API Documentation Generation',
        messages: [
          { role: 'user', content: 'Generate API documentation for our user management endpoints' },
          { role: 'assistant', content: '# User Management API Documentation\n\n## Overview\nThe User Management API provides endpoints for creating, updating, and managing user accounts.\n\n## Endpoints\n\n### POST /api/users\nCreate a new user account\n\n**Parameters:**\n- `email` (string, required): User email address\n- `password` (string, required): User password (min 8 characters)\n- `name` (string, required): Full name\n\n**Response:**\n```json\n{\n  "id": "user_123",\n  "email": "user@example.com",\n  "name": "John Doe",\n  "created_at": "2025-09-28T10:00:00Z"\n}\n```\n\n[Complete API documentation continues...]' }
        ]
      }
    ],
    deploymentInstructions: [
      'Connect to your code repository',
      'Configure documentation format preferences',
      'Test documentation generation with sample code',
      'Set up automated documentation updates',
      'Review and customize generated content'
    ],
    author: 'Documentation Team',
    lastUpdated: '2025-09-12',
    version: '1.9.1'
  },

  // Sales & Marketing Templates
  {
    id: 'lead-qualifier-ai',
    name: 'Lead Qualifier AI',
    description: 'Intelligent lead scoring and qualification system with CRM integration',
    longDescription: 'Automatically qualify and score leads based on behavior, demographics, and engagement patterns. Integrates with popular CRMs to streamline your sales pipeline.',
    category: 'Sales & Marketing',
    difficulty: 'Intermediate',
    setupTime: '20 minutes',
    icon: '🎯',
    tags: ['Lead Generation', 'CRM', 'Sales Automation', 'Lead Scoring'],
    deployments: 1678,
    rating: 4.7,
    featured: true,
    trending: false,
    newest: false,
    useCases: [
      'Automatically score and qualify incoming leads',
      'Prioritize sales efforts on high-value prospects',
      'Reduce time spent on unqualified leads',
      'Improve sales conversion rates'
    ],
    environmentVariables: [
      {
        name: 'CRM_INTEGRATION',
        description: 'CRM system type and API credentials',
        required: true,
        example: 'salesforce:your_api_key'
      },
      {
        name: 'SCORING_CRITERIA',
        description: 'Lead scoring criteria and weights',
        required: true,
        example: '{"company_size": 0.3, "budget": 0.4, "timeline": 0.2, "authority": 0.1}'
      },
      {
        name: 'QUALIFICATION_THRESHOLD',
        description: 'Minimum score for qualified leads',
        required: false,
        defaultValue: '75',
        example: '80'
      }
    ],
    sampleConversations: [
      {
        title: 'Lead Qualification',
        messages: [
          { role: 'user', content: 'Analyze this lead: Sarah Johnson, VP of Engineering at TechCorp (500 employees), interested in our enterprise plan, needs solution within 3 months, budget of $50K' },
          { role: 'assistant', content: '🎯 **Lead Qualification Analysis**\n\n**Lead Score: 92/100** ⭐⭐⭐⭐⭐\n\n**Scoring Breakdown:**\n• Authority Level: 25/25 (VP level decision maker)\n• Company Size: 22/25 (500 employees - mid-market)\n• Budget Match: 25/25 ($50K fits enterprise tier)\n• Timeline: 20/25 (3 months - reasonable urgency)\n\n**🟢 HIGHLY QUALIFIED LEAD**\n\n**Recommended Actions:**\n1. Schedule demo within 48 hours\n2. Assign to senior sales rep\n3. Prepare enterprise feature presentation\n4. Follow up on technical requirements\n\n**Next Steps:** Contact within 2 business hours for optimal conversion probability (78%)' }
        ]
      }
    ],
    deploymentInstructions: [
      'Configure CRM integration and API access',
      'Define lead scoring criteria and thresholds',
      'Test qualification logic with sample leads',
      'Set up automated lead routing workflows',
      'Monitor scoring accuracy and adjust criteria'
    ],
    author: 'Sales Enablement',
    lastUpdated: '2025-09-21',
    version: '2.3.0'
  },
  {
    id: 'email-composer-ai',
    name: 'Email Composer AI',
    description: 'Personalized email campaign creator with A/B testing and performance tracking',
    longDescription: 'Create highly personalized email campaigns that resonate with your audience. Features automatic A/B testing, subject line optimization, and detailed performance analytics.',
    category: 'Sales & Marketing',
    difficulty: 'Beginner',
    setupTime: '15 minutes',
    icon: '📧',
    tags: ['Email Marketing', 'Personalization', 'A/B Testing', 'Campaign Automation'],
    deployments: 3456,
    rating: 4.5,
    featured: false,
    trending: true,
    newest: false,
    useCases: [
      'Create personalized email campaigns at scale',
      'Optimize subject lines for better open rates',
      'Automate follow-up sequences',
      'Track and improve email performance'
    ],
    environmentVariables: [
      {
        name: 'EMAIL_SERVICE_API',
        description: 'Email service provider API key (SendGrid, Mailchimp, etc.)',
        required: true,
        example: 'sg_api_key_abc123...'
      },
      {
        name: 'SENDER_PROFILE',
        description: 'Default sender information and brand voice',
        required: true,
        example: '{"name": "Sarah from AgentFlow", "voice": "professional and friendly"}'
      },
      {
        name: 'PERSONALIZATION_FIELDS',
        description: 'Available fields for email personalization',
        required: false,
        defaultValue: 'name,company,role',
        example: 'name,company,role,industry,last_activity'
      }
    ],
    sampleConversations: [
      {
        title: 'Campaign Creation',
        messages: [
          { role: 'user', content: 'Create a follow-up email campaign for prospects who downloaded our AI whitepaper but haven\'t scheduled a demo yet' },
          { role: 'assistant', content: '📧 **Follow-up Campaign: "From Insight to Action"**\n\n**Email 1 (Day 3):**\nSubject A: "Did our AI insights spark any ideas, {{name}}?"\nSubject B: "{{company}} + AI: The next chapter"\n\nHi {{name}},\n\nI noticed you downloaded our AI implementation whitepaper - great choice! Since you\'re clearly thinking about AI\'s potential for {{company}}, I thought you might be interested in seeing how companies similar to yours are already seeing results...\n\n**Email 2 (Day 7):**\nSubject: "Quick question about {{company}}\'s AI roadmap"\n\n**Email 3 (Day 14):**\nSubject: "Last check-in about your AI project"\n\n**Performance Targets:**\n• Open Rate: 35%+\n• Click Rate: 8%+\n• Demo Booking: 12%+' }
        ]
      }
    ],
    deploymentInstructions: [
      'Connect your email service provider API',
      'Configure sender profiles and brand voice',
      'Set up personalization field mappings',
      'Create A/B testing variants',
      'Monitor campaign performance and optimize'
    ],
    author: 'Marketing Automation',
    lastUpdated: '2025-09-24',
    version: '1.7.5'
  }
];

// Utility functions
export const getTemplatesByCategory = (category: TemplateCategory): Template[] => {
  return templates.filter(template => template.category === category);
};

export const getFeaturedTemplates = (): Template[] => {
  return templates.filter(template => template.featured);
};

export const getTrendingTemplates = (): Template[] => {
  return templates.filter(template => template.trending);
};

export const getNewestTemplates = (): Template[] => {
  return templates.filter(template => template.newest);
};

export const searchTemplates = (query: string): Template[] => {
  const searchTerm = query.toLowerCase();
  return templates.filter(template => 
    template.name.toLowerCase().includes(searchTerm) ||
    template.description.toLowerCase().includes(searchTerm) ||
    template.tags.some(tag => tag.toLowerCase().includes(searchTerm))
  );
};

export const filterTemplatesByDifficulty = (difficulty: string): Template[] => {
  return templates.filter(template => template.difficulty === difficulty);
};