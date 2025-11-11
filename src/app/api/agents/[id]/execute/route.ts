/**
 * Agent Execution Endpoint
 * POST /api/agents/[id]/execute
 * Executes deployed agent code with user input
 */

import { NextRequest, NextResponse } from 'next/server';
import Joi from 'joi';
import { AgentRunner, ExecutionInput } from '@/lib/agentRunner';
import { DeploymentManager } from '@/lib/deploymentManager';
import { prisma } from '@/lib/prisma';

// Input validation schema
const executionSchema = Joi.object({
  input: Joi.any().optional(),
  message: Joi.string().max(10000).optional(),
  data: Joi.any().optional(),
  headers: Joi.object().optional(),
  query: Joi.object().optional()
});

// API key validation (optional - for public agents)
async function validateApiKey(request: NextRequest): Promise<string | null> {
  const apiKey = request.headers.get('x-api-key') || 
                 request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!apiKey) return null;

  try {
    // Hash the API key to compare with stored hash
    const crypto = require('crypto');
    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    
    const apiKeyRecord = await prisma.apiKey.findFirst({
      where: {
        keyHash,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } }
        ]
      }
    });

    if (apiKeyRecord) {
      // Update last used timestamp
      await prisma.apiKey.update({
        where: { id: apiKeyRecord.id },
        data: { lastUsed: new Date() }
      });
      
      return apiKeyRecord.id;
    }
  } catch (error) {
    console.error('API key validation error:', error);
  }

  return null;
}

// Extract client information for logging
function getClientInfo(request: NextRequest) {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const clientIp = forwardedFor?.split(',')[0] || realIp || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  
  return { clientIp, userAgent };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  let agentId: string | null = null;

  try {
    const { id } = await params;
    const clientInfo = getClientInfo(request);

    // Parse request body
    let requestBody;
    try {
      requestBody = await request.json();
    } catch (error) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid JSON in request body',
          code: 'INVALID_REQUEST'
        }, 
        { status: 400 }
      );
    }

    // Validate input
    const { error, value } = executionSchema.validate(requestBody);
    if (error) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Input validation failed: ${error.details.map(d => d.message).join(', ')}`,
          code: 'VALIDATION_ERROR'
        }, 
        { status: 400 }
      );
    }

    // Find agent by ID or by deployed URL path
    let agent;
    if (id.includes('-')) {
      // This is a deployed URL path, find by deployedUrl
      agent = await prisma.agent.findFirst({
        where: {
          deployedUrl: { endsWith: id },
          status: 'RUNNING'
        },
        select: {
          id: true,
          userId: true,
          name: true,
          displayName: true,
          code: true,
          language: true,
          status: true,
          environmentVariables: true,
          executionCount: true
        }
      });
    } else {
      // Direct agent ID lookup
      agent = await prisma.agent.findUnique({
        where: { 
          id,
          status: 'RUNNING' 
        },
        select: {
          id: true,
          userId: true,
          name: true,
          displayName: true,
          code: true,
          language: true,
          status: true,
          environmentVariables: true,
          executionCount: true
        }
      });
    }

    if (!agent) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Agent not found or not running',
          code: 'AGENT_NOT_FOUND'
        }, 
        { status: 404 }
      );
    }

    agentId = agent.id;

    // Check rate limits
    const rateLimitPassed = await DeploymentManager.checkExecutionRateLimit(agent.id);
    if (!rateLimitPassed) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Rate limit exceeded. Please try again later.',
          code: 'RATE_LIMIT_EXCEEDED'
        }, 
        { status: 429 }
      );
    }

    // Optional API key validation (for future premium features)
    const apiKeyId = await validateApiKey(request);

    // Prepare execution input
    const executionInput: ExecutionInput = {
      message: value.message,
      data: value.input || value.data,  // Use input field if provided, fallback to data
      headers: value.headers,
      query: value.query
    };

    // Execute the agent
    const executionResult = await AgentRunner.executeAgent(
      agent.id, 
      executionInput,
      {
        timeout: 10000, // 10 seconds
        memoryLimit: 256 // 256 MB
      }
    );

    const responseTime = Date.now() - startTime;

    // Log execution for analytics
    try {
      await prisma.executionLog.create({
        data: {
          agentId: agent.id,
          level: executionResult.success ? 'INFO' : 'ERROR',
          message: `Agent execution ${executionResult.success ? 'completed' : 'failed'}`,
          metadata: {
            responseTimeMs: responseTime,
            memoryUsageMb: executionResult.memoryUsageMb,
            clientIp: clientInfo.clientIp,
            userAgent: clientInfo.userAgent,
            apiKeyUsed: !!apiKeyId
          }
        }
      });
    } catch (logError) {
      console.error('Failed to log execution:', logError);
    }

    // Return success response
    if (executionResult.success) {
      return NextResponse.json(
        {
          success: true,
          data: executionResult.output,
          agent: {
            id: agent.id,
            name: agent.displayName,
            language: agent.language
          },
          execution: {
            timeMs: executionResult.executionTimeMs,
            memoryMb: executionResult.memoryUsageMb
          }
        },
        { 
          status: 200,
          headers: {
            'X-Execution-Time': executionResult.executionTimeMs.toString(),
            'X-Agent-ID': agent.id
          }
        }
      );
    } else {
      return NextResponse.json(
        {
          success: false,
          error: executionResult.error || 'Agent execution failed',
          code: 'EXECUTION_ERROR',
          agent: {
            id: agent.id,
            name: agent.displayName,
            language: agent.language
          },
          execution: {
            timeMs: executionResult.executionTimeMs,
            memoryMb: executionResult.memoryUsageMb
          }
        },
        { 
          status: 500,
          headers: {
            'X-Execution-Time': executionResult.executionTimeMs.toString(),
            'X-Agent-ID': agent.id
          }
        }
      );
    }

  } catch (error: any) {
    console.error('Agent execution endpoint error:', error);
    
    const responseTime = Date.now() - startTime;

    // Log critical error
    if (agentId) {
      try {
        await prisma.executionLog.create({
          data: {
            agentId,
            level: 'ERROR',
            message: 'Critical execution error',
            metadata: {
              error: error.message,
              responseTimeMs: responseTime
            }
          }
        });
      } catch (logError) {
        console.error('Failed to log critical error:', logError);
      }
    }

    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      }, 
      { status: 500 }
    );
  }
}

// Handle GET requests with agent info
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Find agent by ID or deployed URL
    let agent;
    if (id.includes('-')) {
      agent = await prisma.agent.findFirst({
        where: {
          deployedUrl: { endsWith: id }
        },
        select: {
          id: true,
          name: true,
          displayName: true,
          description: true,
          language: true,
          status: true,
          executionCount: true,
          lastExecutedAt: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              username: true
            }
          }
        }
      });
    } else {
      agent = await prisma.agent.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          displayName: true,
          description: true,
          language: true,
          status: true,
          executionCount: true,
          lastExecutedAt: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              username: true
            }
          }
        }
      });
    }

    if (!agent) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Agent not found',
          code: 'AGENT_NOT_FOUND'
        }, 
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        name: agent.displayName,
        description: agent.description,
        language: agent.language,
        status: agent.status,
        executionCount: agent.executionCount,
        lastExecutedAt: agent.lastExecutedAt,
        createdAt: agent.createdAt,
        author: agent.user.name || agent.user.username
      }
    });

  } catch (error: any) {
    console.error('Agent info endpoint error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      }, 
      { status: 500 }
    );
  }
}

// OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
    },
  });
}