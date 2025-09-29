#!/usr/bin/env node

/**
 * Simple AI Chat Test
 * Quick test of the Gemini AI chat functionality
 */

const http = require('http');

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data
          });
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    if (postData) {
      req.write(postData);
    }
    
    req.end();
  });
}

async function testGeminiAPI() {
  console.log('🚀 Testing Gemini API Connection...');
  
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: '/api/test-gemini',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    console.log(`Status: ${response.statusCode}`);
    console.log('Response:', JSON.stringify(response.body, null, 2));
    
    if (response.statusCode === 200 && response.body.status === 'success') {
      console.log('✅ API Connection: SUCCESS');
      return true;
    } else {
      console.log('❌ API Connection: FAILED');
      return false;
    }
  } catch (error) {
    console.log('❌ API Connection Error:', error.message);
    return false;
  }
}

async function testChatMessage(message) {
  console.log(`\n💬 Testing chat message: "${message}"`);
  
  try {
    const postData = JSON.stringify({
      message: message,
      conversationHistory: []
    });
    
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: '/api/chat',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);
    
    console.log(`Status: ${response.statusCode}`);
    
    if (response.statusCode === 200 && response.body.message) {
      console.log('✅ Chat Response: SUCCESS');
      console.log(`🤖 AI: "${response.body.message.substring(0, 150)}..."`);
      console.log(`📊 Source: ${response.body.source}`);
      return true;
    } else {
      console.log('❌ Chat Response: FAILED');
      console.log('Error:', response.body);
      return false;
    }
  } catch (error) {
    console.log('❌ Chat Error:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🎯 AgentFlow AI Chat Test\n');
  
  // Test 1: API Connection
  const apiWorking = await testGeminiAPI();
  
  if (!apiWorking) {
    console.log('\n🛑 Cannot proceed with chat tests - API not working');
    return;
  }
  
  // Test 2: Basic Chat
  const chatWorking = await testChatMessage("Hello! Can you help me with AgentFlow?");
  
  // Test 3: Technical Question
  if (chatWorking) {
    await testChatMessage("How do I deploy my first AI agent?");
  }
  
  console.log('\n🏁 Test Complete!');
}

// Run the tests
runTests().catch(console.error);