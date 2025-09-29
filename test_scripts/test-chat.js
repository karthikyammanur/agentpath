async function testChatEndpoint() {
  const fetch = (await import('node-fetch')).default;
  try {
    console.log('🔍 Testing Chat API endpoint...');
    
    const response = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Hello! Can you tell me about AgentFlow?',
        conversationHistory: []
      })
    });

    console.log(`Chat API Status: ${response.status}`);
    
    const data = await response.json();
    console.log('Chat API Response:', JSON.stringify(data, null, 2));
    
    if (response.ok && data.message) {
      console.log('\n✅ Chat API is working correctly!');
      console.log(`📝 Response: ${data.message}`);
      console.log(`🤖 Model used: ${data.model}`);
    } else {
      console.log('\n❌ Chat API test failed');
    }
    
  } catch (error) {
    console.error('❌ Error testing chat endpoint:', error.message);
  }
}

testChatEndpoint();