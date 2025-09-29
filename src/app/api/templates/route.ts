import { NextRequest } from "next/server"
import { TemplateService } from "@/lib/supabase"
import { createSuccessResponse, createErrorResponse } from "@/lib/api"

// GET /api/templates - Get all available templates
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get("page") || "1")
    const limit = parseInt(url.searchParams.get("limit") || "12")
    const category = url.searchParams.get("category")
    const isFeatured = url.searchParams.get("featured") === "true"
    const isTrending = url.searchParams.get("trending") === "true"
    const search = url.searchParams.get("search")

    const filters: any = {}
    if (category) filters.category = category
    if (isFeatured) filters.isFeatured = true
    if (isTrending) filters.isTrending = true

    const templates = await TemplateService.getTemplates(
      filters,
      search || undefined,
      page,
      limit
    )

    return new Response(
      JSON.stringify(createSuccessResponse(templates)), 
      { status: 200 }
    )
  } catch (error) {
    console.error("GET /api/templates error:", error)
    return new Response(
      JSON.stringify(createErrorResponse("Internal server error")), 
      { status: 500 }
    )
  }
}