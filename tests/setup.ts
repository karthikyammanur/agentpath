import { beforeAll, afterAll } from 'vitest';

// Base URL for API calls
export const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

// Helper to make API requests
export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();
  const payload = typeof data === 'object' && data !== null ? data.data : undefined;
  return { response, data, payload };
}

// Helper to deploy a test agent
export async function deployTestAgent(agentData: {
  name: string;
  displayName?: string;
  description: string;
  code: string;
  language?: string;
  entryPoint?: string;
  environmentVariables?: Record<string, string>;
  templateId?: string;
}) {
  const { response, data } = await apiRequest('/api/deploy', {
    method: 'POST',
    body: JSON.stringify({
      language: agentData.language ?? 'javascript',
      name: agentData.name,
      displayName: agentData.displayName ?? agentData.name,
      description: agentData.description,
      code: agentData.code,
      entryPoint: agentData.entryPoint,
      environmentVariables: agentData.environmentVariables ?? {},
      templateId: agentData.templateId,
    }),
  });

  return { response, data, payload: data?.data };
}

// Helper to execute an agent
export async function executeAgent(agentId: string, input: unknown) {
  const { response, data } = await apiRequest(`/api/agents/${agentId}/execute`, {
    method: 'POST',
    body: JSON.stringify({ input }),
  });
  
  return { response, data };
}

// Helper to delete an agent
export async function deleteAgent(agentId: string) {
  const { response, data } = await apiRequest(`/api/agents/${agentId}`, {
    method: 'DELETE',
  });
  
  return { response, data };
}

// Helper to wait for a condition
export async function waitFor(
  condition: () => boolean | Promise<boolean>,
  timeout = 5000,
  interval = 100
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await condition()) return;
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
  throw new Error('Timeout waiting for condition');
}

// Cleanup helper - delete all test agents
export async function cleanupTestAgents() {
  const { data, payload } = await apiRequest('/api/agents');
  const agents = payload?.agents ?? payload ?? [];
  if (data.success && Array.isArray(agents)) {
    for (const agent of agents) {
      if (agent.name?.toLowerCase().startsWith('test')) {
        await deleteAgent(agent.id);
      }
    }
  }
}

// Setup and teardown
beforeAll(async () => {
  console.log('🧪 Starting test suite...');
  await cleanupTestAgents();
});

afterAll(async () => {
  console.log('🧹 Cleaning up test data...');
  await cleanupTestAgents();
});
