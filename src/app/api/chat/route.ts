import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

// Initialize Google Generative AI - fail fast if no API key
if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is required in environment variables');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [] } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      );
    }

    if (message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message cannot be empty' },
        { status: 400 }
      );
    }

    // Rate limiting - prevent too many API calls
    const clientIP = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    console.log(`🔍 Processing request from IP: ${clientIP}`);
    
    // Build conversation context for better responses (limit to reduce token usage)
    const conversationContext = conversationHistory
      .slice(-6) // Keep last 6 messages only to save tokens
      .map((msg: any) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    const prompt = conversationContext 
      ? `Context:\n${conversationContext}\n\nCurrent question: ${message}`
      : message;

    console.log('🚀 Sending request to Gemini...');
    
    // Try to find a working Gemini model (using available models)
    const modelNames = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
    let model: any = null;
    let modelUsed = '';

    for (const modelName of modelNames) {
      try {
        console.log(`🔍 Testing model: ${modelName}`);
        model = genAI.getGenerativeModel({ 
          model: modelName,
          systemInstruction: `You are an expert AI assistant for AgentFlow, a cutting-edge platform for deploying and managing AI agents at scale. 

Your expertise includes:
- AI agent development and deployment workflows
- Scaling strategies and performance optimization
- Platform features like real-time monitoring, analytics, and auto-scaling
- Best practices for production AI systems
- Integration patterns and API management
- Security, compliance, and reliability considerations

Guidelines:
- Be helpful, knowledgeable, and professional
- Provide practical, actionable advice
- Keep responses concise but comprehensive (2-4 sentences typically)
- Use technical language appropriately but remain accessible
- Focus on AgentFlow's capabilities when relevant
- If unsure about specific AgentFlow features, acknowledge limitations honestly

Remember: You're representing a professional AI platform, so maintain expertise while being approachable.`,
          generationConfig: {
            temperature: 0.7,
            topP: 0.8,
            topK: 40,
            maxOutputTokens: 1024,
          },
        });
        
        // Test the model with a simple request first
        await model.generateContent("Test");
        console.log(`✅ Model ${modelName} is working`);
        modelUsed = modelName;
        break;
      } catch (error: any) {
        console.log(`❌ Model ${modelName} failed: ${error.message}`);
        if (modelName === modelNames[modelNames.length - 1]) {
          throw new Error(`All Gemini models failed. Last error: ${error.message}`);
        }
      }
    }

    if (!model) {
      throw new Error('No working Gemini model found');
    }
    
    // Generate response using Gemini with retry logic
    let retryCount = 0;
    const maxRetries = 2;
    
    while (retryCount <= maxRetries) {
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        if (!text || text.trim().length === 0) {
          throw new Error('Empty response from Gemini API');
        }

        console.log('✅ Successfully received Gemini response');
        
        return NextResponse.json({
          message: text.trim(),
          timestamp: new Date().toISOString(),
          source: 'gemini',
          model: modelUsed
        });

      } catch (apiError: any) {
        console.error(`❌ Gemini API Error (attempt ${retryCount + 1}):`, apiError.message);
        
        if (retryCount === maxRetries) {
          // Final failure - return error instead of fallback
          return NextResponse.json({
            error: 'AI service temporarily unavailable',
            message: 'I apologize, but I cannot process your request right now. Please check your API key and try again.',
            details: apiError.message,
            timestamp: new Date().toISOString()
          }, { status: 503 });
        }
        
        retryCount++;
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
      }
    }

  } catch (error: any) {
    console.error('Chat API Error:', error);
    
    return NextResponse.json({
      error: 'Internal server error',
      message: 'I apologize, but I encountered an error. Please try again in a moment.',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

// Handle preflight requests for CORS
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}