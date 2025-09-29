// Debug Test - Check if server is responding
const http = require('http');

console.log('🔍 Checking server...');

// Test basic server response
const req = http.get('http://localhost:3001/', (res) => {
  console.log('✅ Server is responding on port 3001');
  console.log('Status:', res.statusCode);
  
  // Test API endpoint
  console.log('\n🔍 Testing API endpoint...');
  const apiReq = http.get('http://localhost:3001/api/test-gemini', (apiRes) => {
    console.log('API Status:', apiRes.statusCode);
    
    let data = '';
    apiRes.on('data', chunk => data += chunk);
    apiRes.on('end', () => {
      console.log('API Response:', data);
    });
  });
  
  apiReq.on('error', (err) => {
    console.log('❌ API Error:', err.message);
  });
  
}).on('error', (err) => {
  console.log('❌ Server Error:', err.message);
  console.log('💡 Make sure the dev server is running: npm run dev');
});