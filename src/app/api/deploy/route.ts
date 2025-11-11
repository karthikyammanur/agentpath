import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { DeploymentManager, DeploymentOptions } from "@/lib/deploymentManager"
import { prisma } from "@/lib/prisma"
import Joi from 'joi'

// Input validation schema for deployment
const deploymentSchema = Joi.object({
  name: Joi.string().alphanum().min(3).max(50).required(),
  displayName: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(10).max(1000).required(),
  code: Joi.string().min(10).required(),
  language: Joi.string().valid('javascript', 'python').required(),
  entryPoint: Joi.string().optional(),
  environmentVariables: Joi.object().optional(),
  templateId: Joi.string().uuid().optional()
});

// POST /api/deploy - Deploy a new agent
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Development mode: create a mock user if no session (for testing)
    let userId = session?.user?.id;
    if (!userId && process.env.NODE_ENV === 'development') {
      console.log('Development mode: Using mock user for testing');
      userId = 'dev-user-123';
      
      // Create the mock user if it doesn't exist
      try {
        await prisma.user.upsert({
          where: { id: userId },
          update: {},
          create: {
            id: userId,
            email: 'dev-user@example.com',
            name: 'Development User',
            username: 'dev-user'
          }
        });
      } catch (error) {
        console.log('Mock user already exists or error creating:', error);
      }
    }
    
    if (!userId) {
      return NextResponse.json({
        success: false,
        error: "Authentication required"
      }, { status: 401 });
    }

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: "Invalid JSON in request body"
      }, { status: 400 });
    }

    const { error, value } = deploymentSchema.validate(body);
    if (error) {
      return NextResponse.json({
        success: false,
        error: `Validation failed: ${error.details.map(d => d.message).join(', ')}`
      }, { status: 400 });
    }

    // Prepare deployment options
    const deploymentOptions: DeploymentOptions = {
      name: value.name,
      displayName: value.displayName,
      description: value.description,
      code: value.code,
      language: value.language,
      entryPoint: value.entryPoint,
      environmentVariables: value.environmentVariables,
      templateId: value.templateId
    };

    // Create deployment using DeploymentManager
    const result = await DeploymentManager.createDeployment(
      userId,
      deploymentOptions
    );

    if (result.success) {
      return NextResponse.json({
        success: true,
        data: {
          agentId: result.agentId,
          deploymentUrl: result.deploymentUrl,
          message: "Agent deployed successfully"
        }
      }, { status: 201 });
    } else {
      return NextResponse.json({
        success: false,
        error: result.error
      }, { status: 400 });
    }

  } catch (error: any) {
    console.error("POST /api/deploy error:", error);
    console.error("Error stack:", error.stack);
    console.error("Error details:", {
      message: error.message,
      name: error.name,
      code: error.code
    });
    return NextResponse.json({
      success: false,
      error: "Internal server error"
    }, { status: 500 });
  }
}

// GET /api/deploy - Get user's agents and deployments
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Development mode: create a mock user if no session (for testing)
    let userId = session?.user?.id;
    if (!userId && process.env.NODE_ENV === 'development') {
      console.log('Development mode: Using mock user for testing');
      userId = 'dev-user-123';
      
      // Create the mock user if it doesn't exist
      try {
        await prisma.user.upsert({
          where: { id: userId },
          update: {},
          create: {
            id: userId,
            email: 'dev-user@example.com',
            name: 'Development User',
            username: 'dev-user'
          }
        });
      } catch (error) {
        console.log('Mock user already exists or error creating:', error);
      }
    }
    
    if (!userId) {
      return NextResponse.json({
        success: false,
        error: "Authentication required"
      }, { status: 401 });
    }

    const url = new URL(request.url)
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit") || "10")));
    const status = url.searchParams.get("status");

    // Build where clause
    const where: any = { userId: userId };
    if (status) {
      where.status = status.toUpperCase();
    }

    // Get agents with pagination
    const [agents, totalCount, deploymentStats] = await Promise.all([
      prisma.agent.findMany({
        where,
        select: {
          id: true,
          name: true,
          displayName: true,
          description: true,
          language: true,
          status: true,
          deployedUrl: true,
          executionCount: true,
          lastExecutedAt: true,
          createdAt: true,
          updatedAt: true,
          deployments: {
            select: {
              id: true,
              status: true,
              deployedAt: true,
              environment: true
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          }
        },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.agent.count({ where }),
      DeploymentManager.getDeploymentStats(userId)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      success: true,
      data: {
        agents,
        stats: deploymentStats,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error: any) {
    console.error("GET /api/deploy error:", error);
    return NextResponse.json({
      success: false,
      error: "Internal server error"
    }, { status: 500 });
  }
}

// PUT /api/deploy - Update an existing agent
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Development mode: create a mock user if no session (for testing)
    let userId = session?.user?.id;
    if (!userId && process.env.NODE_ENV === 'development') {
      console.log('Development mode: Using mock user for testing');
      userId = 'dev-user-123';
      
      // Create the mock user if it doesn't exist
      try {
        await prisma.user.upsert({
          where: { id: userId },
          update: {},
          create: {
            id: userId,
            email: 'dev-user@example.com',
            name: 'Development User',
            username: 'dev-user'
          }
        });
      } catch (error) {
        console.log('Mock user already exists or error creating:', error);
      }
    }
    
    if (!userId) {
      return NextResponse.json({
        success: false,
        error: "Authentication required"
      }, { status: 401 });
    }

    const body = await request.json();
    const agentId = body.agentId;

    if (!agentId) {
      return NextResponse.json({
        success: false,
        error: "Agent ID is required"
      }, { status: 400 });
    }

    // Remove agentId from updates
    const { agentId: _, ...updates } = body;

    // Validate updates if provided
    if (Object.keys(updates).length > 0) {
      const updateSchema = Joi.object({
        displayName: Joi.string().min(3).max(100).optional(),
        description: Joi.string().min(10).max(1000).optional(),
        code: Joi.string().min(10).optional(),
        language: Joi.string().valid('javascript', 'python').optional(),
        entryPoint: Joi.string().optional(),
        environmentVariables: Joi.object().optional()
      });

      const { error } = updateSchema.validate(updates);
      if (error) {
        return NextResponse.json({
          success: false,
          error: `Validation failed: ${error.details.map(d => d.message).join(', ')}`
        }, { status: 400 });
      }
    }

    // Update deployment
    const result = await DeploymentManager.updateDeployment(
      agentId,
      userId,
      updates
    );

    if (result.success) {
      return NextResponse.json({
        success: true,
        data: {
          agentId: result.agentId,
          deploymentUrl: result.deploymentUrl,
          message: "Agent updated successfully"
        }
      });
    } else {
      return NextResponse.json({
        success: false,
        error: result.error
      }, { status: 400 });
    }

  } catch (error: any) {
    console.error("PUT /api/deploy error:", error);
    return NextResponse.json({
      success: false,
      error: "Internal server error"
    }, { status: 500 });
  }
}