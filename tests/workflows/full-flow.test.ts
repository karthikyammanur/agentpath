import { describe, it, expect } from 'vitest';
import {
  deployTestAgent,
  executeAgent,
  deleteAgent,
  apiRequest,
  waitFor,
} from '../setup';
import { calculatorAgent } from '../fixtures/sample-agents';

describe('Full Agent Workflow', () => {
  it('should deploy, execute, inspect, and clean up an agent', async () => {
    const deployment = await deployTestAgent({
      name: `testWorkflow${Date.now()}`,
      displayName: 'Workflow Validation Agent',
      description: 'End-to-end workflow validation covering deploy and execute.',
      code: calculatorAgent,
      environmentVariables: {
        SCALE_FACTOR: '3',
      },
    });

    expect(deployment.response.status).toBe(201);
    expect(deployment.data.success).toBe(true);
    expect(deployment.payload?.agentId).toBeDefined();
    const agentId = deployment.payload!.agentId;

    const execution = await executeAgent(agentId, {
      operation: 'multiply',
      a: 4,
      b: 5,
    });

    expect(execution.response.status).toBe(200);
    expect(execution.data.success).toBe(true);
    expect(execution.data.data.result).toBe(20);

    const details = await apiRequest(`/api/agents/${agentId}`);
    expect(details.response.status).toBe(200);
    expect(details.data.success).toBe(true);
    expect(details.data.data.status).toBeDefined();

    let logs: any[] | undefined;
    await waitFor(async () => {
      const { data, payload } = await apiRequest(`/api/agents/${agentId}/logs`);
      const logEntries = payload ?? data.data;
      if (Array.isArray(logEntries) && logEntries.length > 0) {
        logs = logEntries;
        return true;
      }
      return false;
    }, 10_000, 500);

    expect(Array.isArray(logs)).toBe(true);
    expect((logs ?? []).length).toBeGreaterThan(0);

    let metrics: { totalExecutions: number } | undefined;
    await waitFor(async () => {
      const { data, payload } = await apiRequest(`/api/agents/${agentId}/metrics`);
      const metricPayload = payload ?? data.data;
      if (metricPayload && typeof metricPayload.totalExecutions === 'number' && metricPayload.totalExecutions > 0) {
        metrics = metricPayload;
        return true;
      }
      return false;
    }, 10_000, 500);

    expect(metrics?.totalExecutions).toBeGreaterThan(0);

    const deletion = await deleteAgent(agentId);
    expect(deletion.response.status).toBe(200);
    expect(deletion.data.success).toBe(true);

    const postDeleteCheck = await apiRequest(`/api/agents/${agentId}`);
    expect(postDeleteCheck.response.status).toBe(404);
  }, 30_000);
});
