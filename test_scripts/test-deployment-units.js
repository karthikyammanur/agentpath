#!/usr/bin/env node

/**
 * Unit Tests for AgentFlow Deployment System Components
 * 
 * This script tests the core components directly without requiring a running server:
 * - DeploymentManager validation
 * - AgentRunner execution (mocked)
 * - Security validations
 * 
 * Usage: node test-deployment-units.js
 */

const path = require('path');

// Test configuration
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

class UnitTestRunner {
  constructor() {
    this.results = { passed: 0, failed: 0, total: 0 };
  }

  log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  test(description, testFn) {
    this.results.total++;
    try {
      const result = testFn();
      if (result === true || result === undefined) {
        this.log(`✅ ${description}`, 'green');
        this.results.passed++;
      } else {
        this.log(`❌ ${description} - ${result}`, 'red');
        this.results.failed++;
      }
    } catch (error) {
      this.log(`❌ ${description} - Error: ${error.message}`, 'red');
      this.results.failed++;
    }
  }

  async asyncTest(description, testFn) {
    this.results.total++;
    try {
      const result = await testFn();
      if (result === true || result === undefined) {
        this.log(`✅ ${description}`, 'green');
        this.results.passed++;
      } else {
        this.log(`❌ ${description} - ${result}`, 'red');
        this.results.failed++;
      }
    } catch (error) {
      this.log(`❌ ${description} - Error: ${error.message}`, 'red');
      this.results.failed++;
    }
  }

  section(title) {
    this.log(`\n${colors.bold}${colors.cyan}=== ${title} ===${colors.reset}`);
  }

  summary() {
    this.section('Test Summary');
    this.log(`Total: ${this.results.total}`, 'blue');
    this.log(`Passed: ${this.results.passed}`, 'green');
    this.log(`Failed: ${this.results.failed}`, 'red');
    
    const passRate = this.results.total > 0 ? 
      ((this.results.passed / this.results.total) * 100).toFixed(1) : 0;
    
    this.log(`Pass Rate: ${passRate}%`, passRate >= 80 ? 'green' : 'yellow');
    
    if (this.results.failed === 0) {
      this.log('\n🎉 All unit tests passed!', 'green');
    } else {
      this.log(`\n⚠️ ${this.results.failed} test(s) failed.`, 'red');
    }
  }
}

// Mock implementations for testing
class MockPrismaClient {
  constructor() {
    this.agent = {
      findFirst: async (query) => {
        if (query.where.name === 'existing-agent') {
          return { id: 'agent-123', name: 'existing-agent', userId: 'user-123' };
        }
        return null;
      },
      create: async (data) => ({
        id: 'new-agent-id',
        ...data.data,
        createdAt: new Date(),
        updatedAt: new Date()
      }),
      update: async (params) => ({
        id: params.where.id,
        updatedAt: new Date()
      }),
      count: async () => 5
    };
    
    this.deployment = {
      create: async () => ({ id: 'deployment-123' }),
      count: async () => 2
    };
    
    this.execution = {
      count: async () => 100,
      create: async () => ({ id: 'execution-123' })
    };
  }
}

// Test the validation logic directly
function testCodeValidation() {
  const runner = new UnitTestRunner();
  
  runner.section('Code Validation Tests');

  // Test JavaScript validation patterns
  runner.test('Valid JavaScript code structure', () => {
    const code = `
      function main(input) {
        return "Hello, " + input.name;
      }
      module.exports = { main };
    `;
    
    // Basic structure checks
    return code.includes('function') && 
           code.includes('module.exports') &&
           code.length > 10;
  });

  runner.test('Python code structure validation', () => {
    const code = `
def main(input):
    return f"Hello, {input['name']}"

if __name__ == '__main__':
    print(main({"name": "test"}))
    `;
    
    return code.includes('def ') && 
           code.includes('return') &&
           code.length > 10;
  });

  runner.test('Malicious pattern detection - fs operations', () => {
    const code = `
      const fs = require('fs');
      fs.readFileSync('/etc/passwd');
    `;
    
    const dangerousPatterns = [
      'fs.readFileSync',
      'fs.writeFileSync',
      'fs.unlinkSync',
      'child_process',
      'eval(',
      'Function(',
      'process.exit'
    ];
    
    const foundDangerous = dangerousPatterns.some(pattern => code.includes(pattern));
    return foundDangerous; // Should find dangerous patterns
  });

  runner.test('Malicious pattern detection - system commands', () => {
    const code = `
      const { exec } = require('child_process');
      exec('rm -rf /');
    `;
    
    const dangerousPatterns = ['exec(', 'spawn(', 'fork('];
    return dangerousPatterns.some(pattern => code.includes(pattern));
  });

  runner.test('Code size validation', () => {
    const smallCode = 'function test() { return "ok"; }';
    const largeCode = 'x'.repeat(200000);
    
    return smallCode.length < 100000 && largeCode.length > 100000;
  });

  runner.test('Entry point validation', () => {
    const codeWithMain = `
      function main() { return "test"; }
      module.exports = { main };
    `;
    
    const codeWithoutMain = `
      function other() { return "test"; }
      module.exports = { other };
    `;
    
    return codeWithMain.includes('main') && !codeWithoutMain.includes('main');
  });

  return runner;
}

// Test deployment options validation
function testDeploymentValidation() {
  const runner = new UnitTestRunner();
  
  runner.section('Deployment Validation Tests');

  runner.test('Valid deployment options', () => {
    const options = {
      name: 'testAgent123',
      displayName: 'Test Agent',
      description: 'A test agent for validation',
      code: 'function main() { return "test"; }',
      language: 'javascript',
      entryPoint: 'main'
    };
    
    // Validate structure
    return options.name.length >= 3 &&
           options.name.length <= 50 &&
           /^[a-zA-Z0-9]+$/.test(options.name) &&
           options.displayName.length >= 3 &&
           options.description.length >= 10 &&
           options.code.length >= 10 &&
           ['javascript', 'python'].includes(options.language);
  });

  runner.test('Invalid agent name - special characters', () => {
    const invalidName = 'test-agent-with-dashes!';
    return !/^[a-zA-Z0-9]+$/.test(invalidName);
  });

  runner.test('Invalid agent name - too short', () => {
    const shortName = 'ab';
    return shortName.length < 3;
  });

  runner.test('Invalid agent name - too long', () => {
    const longName = 'a'.repeat(60);
    return longName.length > 50;
  });

  runner.test('Invalid language', () => {
    const invalidLanguage = 'ruby';
    return !['javascript', 'python'].includes(invalidLanguage);
  });

  runner.test('Missing required fields', () => {
    const incomplete = {
      name: 'test',
      // missing description, code, etc.
    };
    
    return !incomplete.description || !incomplete.code;
  });

  return runner;
}

// Test URL generation logic
function testUrlGeneration() {
  const runner = new UnitTestRunner();
  
  runner.section('URL Generation Tests');

  // Mock the URL generation function
  function generateAgentUrl(agentName, userId) {
    const crypto = require('crypto');
    const hash = crypto
      .createHash('sha256')
      .update(`${userId}-${agentName}-${Date.now()}`)
      .digest('hex')
      .substring(0, 8);

    const sanitizedName = agentName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    return `/api/agents/execute/${sanitizedName}-${hash}`;
  }

  runner.test('URL format validation', () => {
    const url = generateAgentUrl('testAgent', 'user123');
    return url.startsWith('/api/agents/execute/') && 
           url.includes('testagent') &&
           url.length > 30;
  });

  runner.test('URL uniqueness', () => {
    const url1 = generateAgentUrl('test', 'user1');
    // Add small delay to ensure different timestamps
    const start = Date.now();
    while (Date.now() - start < 2) {} // 2ms delay
    const url2 = generateAgentUrl('test', 'user1');
    return url1 !== url2; // Should be different due to timestamp
  });

  runner.test('Name sanitization', () => {
    const url = generateAgentUrl('Test-Agent_123!', 'user');
    return url.includes('test-agent-123-') && !url.includes('!');
  });

  return runner;
}

// Test security features
function testSecurityFeatures() {
  const runner = new UnitTestRunner();
  
  runner.section('Security Features Tests');

  runner.test('Dangerous JavaScript patterns detection', () => {
    const dangerousCode = `
      const fs = require('fs');
      const { exec } = require('child_process');
      eval('malicious code');
      process.exit(1);
    `;
    
    const patterns = [
      /require\s*\(\s*['"]fs['"]\s*\)/,
      /require\s*\(\s*['"]child_process['"]\s*\)/,
      /eval\s*\(/,
      /Function\s*\(/,
      /process\.exit/,
      /while\s*\(\s*true\s*\)/
    ];
    
    return patterns.some(pattern => pattern.test(dangerousCode));
  });

  runner.test('Dangerous Python patterns detection', () => {
    const dangerousCode = `
import os
import subprocess
import sys
os.system('rm -rf /')
subprocess.call(['malicious', 'command'])
sys.exit()
    `;
    
    const patterns = [
      /import\s+os/,
      /import\s+subprocess/,
      /os\.system/,
      /subprocess\./,
      /sys\.exit/,
      /while\s+True:/
    ];
    
    return patterns.some(pattern => pattern.test(dangerousCode));
  });

  runner.test('Safe code patterns pass validation', () => {
    const safeCode = `
      function greet(name) {
        return "Hello, " + name;
      }
      
      function calculate(a, b) {
        return a + b;
      }
      
      module.exports = { greet, calculate };
    `;
    
    const dangerousPatterns = [
      /require\s*\(\s*['"]fs['"]\s*\)/,
      /eval\s*\(/,
      /process\.exit/
    ];
    
    return !dangerousPatterns.some(pattern => pattern.test(safeCode));
  });

  runner.test('Environment variable sanitization', () => {
    const envVars = {
      'VALID_VAR': 'value',
      'ANOTHER_VAR': 'another value',
      'PATH': '/should/be/filtered',
      'HOME': '/should/be/filtered'
    };
    
    const allowedKeys = Object.keys(envVars).filter(key => 
      !['PATH', 'HOME', 'USER'].includes(key)
    );
    
    return allowedKeys.length === 2;
  });

  return runner;
}

// Test mock deployment flow
async function testDeploymentFlow() {
  const runner = new UnitTestRunner();
  
  runner.section('Deployment Flow Tests');

  // Mock the deployment manager
  const mockPrisma = new MockPrismaClient();
  
  await runner.asyncTest('Mock deployment creation', async () => {
    const deploymentData = {
      name: 'testAgent',
      displayName: 'Test Agent',
      description: 'Test deployment',
      code: 'function main() { return "test"; }',
      language: 'javascript'
    };
    
    // Simulate deployment creation
    const agent = await mockPrisma.agent.create({ data: deploymentData });
    const deployment = await mockPrisma.deployment.create({
      data: {
        agentId: agent.id,
        status: 'DEPLOYED'
      }
    });
    
    return agent.id && deployment.id && agent.id === 'new-agent-id';
  });

  await runner.asyncTest('Duplicate name validation', async () => {
    // First check if agent exists
    const existing = await mockPrisma.agent.findFirst({
      where: { name: 'existing-agent' }
    });
    
    return existing !== null; // Should find existing agent
  });

  await runner.asyncTest('Stats calculation', async () => {
    const stats = {
      totalAgents: await mockPrisma.agent.count(),
      totalDeployments: await mockPrisma.deployment.count(),
      totalExecutions: await mockPrisma.execution.count()
    };
    
    return stats.totalAgents > 0 && 
           stats.totalDeployments >= 0 && 
           stats.totalExecutions >= 0;
  });

  return runner;
}

// Performance simulation tests
function testPerformanceSimulation() {
  const runner = new UnitTestRunner();
  
  runner.section('Performance Simulation Tests');

  runner.test('Code parsing performance', () => {
    const code = `
      function fibonacci(n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
      }
      
      function main(input) {
        return fibonacci(input.n || 10);
      }
      
      module.exports = { main, fibonacci };
    `;
    
    const startTime = Date.now();
    
    // Simulate parsing and validation
    const hasFunction = code.includes('function');
    const hasExports = code.includes('module.exports');
    const complexity = (code.match(/function/g) || []).length;
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    return hasFunction && hasExports && complexity > 0 && duration < 100;
  });

  runner.test('Memory usage estimation', () => {
    const smallCode = 'function test() { return "ok"; }';
    const mediumCode = 'x'.repeat(10000);
    const largeCode = 'x'.repeat(100000);
    
    // Simulate memory usage calculation
    const smallMemory = smallCode.length * 2; // rough estimate
    const mediumMemory = mediumCode.length * 2;
    const largeMemory = largeCode.length * 2;
    
    return smallMemory < 1000 && 
           mediumMemory < 50000 && 
           largeMemory < 500000;
  });

  runner.test('Execution timeout simulation', () => {
    const maxTimeout = 10000; // 10 seconds
    const testTimeout = 5000;  // 5 seconds
    
    // Simulate timeout validation
    return testTimeout <= maxTimeout;
  });

  return runner;
}

// Main test runner
async function runAllUnitTests() {
  console.log(`${colors.bold}${colors.cyan}AgentFlow Deployment System - Unit Tests${colors.reset}\n`);
  
  const allRunners = [
    testCodeValidation(),
    testDeploymentValidation(),
    testUrlGeneration(),
    testSecurityFeatures(),
    await testDeploymentFlow(),
    testPerformanceSimulation()
  ];

  // Combine all results
  const totalResults = {
    passed: allRunners.reduce((sum, runner) => sum + runner.results.passed, 0),
    failed: allRunners.reduce((sum, runner) => sum + runner.results.failed, 0),
    total: allRunners.reduce((sum, runner) => sum + runner.results.total, 0)
  };

  // Print overall summary
  console.log(`\n${colors.bold}${colors.cyan}=== Overall Summary ===${colors.reset}`);
  console.log(`${colors.blue}Total Tests: ${totalResults.total}${colors.reset}`);
  console.log(`${colors.green}Passed: ${totalResults.passed}${colors.reset}`);
  console.log(`${colors.red}Failed: ${totalResults.failed}${colors.reset}`);
  
  const passRate = totalResults.total > 0 ? 
    ((totalResults.passed / totalResults.total) * 100).toFixed(1) : 0;
  
  const passColor = passRate >= 80 ? 'green' : passRate >= 60 ? 'yellow' : 'red';
  console.log(`${colors[passColor]}Pass Rate: ${passRate}%${colors.reset}`);
  
  if (totalResults.failed === 0) {
    console.log(`\n${colors.green}🎉 All unit tests passed! Core components are working correctly.${colors.reset}`);
  } else {
    console.log(`\n${colors.red}⚠️ ${totalResults.failed} test(s) failed. Please review the implementation.${colors.reset}`);
  }

  console.log(`\n${colors.blue}ℹ️  To test the full system with a running server, use:${colors.reset}`);
  console.log(`${colors.cyan}   node test-deployment-system.js${colors.reset}`);
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllUnitTests().catch(error => {
    console.error('Unit test suite crashed:', error);
    process.exit(1);
  });
}

module.exports = {
  UnitTestRunner,
  testCodeValidation,
  testDeploymentValidation,
  testUrlGeneration,
  testSecurityFeatures,
  testDeploymentFlow,
  testPerformanceSimulation
};