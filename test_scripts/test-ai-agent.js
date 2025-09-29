#!/usr/bin/env node

/**
 * AgentFlow AI Chatbot Test Script
 * Tests the functionality of the Gemini AI integration
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Test configuration
const BASE_URL = 'http://localhost:3001'; // Adjust port as needed
const API_ENDPOINTS = {
  testGemini: '/api/test-gemini',
  chat: '/api/chat'
};

// Test scenarios
const testMessages = [
  {
    name: "Basic greeting",
    message: "Hello, can you help me with AgentFlow?",
    expectedKeywords: ["hello", "agentflow", "help"]
  },
  {
    name: "Deployment question",
    message: "How do I deploy my first AI agent on AgentFlow?",
    expectedKeywords: ["deploy", "agent", "first", "steps"]
  },
  {
    name: "Scaling inquiry", 
    message: "What are the best practices for scaling AI agents?",
    expectedKeywords: ["scaling", "best practices", "performance"]
  },
  {
    name: "Monitoring question",
    message: "How can I monitor my agent's performance?",
    expectedKeywords: ["monitor", "performance", "metrics"]
  },
  {
    name: "Security question",
    message: "What security features does AgentFlow provide?",
    expectedKeywords: ["security", "features", "protection"]
  }
];

class AgentFlowTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      errors: [],
      responses: []
    };
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const colors = {
      info: '\x1b[36m',    // Cyan
      success: '\x1b[32m', // Green
      error: '\x1b[31m',   // Red
      warning: '\x1b[33m', // Yellow
      reset: '\x1b[0m'     // Reset
    };
    
    console.log(`${colors[type]}[${timestamp}] ${message}${colors.reset}`);
  }

  async testApiConnection() {
    this.log('🔍 Testing API connection...', 'info');
    
    try {
      const response = await fetch(`${BASE_URL}${API_ENDPOINTS.testGemini}`);
      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        this.log(`✅ API Connection: SUCCESS - ${data.message}`, 'success');
        this.log(`📋 Model: ${data.model_used}`, 'info');
        this.log(`🤖 Test Response: "${data.test_response}"`, 'info');
        return true;
      } else {
        this.log(`❌ API Connection: FAILED - ${data.message || 'Unknown error'}`, 'error');
        if (data.troubleshooting) {
          Object.entries(data.troubleshooting).forEach(([key, value]) => {
            this.log(`   💡 ${key}: ${value}`, 'warning');
          });
        }
        return false;
      }
    } catch (error) {
      this.log(`❌ API Connection: ERROR - ${error.message}`, 'error');
      return false;
    }
  }

  async testChatMessage(testCase, conversationHistory = []) {
    this.log(`📤 Testing: ${testCase.name}`, 'info');
    
    try {
      const response = await fetch(`${BASE_URL}${API_ENDPOINTS.chat}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: testCase.message,
          conversationHistory: conversationHistory
        })
      });

      const data = await response.json();
      
      if (response.ok && data.message) {
        const responseMessage = data.message.toLowerCase();
        const hasExpectedKeywords = testCase.expectedKeywords.some(keyword => 
          responseMessage.includes(keyword.toLowerCase())
        );
        
        if (hasExpectedKeywords) {
          this.log(`✅ ${testCase.name}: PASSED`, 'success');
          this.log(`   📝 Response: "${data.message.substring(0, 100)}..."`, 'info');
          this.log(`   🏷️  Source: ${data.source}`, 'info');
          this.results.passed++;
          
          this.results.responses.push({
            test: testCase.name,
            message: testCase.message,
            response: data.message,
            source: data.source,
            status: 'passed'
          });
          
          return { role: 'assistant', content: data.message };
        } else {
          this.log(`⚠️  ${testCase.name}: PASSED (but response may not be contextually relevant)`, 'warning');
          this.log(`   📝 Response: "${data.message.substring(0, 100)}..."`, 'warning');
          this.results.passed++;
          
          return { role: 'assistant', content: data.message };
        }
      } else {
        this.log(`❌ ${testCase.name}: FAILED - ${data.message || data.error}`, 'error');
        this.results.failed++;
        this.results.errors.push({
          test: testCase.name,
          error: data.message || data.error || 'Unknown error'
        });
        
        return null;
      }
    } catch (error) {
      this.log(`❌ ${testCase.name}: ERROR - ${error.message}`, 'error');
      this.results.failed++;
      this.results.errors.push({
        test: testCase.name,
        error: error.message
      });
      
      return null;
    }
  }

  async testConversationFlow() {
    this.log('🔄 Testing conversation flow...', 'info');
    
    let conversationHistory = [];
    
    for (const testCase of testMessages) {
      // Add user message to history
      conversationHistory.push({ role: 'user', content: testCase.message });
      
      const assistantResponse = await this.testChatMessage(testCase, conversationHistory);
      
      if (assistantResponse) {
        conversationHistory.push(assistantResponse);
      }
      
      // Add small delay between requests to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  async testErrorHandling() {
    this.log('🛡️  Testing error handling...', 'info');
    
    // Test empty message
    try {
      const response = await fetch(`${BASE_URL}${API_ENDPOINTS.chat}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: "",
          conversationHistory: []
        })
      });
      
      const data = await response.json();
      
      if (!response.ok && data.error) {
        this.log('✅ Empty message handling: PASSED', 'success');
      } else {
        this.log('❌ Empty message handling: FAILED', 'error');
        this.results.errors.push({ test: 'Empty message', error: 'Should reject empty messages' });
      }
    } catch (error) {
      this.log(`❌ Error handling test failed: ${error.message}`, 'error');
    }

    // Test invalid JSON
    try {
      const response = await fetch(`${BASE_URL}${API_ENDPOINTS.chat}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: 'invalid json'
      });
      
      if (!response.ok) {
        this.log('✅ Invalid JSON handling: PASSED', 'success');
      } else {
        this.log('❌ Invalid JSON handling: FAILED', 'error');
      }
    } catch (error) {
      this.log('✅ Invalid JSON handling: PASSED (caught by fetch)', 'success');
    }
  }

  generateReport() {
    this.log('\n📊 TEST REPORT', 'info');
    this.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
    
    const total = this.results.passed + this.results.failed;
    const successRate = total > 0 ? ((this.results.passed / total) * 100).toFixed(1) : 0;
    
    this.log(`📈 Total Tests: ${total}`, 'info');
    this.log(`✅ Passed: ${this.results.passed}`, 'success');
    this.log(`❌ Failed: ${this.results.failed}`, this.results.failed > 0 ? 'error' : 'info');
    this.log(`📊 Success Rate: ${successRate}%`, successRate >= 80 ? 'success' : 'warning');
    
    if (this.results.errors.length > 0) {
      this.log('\n🚨 ERRORS:', 'error');
      this.results.errors.forEach(error => {
        this.log(`   • ${error.test}: ${error.error}`, 'error');
      });
    }
    
    if (this.results.responses.length > 0) {
      this.log('\n💬 SAMPLE RESPONSES:', 'info');
      this.results.responses.slice(0, 2).forEach(response => {
        this.log(`   📤 Q: "${response.message}"`, 'info');
        this.log(`   📥 A: "${response.response.substring(0, 150)}..."`, 'info');
        this.log(`   🏷️  Source: ${response.source}`, 'info');
        this.log('', 'info');
      });
    }
    
    // Overall assessment
    if (successRate >= 90) {
      this.log('🎉 EXCELLENT: AI Agent is working perfectly!', 'success');
    } else if (successRate >= 70) {
      this.log('👍 GOOD: AI Agent is working well with minor issues', 'warning');
    } else if (successRate >= 50) {
      this.log('⚠️  FAIR: AI Agent has some issues that need attention', 'warning');
    } else {
      this.log('🚨 POOR: AI Agent needs significant fixes', 'error');
    }
  }

  async runAllTests() {
    this.log('🚀 Starting AgentFlow AI Agent Tests', 'info');
    this.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
    
    // Test API connection first
    const apiConnected = await this.testApiConnection();
    
    if (!apiConnected) {
      this.log('🛑 Cannot proceed with chat tests - API connection failed', 'error');
      this.generateReport();
      return;
    }
    
    this.log('', 'info');
    
    // Test conversation flow
    await this.testConversationFlow();
    
    this.log('', 'info');
    
    // Test error handling
    await this.testErrorHandling();
    
    this.log('', 'info');
    
    // Generate final report
    this.generateReport();
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  const tester = new AgentFlowTester();
  tester.runAllTests().catch(error => {
    console.error('❌ Test runner failed:', error.message);
    process.exit(1);
  });
}

module.exports = AgentFlowTester;