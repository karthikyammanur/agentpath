import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { deployTestAgent, executeAgent, deleteAgent } from '../setup';
import { simpleAgent, calculatorAgent, errorAgent, envAgent } from '../fixtures/sample-agents';

describe('Agent Execution API', () => {
  let simpleAgentId: string;
  let calculatorAgentId: string;
  let errorAgentId: string;
  let envAgentId: string;

  beforeAll(async () => {
    const simple = await deployTestAgent({
      name: 'testSimpleExec',
      displayName: 'Simple Exec Agent',
      description: 'Simple execution test for greeting flow.',
      code: simpleAgent,
    });
    simpleAgentId = simple.payload.agentId;

    const calc = await deployTestAgent({
      name: 'testCalculatorExec',
      displayName: 'Calculator Exec Agent',
      description: 'Calculator execution test for math operations.',
      code: calculatorAgent,
    });
    calculatorAgentId = calc.payload.agentId;

    const error = await deployTestAgent({
      name: 'testErrorExec',
      displayName: 'Error Exec Agent',
      description: 'Error handling test agent.',
      code: errorAgent,
    });
    errorAgentId = error.payload.agentId;

    const env = await deployTestAgent({
      name: 'testEnvExec',
      displayName: 'Environment Exec Agent',
      description: 'Environment variable pass-through test.',
      code: envAgent,
      environmentVariables: { API_KEY: 'secret-123' },
    });
    envAgentId = env.payload.agentId;
  });

  afterAll(async () => {
    await deleteAgent(simpleAgentId);
    await deleteAgent(calculatorAgentId);
    await deleteAgent(errorAgentId);
    await deleteAgent(envAgentId);
  });

  it('should execute simple agent and return result', async () => {
    const { response, data } = await executeAgent(simpleAgentId, {
      name: 'TestUser',
    });

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toBeDefined();
    expect(data.data.message).toContain('TestUser');
    expect(data.execution).toBeDefined();
    expect(data.execution.timeMs).toBeGreaterThan(0);
  });

  it('should execute calculator agent with correct math', async () => {
    const testCases = [
      { operation: 'add', a: 5, b: 3, expected: 8 },
      { operation: 'subtract', a: 10, b: 4, expected: 6 },
      { operation: 'multiply', a: 6, b: 7, expected: 42 },
      { operation: 'divide', a: 20, b: 5, expected: 4 },
    ];

    for (const test of testCases) {
      const { data } = await executeAgent(calculatorAgentId, test);
      expect(data.success).toBe(true);
      expect(data.data.result).toBe(test.expected);
    }
  });

  it('should handle agent errors gracefully', async () => {
    const { response, data } = await executeAgent(errorAgentId, {});

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(String(data.error).toLowerCase()).toContain('error');
  });

  it('should pass environment variables to agent', async () => {
    const { data } = await executeAgent(envAgentId, {});

    expect(data.success).toBe(true);
    expect(data.data.hasApiKey).toBe(true);
    expect(data.data.apiKeyValue).toBe('secret-123');
  });

  it('should enforce execution timeout', async () => {
    const longRunningAgent = `
      module.exports = async (input, env) => {
        while(true) {}
        return { done: true };
      };
    `;

    const timeoutAgentName = `testtimeout${Date.now()}`;
    const { payload: deployed } = await deployTestAgent({
      name: timeoutAgentName,
      displayName: `Timeout Agent ${timeoutAgentName}`,
      description: 'Timeout test to ensure long-running agents fail fast.',
      code: longRunningAgent,
    });

    if (!deployed?.agentId) {
      throw new Error('Failed to deploy timeout test agent');
    }

    const { response, data } = await executeAgent(deployed.agentId, {});

    expect(response.status).toBe(500);
    const errorMessage = String(data.error).toLowerCase();
    expect(
      errorMessage.includes('timeout') || errorMessage.includes('timed out')
    ).toBe(true);

    await deleteAgent(deployed.agentId);
  }, 15000);

  it('should track execution metrics', async () => {
    const { data } = await executeAgent(simpleAgentId, { name: 'Metrics' });

    expect(data.execution).toBeDefined();
    expect(typeof data.execution.timeMs).toBe('number');
    expect(typeof data.execution.memoryMb).toBe('number');
    expect(data.execution.timeMs).toBeGreaterThan(0);
    expect(data.execution.timeMs).toBeLessThan(10000);
  });
});
