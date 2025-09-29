const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    console.log('🔍 Listing available Gemini models...');
    
    // Use the REST API to list models
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    console.log('\n📋 Available models:');
    if (data.models) {
      data.models.forEach(model => {
        console.log(`- ${model.name.replace('models/', '')}`);
        console.log(`  Display Name: ${model.displayName}`);
        if (model.supportedGenerationMethods) {
          console.log(`  Supported Methods: ${model.supportedGenerationMethods.join(', ')}`);
        }
        console.log('');
      });
    } else {
      console.log('No models found in response');
      console.log('Response:', JSON.stringify(data, null, 2));
    }
    
  } catch (error) {
    console.error('❌ Error listing models:', error.message);
    process.exit(1);
  }
}

// Load environment variables
require('dotenv').config({ path: '.env.local' });

if (!process.env.GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY not found in environment variables');
  process.exit(1);
}

listModels();