export interface ActivityItem {
  id: string;
  agentName: string;
  status: string;
  timestamp: string;
  duration: number;
}

export interface TrendItem {
  date: string;
  requests: number;
}

export interface DashboardStats {
  activeAgents: number;
  executionsToday: number;
  uptimePercentage: string;
  monthlyCost: string;
  recentActivity: ActivityItem[];
  executionTrends: TrendItem[];
}

export interface DashboardAgentSummary {
  id: string;
  name: string;
  description: string;
  status: string;
  deploymentUrl: string | null;
  createdAt: string;
  executionCount: number;
  language: string | null;
  runtime: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const result = (await response.json()) as ApiResponse<T>;

  if (!result.success) {
    throw new Error(result.error ?? 'Unknown API error');
  }

  return result.data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await fetch('/api/dashboard/stats', {
    cache: 'no-store',
  });

  return handleResponse<DashboardStats>(response);
}

export async function getUserAgents(): Promise<DashboardAgentSummary[]> {
  const response = await fetch('/api/agents', {
    cache: 'no-store',
  });

  return handleResponse<DashboardAgentSummary[]>(response);
}
