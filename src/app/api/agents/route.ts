import { NextRequest } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { AgentService } from "@/lib/supabase"
import { CreateAgentSchema, createSuccessResponse, createErrorResponse } from "@/lib/api"

// GET /api/agents - Get all agents for the authenticated user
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
    const status = url.searchParams.get("status") as string | null

    const filters = status ? { status } : {}
    
    const agents = await AgentService.getAgentsByUserId(
      session.user.id!,
      filters,
      page,
      limit
    )

    return new Response(
      JSON.stringify(createSuccessResponse(agents)), 
      { status: 200 }
    )
  } catch (error) {
    console.error("GET /api/agents error:", error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}

// POST /api/agents - Create a new agent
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
    const validatedData = CreateAgentSchema.parse(body)

    // Check if agent name already exists for this user
    const existingAgent = await AgentService.getAgentByName(
      session.user.id!,
      validatedData.name
    )

    if (existingAgent) {
      return new Response(
        JSON.stringify(createErrorResponse("An agent with this name already exists")), 
        { status: 409 }
      )
    }

    const agentData = {
      name: validatedData.name,
      display_name: validatedData.display_name,
      description: validatedData.description,
      code: validatedData.code,
      template_id: validatedData.template_id,
      user_id: session.user.id!,
      status: "draft" as const,
      configuration: validatedData.configuration || {},
      environment_variables: validatedData.environment_variables || {}
    }

    const agent = await AgentService.createAgent(agentData)

    return new Response(
      JSON.stringify(createSuccessResponse(agent)), 
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(
        JSON.stringify(createErrorResponse(`Validation error: ${error.issues.map(e => e.message).join(', ')}`)), 
        { status: 400 }
      )
    }

    console.error("POST /api/agents error:", error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}