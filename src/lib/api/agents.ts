type SupportedLanguage = 'javascript' | 'python';

type JsonRecord = Record<string, unknown>;

type EnvironmentMap = Record<string, string>;

interface BaseApiResponse {
  success: boolean;
  error?: string;
  message?: string;
}

interface DeployApiResponse extends BaseApiResponse {
  data?: {
    agentId: string;
    deploymentUrl: string;
    message?: string;
  };
}

interface ExecuteApiRawResponse extends BaseApiResponse {
  data?: unknown;
  execution?: {
    timeMs?: number;
    duration?: number;
    memoryMb?: number;
  };
}

interface GetAgentApiResponse extends BaseApiResponse {
  agent?: JsonRecord;
  data?: JsonRecord;
}

interface GetExecutionLogsResponse extends BaseApiResponse {
  logs?: unknown;
  data?: unknown;
}

export interface DeployAgentRequest {
  name: string;
  description: string;
  code: string;
  language: SupportedLanguage;
  /** Optional display name shown in dashboards. Defaults to `name`. */
  displayName?: string;
  /** Optional explicit entry point function (defaults to `main`). */
  entryPoint?: string;
  /** Optional runtime hint (stored for future use). */
  runtime?: string;
  /** Arbitrary configuration payload passed through to the backend. */
  configuration?: JsonRecord;
  /** Environment variables accessible to the agent at runtime. */
  environment?: EnvironmentMap;
}

export interface DeployAgentResponse {
  success: true;
  agentId: string;
  deploymentUrl: string;
  message?: string;
}

export interface ExecuteAgentRequest {
  input?: unknown;
  timeoutMs?: number;
}

export interface ExecuteAgentResponse {
  success: true;
  data: unknown;
  execution: {
    timeMs: number;
    memoryMb: number;
  };
}

export interface AgentDetailsResponse extends JsonRecord {}

export interface AgentSummary {
  id: string;
  name: string;
  description: string | null;
  status: string;
  deploymentUrl: string | null;
  createdAt: string;
  executionCount: number;
  language: string | null;
  runtime: string | null;
}

interface AgentListApiResponse extends BaseApiResponse {
  data?: AgentSummary[];
}

interface AgentDetailApiResponse extends BaseApiResponse {
  data?: AgentDetailsResponse;
  agent?: AgentDetailsResponse;
}

interface AgentMutationResponse extends BaseApiResponse {
  data?: JsonRecord;
}

export class AgentApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'AgentApiError';
  }
}

async function request<T extends BaseApiResponse>(
  input: RequestInfo,
  init?: RequestInit
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(input, init);
  } catch (error) {
    throw new AgentApiError(
      error instanceof Error ? error.message : 'Network request failed',
      0
    );
  }

  let body: T | null = null;

  try {
    body = (await response.json()) as T;
  } catch (error) {
    throw new AgentApiError('Response could not be parsed as JSON.', response.status);
  }

  if (!response.ok || !body?.success) {
    const message = body?.error ?? body?.message ?? response.statusText ?? 'Request failed';
    throw new AgentApiError(message, response.status);
  }

  return body;
}

function buildDeployBody(data: DeployAgentRequest) {
  const {
    name,
    description,
    code,
    language,
    displayName,
    entryPoint,
    runtime,
    configuration,
    environment,
  } = data;

  const body: Record<string, unknown> = {
    name,
    displayName: displayName ?? name,
    description,
    code,
    language,
    entryPoint: entryPoint ?? 'main',
    environmentVariables: environment ?? {},
  };

  if (runtime) {
    body.runtime = runtime;
  }

  if (configuration) {
    body.configuration = configuration;
  }

  return body;
}

export async function deployAgent(data: DeployAgentRequest): Promise<DeployAgentResponse> {
  const response = await request<DeployApiResponse>('/api/deploy', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildDeployBody(data)),
  });

  if (!response.data) {
    throw new AgentApiError('Deployment response missing payload.', 500);
  }

  return {
    success: true,
    agentId: response.data.agentId,
    deploymentUrl: response.data.deploymentUrl,
    message: response.data.message ?? response.message,
  };
}

export async function executeAgent(
  agentId: string,
  requestBody: ExecuteAgentRequest
): Promise<ExecuteAgentResponse> {
  const { input, timeoutMs } = requestBody;

  const response = await request<ExecuteApiRawResponse>(`/api/agents/${agentId}/execute`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input, timeout: timeoutMs }),
  });

  if (!response.execution) {
    throw new AgentApiError('Execution response missing metrics payload.', 500);
  }

  return {
    success: true,
    data: response.data ?? null,
    execution: {
      timeMs: response.execution.timeMs ?? response.execution.duration ?? 0,
      memoryMb: response.execution.memoryMb ?? 0,
    },
  };
}

export async function getAgent(agentId: string): Promise<AgentDetailsResponse> {
  const response = await request<GetAgentApiResponse>(`/api/agents/${agentId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return (response.agent ?? response.data ?? {}) as AgentDetailsResponse;
}

export async function getAgentExecutionLogs(agentId: string, limit?: number) {
  const query = typeof limit === 'number' ? `?limit=${encodeURIComponent(limit)}` : '';
  const response = await request<GetExecutionLogsResponse>(`/api/agents/${agentId}/logs${query}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response.logs ?? response.data ?? [];
}

export async function listAgents(): Promise<AgentSummary[]> {
  const response = await fetch('/api/agents', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch agents');
  }

  const result = (await response.json()) as AgentListApiResponse;

  if (!result.success || !Array.isArray(result.data)) {
    throw new Error(result.error ?? 'Failed to fetch agents');
  }

  return result.data;
}

export async function getAgentDetails(agentId: string): Promise<AgentDetailsResponse> {
  const response = await fetch(`/api/agents/${agentId}`);

  if (!response.ok) {
    throw new Error('Failed to fetch agent details');
  }

  const result = (await response.json()) as AgentDetailApiResponse;

  if (!result.success) {
    throw new Error(result.error ?? 'Failed to fetch agent details');
  }

  return (result.agent ?? result.data ?? {}) as AgentDetailsResponse;
}

export async function deleteAgent(agentId: string): Promise<AgentMutationResponse> {
  const response = await fetch(`/api/agents/${agentId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete agent');
  }

  return (await response.json()) as AgentMutationResponse;
}

export async function updateAgentStatus(agentId: string, status: 'RUNNING' | 'STOPPED'): Promise<AgentMutationResponse> {
  const response = await fetch(`/api/agents/${agentId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error('Failed to update agent status');
  }

  return (await response.json()) as AgentMutationResponse;
}

export async function getAgentLogs(agentId: string, limit = 50) {
  try {
    return await getAgentExecutionLogs(agentId, limit);
  } catch (error) {
    throw new Error('Failed to fetch agent logs');
  }
}

