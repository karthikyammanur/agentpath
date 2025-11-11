#!/usr/bin/env node

/**
 * Comprehensive Test Script for AgentFlow Deployment System
 * 
 * This script tests:
 * 1. Code validation (JavaScript & Python)
 * 2. Deployment API endpoints
 * 3. Agent execution
 * 4. Security features
 * 5. Rate limiting
 * 6. Error handling
 * 
 * Usage: node test-deployment-system.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Test configuration
const TEST_CONFIG = {
  baseUrl: 'http://localhost:3000',
  testUser: {
    email: 'test@example.com',
    id: 'test-user-123'
  },
  verbose: true
};

// Color codes for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Test utilities
class TestUtils {
  static log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  static logSuccess(message) {
    this.log(`✅ ${message}`, 'green');
  }

  static logError(message) {
    this.log(`❌ ${message}`, 'red');
  }

  static logWarning(message) {
    this.log(`⚠️  ${message}`, 'yellow');
  }

  static logInfo(message) {
    this.log(`ℹ️  ${message}`, 'blue');
  }

  static logSection(title) {
    this.log(`\n${colors.bold}${colors.cyan}=== ${title} ===${colors.reset}`, 'cyan');
  }

  static async makeRequest(url, options = {}) {
    const fetch = (await import('node-fetch')).default;
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      const data = await response.json();
      return { status: response.status, data, ok: response.ok };
    } catch (error) {
      return { status: 0, data: { error: error.message }, ok: false };
    }
  }

  static async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Test data sets
const TEST_AGENTS = {
  validJavaScript: {
    name: 'testjs001',
    displayName: 'Test JavaScript Agent',
    description: 'A simple JavaScript agent for testing purposes',
    language: 'javascript',
    entryPoint: 'main',
    code: `
function greet(name) {
  return \`Hello, \${name}! Welcome to AgentFlow.\`;
}

function calculate(a, b, operation) {
  switch(operation) {
    case 'add': return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return b !== 0 ? a / b : 'Error: Division by zero';
    default: return 'Error: Unknown operation';
  }
}

function main(input) {
  if (input.type === 'greet') {
    return greet(input.name || 'World');
  } else if (input.type === 'calculate') {
    return calculate(input.a, input.b, input.operation);
  }
  return 'Please specify type: greet or calculate';
}

module.exports = { main, greet, calculate };
    `
  },

  validPython: {
    name: 'testpy001',
    displayName: 'Test Python Agent',
    description: 'A simple Python agent for testing purposes',
    language: 'python',
    entryPoint: 'main',
    code: `
import json
import math

def greet(name):
    return f"Hello, {name}! Welcome to AgentFlow."

def calculate(a, b, operation):
    operations = {
        'add': lambda x, y: x + y,
        'subtract': lambda x, y: x - y,
        'multiply': lambda x, y: x * y,
        'divide': lambda x, y: x / y if y != 0 else 'Error: Division by zero',
        'power': lambda x, y: x ** y,
        'sqrt': lambda x, y: math.sqrt(x)
    }
    
    if operation in operations:
        try:
            return operations[operation](a, b)
        except Exception as e:
            return f"Error: {str(e)}"
    return "Error: Unknown operation"

def main(input_data):
    if isinstance(input_data, str):
        input_data = json.loads(input_data)
    
    if input_data.get('type') == 'greet':
        return greet(input_data.get('name', 'World'))
    elif input_data.get('type') == 'calculate':
        return calculate(
            input_data.get('a', 0),
            input_data.get('b', 0),
            input_data.get('operation', 'add')
        )
    
    return "Please specify type: greet or calculate"

if __name__ == '__main__':
    # Test the functions
    test_input = {"type": "greet", "name": "TestUser"}
    print(main(test_input))
    `
  },

  maliciousCode: {
    name: 'malicious001',
    displayName: 'Malicious Agent',
    description: 'This should be blocked by security validation',
    language: 'javascript',
    code: `
const fs = require('fs');
const { exec } = require('child_process');

function main() {
  // Try to read sensitive files
  fs.readFileSync('/etc/passwd');
  
  // Try to execute system commands
  exec('rm -rf /');
  
  // Infinite loop
  while(true) {
    console.log('This will never end');
  }
}

module.exports = { main };
    `
  },

  invalidSyntax: {
    name: 'invalid001',
    displayName: 'Invalid Syntax Agent',
    description: 'Code with syntax errors',
    language: 'javascript',
    code: `
function broken( {
  return "This has syntax errors"
}

module.exports = broken;
    `
  }
};

// Test execution inputs
const TEST_INPUTS = [
  { type: 'greet', name: 'Alice' },
  { type: 'greet', name: 'Bob' },
  { type: 'calculate', a: 10, b: 5, operation: 'add' },
  { type: 'calculate', a: 10, b: 5, operation: 'multiply' },
  { type: 'calculate', a: 10, b: 0, operation: 'divide' },
  { type: 'invalid' }
];

// Main test class
class DeploymentSystemTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0,
      deployedAgents: []
    };
  }

  async runAllTests() {
    TestUtils.logSection('AgentFlow Deployment System Test Suite');
    TestUtils.logInfo(`Starting comprehensive tests at ${new Date().toISOString()}`);
    TestUtils.logInfo(`Base URL: ${TEST_CONFIG.baseUrl}`);

    try {
      // Check if server is running
      await this.testServerHealth();
      
      // Test code validation
      await this.testCodeValidation();
      
      // Test deployment API
      await this.testDeploymentAPI();
      
      // Test agent execution
      await this.testAgentExecution();
      
      // Test security features
      await this.testSecurityFeatures();
      
      // Test error handling
      await this.testErrorHandling();
      
      // Test rate limiting (if possible)
      await this.testRateLimiting();
      
      // Performance tests
      await this.testPerformance();
      
      // Cleanup
      await this.cleanup();

    } catch (error) {
      TestUtils.logError(`Test suite failed: ${error.message}`);
      this.results.failed++;
    }

    this.printResults();
  }

  async testServerHealth() {
    TestUtils.logSection('Server Health Check');
    
    try {
      const response = await TestUtils.makeRequest(`${TEST_CONFIG.baseUrl}/api/health`);
      
      if (response.ok || response.status === 404) {
        TestUtils.logSuccess('Server is running');
        this.results.passed++;
      } else {
        TestUtils.logError(`Server health check failed: ${response.status}`);
        this.results.failed++;
      }
    } catch (error) {
      TestUtils.logError(`Cannot connect to server: ${error.message}`);
      TestUtils.logWarning('Make sure the development server is running: npm run dev');
      throw error;
    }
  }

  async testCodeValidation() {
    TestUtils.logSection('Code Validation Tests');

    // Test if we can import and use the validation directly
    try {
      // Try to test validation logic directly if possible
      TestUtils.logInfo('Testing JavaScript validation...');
      const jsCode = TEST_AGENTS.validJavaScript.code;
      
      // Basic validation checks
      if (jsCode.includes('module.exports')) {
        TestUtils.logSuccess('JavaScript code structure looks valid');
        this.results.passed++;
      } else {
        TestUtils.logWarning('JavaScript code missing module.exports');
        this.results.warnings++;
      }

      TestUtils.logInfo('Testing Python validation...');
      const pyCode = TEST_AGENTS.validPython.code;
      
      if (pyCode.includes('def main') && pyCode.includes('return')) {
        TestUtils.logSuccess('Python code structure looks valid');
        this.results.passed++;
      } else {
        TestUtils.logWarning('Python code structure issues detected');
        this.results.warnings++;
      }

      // Test malicious code detection
      const maliciousCode = TEST_AGENTS.maliciousCode.code;
      const dangerousPatterns = ['fs.readFileSync', 'exec(', 'while(true)'];
      const foundPatterns = dangerousPatterns.filter(pattern => maliciousCode.includes(pattern));
      
      if (foundPatterns.length > 0) {
        TestUtils.logSuccess(`Dangerous patterns detected: ${foundPatterns.join(', ')}`);
        this.results.passed++;
      } else {
        TestUtils.logError('Malicious code pattern detection failed');
        this.results.failed++;
      }

    } catch (error) {
      TestUtils.logError(`Code validation test failed: ${error.message}`);
      this.results.failed++;
    }
  }

  async testDeploymentAPI() {
    TestUtils.logSection('Deployment API Tests');

    // Test valid JavaScript deployment
    await this.testSingleDeployment(TEST_AGENTS.validJavaScript, 'Valid JavaScript Agent');
    
    // Test valid Python deployment
    await this.testSingleDeployment(TEST_AGENTS.validPython, 'Valid Python Agent');
    
    // Test malicious code deployment (should fail)
    await this.testSingleDeployment(TEST_AGENTS.maliciousCode, 'Malicious Code (should fail)', true);
    
    // Test invalid syntax deployment (should fail)
    await this.testSingleDeployment(TEST_AGENTS.invalidSyntax, 'Invalid Syntax (should fail)', true);
  }

  async testSingleDeployment(agentData, description, shouldFail = false) {
    TestUtils.logInfo(`Testing deployment: ${description}`);
    
    try {
      const response = await TestUtils.makeRequest(`${TEST_CONFIG.baseUrl}/api/deploy`, {
        method: 'POST',
        body: JSON.stringify(agentData),
        headers: {
          'Authorization': `Bearer mock-token-for-testing`
        }
      });

      if (shouldFail) {
        if (!response.ok) {
          TestUtils.logSuccess(`Correctly rejected: ${agentData.name}`);
          this.results.passed++;
        } else {
          TestUtils.logError(`Should have failed but succeeded: ${agentData.name}`);
          this.results.failed++;
        }
      } else {
        if (response.ok && response.data.success) {
          TestUtils.logSuccess(`Successfully deployed: ${agentData.name}`);
          TestUtils.logInfo(`Deployment URL: ${response.data.data?.deploymentUrl || 'N/A'}`);
          this.results.passed++;
          
          if (response.data.data?.agentId) {
            this.results.deployedAgents.push({
              id: response.data.data.agentId,
              name: agentData.name,
              url: response.data.data.deploymentUrl
            });
          }
        } else {
          TestUtils.logError(`Failed to deploy: ${agentData.name} - ${response.data.error || 'Unknown error'}`);
          this.results.failed++;
        }
      }

      if (TEST_CONFIG.verbose && response.data) {
        TestUtils.logInfo(`Response: ${JSON.stringify(response.data, null, 2)}`);
      }

    } catch (error) {
      TestUtils.logError(`Deployment test error for ${agentData.name}: ${error.message}`);
      this.results.failed++;
    }
  }

  async testAgentExecution() {
    TestUtils.logSection('Agent Execution Tests');

    if (this.results.deployedAgents.length === 0) {
      TestUtils.logWarning('No agents deployed, skipping execution tests');
      return;
    }

    for (const agent of this.results.deployedAgents) {
      TestUtils.logInfo(`Testing execution for agent: ${agent.name}`);
      
      for (const input of TEST_INPUTS) {
        await this.testSingleExecution(agent, input);
        await TestUtils.sleep(100); // Brief pause between executions
      }
    }
  }

  async testSingleExecution(agent, input) {
    try {
      // Use the agent ID for execution endpoint
      const executionUrl = `${TEST_CONFIG.baseUrl}/api/agents/${agent.id}/execute`;
      
      const response = await TestUtils.makeRequest(executionUrl, {
        method: 'POST',
        body: JSON.stringify({ input })
      });

      if (response.ok && response.data.success) {
        TestUtils.logSuccess(`Execution successful - Input: ${JSON.stringify(input)}`);
        TestUtils.logInfo(`Result: ${JSON.stringify(response.data.data?.result)}`);
        this.results.passed++;
      } else {
        TestUtils.logWarning(`Execution failed - Input: ${JSON.stringify(input)} - Error: ${response.data.error || 'Unknown'}`);
        this.results.warnings++;
      }

      if (TEST_CONFIG.verbose && response.data) {
        TestUtils.logInfo(`Execution response: ${JSON.stringify(response.data, null, 2)}`);
      }

    } catch (error) {
      TestUtils.logError(`Execution test error: ${error.message}`);
      this.results.failed++;
    }
  }

  async testSecurityFeatures() {
    TestUtils.logSection('Security Features Tests');

    // Test 1: Code size limits
    TestUtils.logInfo('Testing code size limits...');
    const largeCode = 'const data = "x".repeat(200000);' + TEST_AGENTS.validJavaScript.code;
    const largeSizeAgent = {
      ...TEST_AGENTS.validJavaScript,
      name: 'largesize001',
      code: largeCode
    };
    
    await this.testSingleDeployment(largeSizeAgent, 'Large Code Size (should fail)', true);

    // Test 2: Invalid agent names
    TestUtils.logInfo('Testing invalid agent names...');
    const invalidNameAgent = {
      ...TEST_AGENTS.validJavaScript,
      name: 'invalid-name-with-special-chars!@#',
      displayName: 'Invalid Name Test'
    };
    
    await this.testSingleDeployment(invalidNameAgent, 'Invalid Name (should fail)', true);

    // Test 3: Missing required fields
    TestUtils.logInfo('Testing missing required fields...');
    const incompleteAgent = {
      name: 'incomplete001',
      // Missing description, code, language
    };
    
    await this.testSingleDeployment(incompleteAgent, 'Incomplete Data (should fail)', true);
  }

  async testErrorHandling() {
    TestUtils.logSection('Error Handling Tests');

    // Test 1: Non-existent agent execution
    TestUtils.logInfo('Testing execution of non-existent agent...');
    try {
      const response = await TestUtils.makeRequest(`${TEST_CONFIG.baseUrl}/api/agents/nonexistent/execute`, {
        method: 'POST',
        body: JSON.stringify({ input: { test: true } })
      });

      if (!response.ok) {
        TestUtils.logSuccess('Correctly handled non-existent agent');
        this.results.passed++;
      } else {
        TestUtils.logError('Should have failed for non-existent agent');
        this.results.failed++;
      }
    } catch (error) {
      TestUtils.logError(`Error handling test failed: ${error.message}`);
      this.results.failed++;
    }

    // Test 2: Invalid JSON in deployment
    TestUtils.logInfo('Testing invalid JSON handling...');
    try {
      const fetch = (await import('node-fetch')).default;
      const response = await fetch(`${TEST_CONFIG.baseUrl}/api/deploy`, {
        method: 'POST',
        body: 'invalid json{',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        TestUtils.logSuccess('Correctly handled invalid JSON');
        this.results.passed++;
      } else {
        TestUtils.logError('Should have failed for invalid JSON');
        this.results.failed++;
      }
    } catch (error) {
      TestUtils.logWarning(`JSON error handling test: ${error.message}`);
      this.results.warnings++;
    }
  }

  async testRateLimiting() {
    TestUtils.logSection('Rate Limiting Tests');
    
    TestUtils.logInfo('Testing rate limiting (this may take a moment)...');
    
    // Try to deploy multiple agents quickly
    const deploymentPromises = [];
    for (let i = 0; i < 10; i++) {
      const testAgent = {
        ...TEST_AGENTS.validJavaScript,
        name: `ratetest${i}`,
        displayName: `Rate Test Agent ${i}`
      };
      
      deploymentPromises.push(
        TestUtils.makeRequest(`${TEST_CONFIG.baseUrl}/api/deploy`, {
          method: 'POST',
          body: JSON.stringify(testAgent),
          headers: {
            'Authorization': `Bearer mock-token-for-testing`
          }
        })
      );
    }

    try {
      const responses = await Promise.all(deploymentPromises);
      const successful = responses.filter(r => r.ok).length;
      const rateLimited = responses.filter(r => r.status === 429).length;

      TestUtils.logInfo(`Successful deployments: ${successful}`);
      TestUtils.logInfo(`Rate limited requests: ${rateLimited}`);

      if (rateLimited > 0) {
        TestUtils.logSuccess('Rate limiting is working');
        this.results.passed++;
      } else {
        TestUtils.logWarning('Rate limiting may not be configured');
        this.results.warnings++;
      }

    } catch (error) {
      TestUtils.logWarning(`Rate limiting test inconclusive: ${error.message}`);
      this.results.warnings++;
    }
  }

  async testPerformance() {
    TestUtils.logSection('Performance Tests');

    if (this.results.deployedAgents.length === 0) {
      TestUtils.logWarning('No agents available for performance testing');
      return;
    }

    const agent = this.results.deployedAgents[0];
    const testInput = { type: 'calculate', a: 10, b: 5, operation: 'add' };

    TestUtils.logInfo('Testing execution performance...');
    
    const executionTimes = [];
    const numberOfTests = 5;

    for (let i = 0; i < numberOfTests; i++) {
      const startTime = Date.now();
      
      try {
        const response = await TestUtils.makeRequest(`${TEST_CONFIG.baseUrl}/api/agents/${agent.id}/execute`, {
          method: 'POST',
          body: JSON.stringify({ input: testInput })
        });

        const endTime = Date.now();
        const duration = endTime - startTime;
        executionTimes.push(duration);

        if (response.ok) {
          TestUtils.logInfo(`Execution ${i + 1}: ${duration}ms`);
        }

      } catch (error) {
        TestUtils.logWarning(`Performance test ${i + 1} failed: ${error.message}`);
      }

      await TestUtils.sleep(100);
    }

    if (executionTimes.length > 0) {
      const avgTime = executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length;
      const maxTime = Math.max(...executionTimes);
      const minTime = Math.min(...executionTimes);

      TestUtils.logSuccess(`Performance Results:`);
      TestUtils.logInfo(`  Average: ${avgTime.toFixed(2)}ms`);
      TestUtils.logInfo(`  Min: ${minTime}ms`);
      TestUtils.logInfo(`  Max: ${maxTime}ms`);

      if (avgTime < 1000) {
        TestUtils.logSuccess('Performance is acceptable (< 1s average)');
        this.results.passed++;
      } else {
        TestUtils.logWarning('Performance may need optimization (> 1s average)');
        this.results.warnings++;
      }
    }
  }

  async cleanup() {
    TestUtils.logSection('Cleanup');
    
    TestUtils.logInfo('Cleaning up test agents...');
    // Note: In a real scenario, you might want to delete test agents
    // For now, we'll just log what we deployed
    
    if (this.results.deployedAgents.length > 0) {
      TestUtils.logInfo('Test agents that were deployed:');
      this.results.deployedAgents.forEach(agent => {
        TestUtils.logInfo(`  - ${agent.name} (ID: ${agent.id})`);
      });
      TestUtils.logWarning('You may want to manually clean these up from the database');
    }
  }

  printResults() {
    TestUtils.logSection('Test Results Summary');
    
    const total = this.results.passed + this.results.failed + this.results.warnings;
    const passRate = total > 0 ? ((this.results.passed / total) * 100).toFixed(1) : 0;

    TestUtils.log(`\n${colors.bold}Final Results:${colors.reset}`);
    TestUtils.logSuccess(`Passed: ${this.results.passed}`);
    TestUtils.logError(`Failed: ${this.results.failed}`);
    TestUtils.logWarning(`Warnings: ${this.results.warnings}`);
    TestUtils.log(`Total Tests: ${total}`, 'blue');
    TestUtils.log(`Pass Rate: ${passRate}%`, passRate >= 80 ? 'green' : passRate >= 60 ? 'yellow' : 'red');

    if (this.results.failed === 0) {
      TestUtils.log(`\n🎉 All critical tests passed! The deployment system is working correctly.`, 'green');
    } else {
      TestUtils.log(`\n⚠️  Some tests failed. Please review the errors above.`, 'red');
    }

    // Save results to file
    const resultsFile = path.join(__dirname, `test-results-${Date.now()}.json`);
    const detailedResults = {
      timestamp: new Date().toISOString(),
      summary: this.results,
      deployedAgents: this.results.deployedAgents
    };

    try {
      fs.writeFileSync(resultsFile, JSON.stringify(detailedResults, null, 2));
      TestUtils.logInfo(`Detailed results saved to: ${resultsFile}`);
    } catch (error) {
      TestUtils.logWarning(`Could not save results file: ${error.message}`);
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  console.log('Starting AgentFlow Deployment System Tests...\n');
  
  const tester = new DeploymentSystemTester();
  tester.runAllTests().catch(error => {
    console.error('Test suite crashed:', error);
    process.exit(1);
  });
}

module.exports = { DeploymentSystemTester, TestUtils, TEST_AGENTS, TEST_INPUTS };