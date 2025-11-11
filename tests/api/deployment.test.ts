import { describe, it, expect, beforeEach } from 'vitest';
import { deployTestAgent, deleteAgent } from '../setup';
import { simpleAgent } from '../fixtures/sample-agents';

describe('Agent Deployment API', () => {
  let deployedAgentId: string | null = null;

  beforeEach(async () => {
    if (deployedAgentId) {
      await deleteAgent(deployedAgentId);
      deployedAgentId = null;
    }
  });

  it('should deploy a simple agent successfully', async () => {
    const { response, data, payload } = await deployTestAgent({
      name: 'testSimpleAgent',
      displayName: 'Test Simple Agent',
      description: 'A simple test agent to validate deployments.',
      code: simpleAgent,
    });

  expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(payload.agentId).toBeDefined();
    expect(payload.deploymentUrl).toBeDefined();
    expect(payload.deploymentUrl).toContain('/api/agents/');

    deployedAgentId = payload.agentId;
  });

  it('should reject deployment with missing required fields', async () => {
    const { response, data } = await deployTestAgent({
      name: 't',
      displayName: '',
      description: 'Too short',
      code: simpleAgent,
    });

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  it('should reject deployment with invalid code', async () => {
    const { response, data } = await deployTestAgent({
      name: 'testInvalidCode',
      displayName: 'Invalid Code Test',
      description: 'Invalid code test case for syntax errors.',
      code: 'this is not valid javascript {{{}',
    });

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  it('should deploy agent with environment variables', async () => {
    const { response, data, payload } = await deployTestAgent({
      name: 'testEnvAgent',
      displayName: 'Env Var Agent',
      description: 'Agent with environment variables for validation.',
      code: simpleAgent,
      environmentVariables: {
        API_KEY: 'test-key-123',
        DEBUG: 'true',
      },
    });

  expect(response.status).toBe(201);
    expect(data.success).toBe(true);

    deployedAgentId = payload.agentId;
  });

  it('should generate unique deployment URLs', async () => {
    const { response: responseOne, payload: first } = await deployTestAgent({
      name: 'testAgentOne',
      displayName: 'First Agent',
      description: 'First agent to test unique deployment URLs.',
      code: simpleAgent,
    });

    const { response: responseTwo, payload: second } = await deployTestAgent({
      name: 'testAgentTwo',
      displayName: 'Second Agent',
      description: 'Second agent to test unique deployment URLs.',
      code: simpleAgent,
    });

    expect(responseOne.status).toBe(201);
    expect(responseTwo.status).toBe(201);
    expect(first.deploymentUrl).not.toBe(second.deploymentUrl);
    expect(first.agentId).not.toBe(second.agentId);

    await deleteAgent(first.agentId);
    await deleteAgent(second.agentId);
  });
});
