import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({
        status: 'no_api_key',
        message: 'GEMINI_API_KEY not found in environment variables',
        setup_instructions: 'Add GEMINI_API_KEY to your .env.local file'
      });
    }

    // Test the API key with a simple request
    console.log('🔍 Testing Gemini API with key:', apiKey?.substring(0, 8) + '...');
    
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try different model names that are available (from API listing)
    const modelNames = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
    let model, result, response, text;
    
    for (const modelName of modelNames) {
      try {
        console.log(`🔍 Trying model: ${modelName}`);
        model = genAI.getGenerativeModel({ 
          model: modelName,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 100,
          }
        });

        result = await model.generateContent("Say hello in a friendly way!");
        response = await result.response;
        text = response.text();
        
        console.log(`✅ Success with model: ${modelName}`);
        break;
      } catch (modelError: any) {
        console.log(`❌ Model ${modelName} failed:`, modelError.message);
        if (modelName === modelNames[modelNames.length - 1]) {
          throw modelError; // Re-throw if all models fail
        }
        continue;
      }
    }

    if (!text) {
      throw new Error('No response received from Gemini');
    }

    return NextResponse.json({
      status: 'success',
      message: 'Gemini API is working correctly!',
      model_used: model?.model || 'unknown',
      test_response: text.trim(),
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Gemini API test failed:', error);
    
    return NextResponse.json({
      status: 'error',
      message: 'Failed to connect to Gemini API',
      error: error.message,
      troubleshooting: {
        check_api_key: 'Verify your GEMINI_API_KEY is correct',
        check_quota: 'Ensure you have API quota available',
        check_network: 'Verify your network connection'
      }
    }, { status: 500 });
  }
}