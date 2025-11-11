#!/usr/bin/env node

/**
 * Quick Test Script to Check Deployment API
 * This tests the deployment endpoint with a simple agent
 */

const { execSync } = require('child_process');

// Test configuration
const TEST_CONFIG = {
  baseUrl: 'http://localhost:3000',
  testAgent: {
    name: `test${Math.random().toString(36).substring(2, 8)}`, // Generate shorter unique name
    displayName: 'Quick Test Agent',
    description: 'A simple test agent to verify deployment works',
    language: 'javascript',
    entryPoint: 'main',
    code: `
function greet(name) {
  return \`Hello, \${name}! Welcome to AgentFlow.\`;
}

function main(input) {
  if (input && input.name) {
    return greet(input.name);
  }
  return greet('World');
}

module.exports = { main, greet };
    `
  }
};

async function testDeployment() {
  console.log('🧪 Testing AgentFlow Deployment API...\n');

  try {
    // Check if server is running
    console.log('1. Checking if development server is running...');
    
    const fetch = (await import('node-fetch')).default;
    
    try {
      const healthResponse = await fetch(`${TEST_CONFIG.baseUrl}/api/health`);
      console.log('✅ Server is accessible');
    } catch (error) {
      console.log('❌ Server is not running. Please run: npm run dev');
      return;
    }

    // Test deployment endpoint
    console.log('\n2. Testing deployment endpoint...');
    
    const deployResponse = await fetch(`${TEST_CONFIG.baseUrl}/api/deploy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(TEST_CONFIG.testAgent)
    });

    const deployData = await deployResponse.json();
    
    console.log(`Status: ${deployResponse.status}`);
    console.log(`Response:`, JSON.stringify(deployData, null, 2));

    if (deployResponse.ok && deployData.success) {
      console.log('\n✅ Deployment successful!');
      console.log(`Agent ID: ${deployData.data.agentId}`);
      console.log(`Deployment URL: ${deployData.data.deploymentUrl}`);
      
      // Test execution if we got an agent ID
      if (deployData.data.agentId) {
        console.log('\n3. Testing agent execution...');
        
        const executeResponse = await fetch(`${TEST_CONFIG.baseUrl}/api/agents/${deployData.data.agentId}/execute`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            input: { name: 'Test User' }
          })
        });

        const executeData = await executeResponse.json();
        console.log(`Execution Status: ${executeResponse.status}`);
        console.log(`Execution Response:`, JSON.stringify(executeData, null, 2));

        if (executeResponse.ok && executeData.success) {
          console.log('\n🎉 Both deployment and execution work perfectly!');
        } else {
          console.log('\n⚠️ Deployment works, but execution has issues');
        }
      }
    } else {
      console.log('\n❌ Deployment failed');
      console.log('Error details:', deployData.error || 'Unknown error');
      
      // Provide troubleshooting tips
      if (deployResponse.status === 400) {
        console.log('\n🔍 Troubleshooting 400 Error:');
        console.log('- Check if all required fields are provided');
        console.log('- Verify the JSON format is correct');
        console.log('- Ensure database connection is working');
      } else if (deployResponse.status === 401) {
        console.log('\n🔍 Authentication issue - this might be expected in development mode');
      } else if (deployResponse.status === 500) {
        console.log('\n🔍 Server error - check the server logs for details');
      }
    }

  } catch (error) {
    console.log('\n❌ Test failed with error:', error.message);
  }
}

// Run the test
testDeployment().catch(console.error);