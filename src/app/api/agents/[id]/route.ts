import { NextRequest } from "next/se    // Check if the agent belongs to the authenticated user
    if (agent.user_id !== session.user.id) {
      return new Response(
        JSON.stringify(createErrorResponse("Forbidden")), 
        { status: 403 }
      )
    }

    return new Response(
      JSON.stringify(createSuccessResponse(agent)), 
      { status: 200 }
    )
  } catch (error) {
    console.error(`GET /api/agents/${id} error:`, error){ getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { AgentService } from "@/lib/supabase"
import { UpdateAgentSchema, createSuccessResponse, createErrorResponse } from "@/lib/api"

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/agents/[id] - Get a specific agent
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params
    
    if (!session?.user?.email) {
      return new Response(
        JSON.stringify(createErrorResponse("Unauthorized")), 
        { status: 401 }
      )
    }

    const agent = await AgentService.getAgentById(id)

    if (!agent) {
      return new Response(
        JSON.stringify(createErrorResponse("Agent not found")), 
        { status: 404 }
      )
    }

    // Check if the agent belongs to the authenticated user
    if (agent.userId !== session.user.id) {
      return new Response(
        JSON.stringify(createErrorResponse("Forbidden")), 
        { status: 403 }
      )
    }

    return new Response(
      JSON.stringify(createSuccessResponse(agent)), 
      { status: 200 }
    )
  } catch (error) {
    console.error(`GET /api/agents/${params.id} error:`, error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}

// PUT /api/agents/[id] - Update a specific agent
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params
    
    if (!session?.user?.email) {
      return new Response(
        JSON.stringify(createErrorResponse("Unauthorized")), 
        { status: 401 }
      )
    }

    const agent = await AgentService.getAgentById(id)

    if (!agent) {
      return new Response(
        JSON.stringify(createErrorResponse("Agent not found")), 
        { status: 404 }
      )
    }

    // Check if the agent belongs to the authenticated user
    if (agent.userId !== session.user.id) {
      return new Response(
        JSON.stringify(createErrorResponse("Forbidden")), 
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = UpdateAgentSchema.parse(body)

    // If updating the name, check for conflicts
    if (validatedData.name && validatedData.name !== agent.name) {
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
    }

    const updatedAgent = await AgentService.updateAgent(id, validatedData)

    return new Response(
      JSON.stringify(createSuccessResponse(updatedAgent)), 
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(
        JSON.stringify(createErrorResponse(`Validation error: ${error.issues.map(e => e.message).join(', ')}`)), 
        { status: 400 }
      )
    }

    console.error(`PUT /api/agents/${id} error:`, error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}

// DELETE /api/agents/[id] - Delete a specific agent
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params
    
    if (!session?.user?.email) {
      return new Response(
        JSON.stringify(createErrorResponse("Unauthorized")), 
        { status: 401 }
      )
    }

    const agent = await AgentService.getAgentById(id)

    if (!agent) {
      return new Response(
        JSON.stringify(createErrorResponse("Agent not found")), 
        { status: 404 }
      )
    }

    // Check if the agent belongs to the authenticated user
    if (agent.user_id !== session.user.id) {
      return new Response(
        JSON.stringify(createErrorResponse("Forbidden")), 
        { status: 403 }
      )
    }

    await AgentService.deleteAgent(id)

    return new Response(
      JSON.stringify(createSuccessResponse({ message: "Agent deleted successfully" })), 
      { status: 200 }
    )
  } catch (error) {
    console.error(`DELETE /api/agents/${id} error:`, error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}