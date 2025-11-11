import { describe, it, expect, beforeEach } from 'vitest';
import { deployTestAgent, deleteAgent, apiRequest, executeAgent } from '../setup';
import { simpleAgent } from '../fixtures/sample-agents';

describe('Agent Management API', () => {
  let testAgentId: string;
  let testAgentName: string;

  beforeEach(async () => {
    testAgentName = `testManagement${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
    const deployment = await deployTestAgent({
      name: testAgentName,
      displayName: 'Test Management Agent',
      description: 'Management test agent covering CRUD operations.',
      code: simpleAgent,
    });
    expect(deployment.response.status).toBe(201);
    expect(deployment.data.success).toBe(true);
    testAgentId = deployment.payload?.agentId ?? deployment.data?.data?.agentId;
    expect(testAgentId).toBeDefined();
  });

  it('should list all agents', async () => {
    const { response, data, payload } = await apiRequest('/api/agents');
    const agents = payload?.agents ?? payload ?? [];

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(Array.isArray(agents)).toBe(true);
    expect(agents.length).toBeGreaterThan(0);

    const agent = agents.find((a: any) => a.id === testAgentId);
    expect(agent).toBeDefined();
    expect(agent.name).toBe(testAgentName);
  });

  it('should get agent details by ID', async () => {
    const { response, data } = await apiRequest(`/api/agents/${testAgentId}`);

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.id).toBe(testAgentId);
  expect(data.data.name).toBe(testAgentName);
    expect(data.data.status).toBeDefined();
  });

  it('should update agent status', async () => {
    const { response, data } = await apiRequest(`/api/agents/${testAgentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'STOPPED' }),
    });

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.status).toBe('STOPPED');

    const { data: updated } = await apiRequest(`/api/agents/${testAgentId}`);
    expect(updated.data.status).toBe('STOPPED');
  });

  it('should delete agent', async () => {
    const { response, data } = await deleteAgent(testAgentId);

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);

    const { response: getResponse } = await apiRequest(`/api/agents/${testAgentId}`);
    expect(getResponse.status).toBe(404);
  });

  it('should get agent execution logs', async () => {
    await executeAgent(testAgentId, { test: 1 });
    await executeAgent(testAgentId, { test: 2 });

    const { response, data } = await apiRequest(`/api/agents/${testAgentId}/logs`);

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(Array.isArray(data.data)).toBe(true);
    expect(data.data.length).toBeGreaterThan(0);
  });
});
