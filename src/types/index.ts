// Core types for AgentFlow platform

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'owner' | 'admin' | 'developer' | 'viewer';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  plan: SubscriptionPlan;
  settings: OrganizationSettings;
  createdAt: Date;
  updatedAt: Date;
}

export type SubscriptionPlan = 'starter' | 'pro' | 'enterprise';

export interface OrganizationSettings {
  allowedDomains?: string[];
  ssoEnabled: boolean;
  maxAgents: number;
  maxDeployments: number;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  status: AgentStatus;
  configuration: AgentConfiguration;
  metadata: AgentMetadata;
  organizationId: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AgentType = 
  | 'conversational'
  | 'task-automation'
  | 'data-processing'
  | 'monitoring'
  | 'custom';

export type AgentStatus = 
  | 'draft'
  | 'testing'
  | 'deployed'
  | 'paused'
  | 'error'
  | 'archived';

export interface AgentConfiguration {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  tools: AgentTool[];
  environment: Record<string, string>;
  resources: ResourceRequirements;
}

export interface AgentTool {
  id: string;
  name: string;
  type: ToolType;
  configuration: Record<string, any>;
  enabled: boolean;
}

export type ToolType = 
  | 'web-search'
  | 'code-execution'
  | 'file-access'
  | 'api-call'
  | 'database'
  | 'custom';

export interface ResourceRequirements {
  cpu: number;
  memory: number;
  storage: number;
  gpu?: boolean;
}

export interface AgentMetadata {
  version: string;
  tags: string[];
  category: string;
  isPublic: boolean;
  documentation?: string;
}

export interface Deployment {
  id: string;
  agentId: string;
  name: string;
  environment: DeploymentEnvironment;
  status: DeploymentStatus;
  configuration: DeploymentConfiguration;
  metrics: DeploymentMetrics;
  createdAt: Date;
  updatedAt: Date;
}

export type DeploymentEnvironment = 'development' | 'staging' | 'production';

export type DeploymentStatus = 
  | 'pending'
  | 'deploying'
  | 'running'
  | 'stopped'
  | 'failed'
  | 'scaling';

export interface DeploymentConfiguration {
  replicas: number;
  autoScaling: AutoScalingConfig;
  networking: NetworkingConfig;
  monitoring: MonitoringConfig;
}

export interface AutoScalingConfig {
  enabled: boolean;
  minReplicas: number;
  maxReplicas: number;
  targetCpuUtilization: number;
  targetMemoryUtilization: number;
}

export interface NetworkingConfig {
  exposedPorts: number[];
  customDomain?: string;
  rateLimiting: RateLimitConfig;
}

export interface RateLimitConfig {
  requestsPerMinute: number;
  burstLimit: number;
}

export interface MonitoringConfig {
  logsEnabled: boolean;
  metricsEnabled: boolean;
  alertsEnabled: boolean;
  healthCheckPath?: string;
}

export interface DeploymentMetrics {
  requestCount: number;
  errorRate: number;
  avgResponseTime: number;
  cpuUsage: number;
  memoryUsage: number;
  uptime: number;
  lastUpdated: Date;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  permissions: ApiPermission[];
  expiresAt?: Date;
  lastUsed?: Date;
  createdAt: Date;
}

export type ApiPermission = 
  | 'agents:read'
  | 'agents:write'
  | 'deployments:read'
  | 'deployments:write'
  | 'metrics:read'
  | 'admin:all';

// UI Component types
export interface BaseProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ButtonProps extends BaseProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

export interface InputProps extends BaseProps {
  type?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
  onChange?: (value: string) => void;
}

export interface CardProps extends BaseProps {
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  pagination?: PaginationMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Form types
export interface FormState<T = Record<string, any>> {
  data: T;
  errors: Record<keyof T, string>;
  isSubmitting: boolean;
  isValid: boolean;
}

// Chart/Analytics types
export interface ChartDataPoint {
  timestamp: Date;
  value: number;
  label?: string;
}

export interface MetricSeries {
  name: string;
  data: ChartDataPoint[];
  color?: string;
}

// Search/Filter types
export interface SearchFilters {
  query?: string;
  status?: string[];
  type?: string[];
  tags?: string[];
  dateRange?: DateRange;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

// Notification types
export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

export type NotificationType = 
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'deployment'
  | 'system';