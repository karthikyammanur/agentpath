import { NextRequest } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { AgentService, DeploymentService } from "@/lib/supabase"
import { 
  CreateDeploymentSchema, 
  createSuccessResponse, 
  createErrorResponse,
  DeploymentService as ApiDeploymentService 
} from "@/lib/api"
import { $Enums } from "@prisma/client"

type DeploymentStatus = $Enums.DeploymentStatus
type Environment = $Enums.Environment

// POST /api/deploy - Deploy an agent
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return new Response(
        JSON.stringify(createErrorResponse("Unauthorized")), 
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = CreateDeploymentSchema.parse(body)

    // Verify the agent exists and belongs to the user
    const agent = await AgentService.getAgentById(validatedData.agentId)

    if (!agent) {
      return new Response(
        JSON.stringify(createErrorResponse("Agent not found")), 
        { status: 404 }
      )
    }

    if (agent.user_id !== session.user.id) {
      return new Response(
        JSON.stringify(createErrorResponse("Forbidden")), 
        { status: 403 }
      )
    }

    // Create the deployment record
    const deployment = await DeploymentService.createDeployment({
      agentId: validatedData.agentId,
      environment: validatedData.environment,
      status: "PENDING" as DeploymentStatus,
      logs: [],
      buildInfo: {}
    })

    // Start the deployment process (async)
    if (deployment) {
      ApiDeploymentService.deployAgent(agent).catch((error: unknown) => {
        console.error(`Deployment ${deployment.id} failed:`, error)
      })
    }

    return new Response(
      JSON.stringify(createSuccessResponse(deployment)), 
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(
        JSON.stringify(createErrorResponse(`Validation error: ${error.issues.map(e => e.message).join(', ')}`)),
        { status: 400 }
      )
    }

    console.error("POST /api/deploy error:", error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}

// GET /api/deploy - Get deployments for the user's agents
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return new Response(
        JSON.stringify(createErrorResponse("Unauthorized")), 
        { status: 401 }
      )
    }

    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get("page") || "1")
    const limit = parseInt(url.searchParams.get("limit") || "10")
    const agentId = url.searchParams.get("agentId")
    const status = url.searchParams.get("status") as DeploymentStatus | null
    const environment = url.searchParams.get("environment") as Environment | null

    // If agentId is specified, verify ownership
    if (agentId) {
      const agent = await AgentService.getAgentById(agentId)
      if (!agent || agent.user_id !== session.user.id) {
        return new Response(
          JSON.stringify(createErrorResponse("Forbidden")), 
          { status: 403 }
        )
      }
    }

    const filters: any = {}
    if (status) filters.status = status
    if (environment) filters.environment = environment
    if (agentId) filters.agentId = agentId

    const deployments = await DeploymentService.getDeploymentsByUserId(
      session.user.id!,
      filters,
      page,
      limit
    )

    return new Response(
      JSON.stringify(createSuccessResponse(deployments)), 
      { status: 200 }
    )
  } catch (error) {
    console.error("GET /api/deploy error:", error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}