import { z } from 'zod';

// Validation schemas
export const CreateAgentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  display_name: z.string().min(1, 'Display name is required').max(200, 'Display name must be less than 200 characters'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description must be less than 1000 characters'),
  code: z.string().optional(),
  template_id: z.string().uuid().optional(),
  configuration: z.record(z.string(), z.any()).default({}),
  environment_variables: z.record(z.string(), z.string()).default({}),
});

export const UpdateAgentSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  display_name: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(1000).optional(),
  code: z.string().optional(),
  status: z.enum(['draft', 'deploying', 'running', 'stopped', 'error']).optional(),
  deployed_url: z.string().url().optional().nullable(),
  configuration: z.record(z.string(), z.any()).optional(),
  environment_variables: z.record(z.string(), z.string()).optional(),
});

export const CreateDeploymentSchema = z.object({
  agentId: z.string().min(1, 'Agent ID is required'),
  environment: z.enum(['development', 'staging', 'production']).default('development'),
  build_info: z.record(z.string(), z.any()).default({}),
});

export const AgentStatusSchema = z.enum(['draft', 'deploying', 'running', 'stopped', 'error']);
export const DeploymentStatusSchema = z.enum(['pending', 'building', 'deployed', 'failed']);

// Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Utility functions for API responses
export function createSuccessResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
  };
}

export function createErrorResponse(error: string, statusCode?: number): ApiResponse {
  return {
    success: false,
    error,
  };
}

export function createPaginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): PaginatedResponse<T> {
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Error handling
export class ApiError extends Error {
  constructor(public message: string, public statusCode: number = 500) {
    super(message);
    this.name = 'ApiError';
  }
}

export function handleApiError(error: any): Response {
  console.error('API Error:', error);

  if (error instanceof ApiError) {
    return new Response(
      JSON.stringify(createErrorResponse(error.message)),
      { status: error.statusCode }
    );
  }

  if (error instanceof z.ZodError) {
    return new Response(
      JSON.stringify(createErrorResponse(`Validation error: ${error.issues.map((e: any) => e.message).join(', ')}`)),
      { status: 400 }
    );
  }

  return new Response(
    JSON.stringify(createErrorResponse('Internal server error')),
    { status: 500 }
  );
}

// Request helpers
export async function parseRequestBody<T>(request: Request, schema: z.ZodSchema<T>): Promise<T> {
  try {
    const body = await request.json();
    return schema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ApiError(`Validation error: ${error.issues.map((e: any) => e.message).join(', ')}`, 400);
    }
    throw new ApiError('Invalid request body', 400);
  }
}

export function getSearchParams(request: Request) {
  const url = new URL(request.url);
  return url.searchParams;
}

export function getPaginationParams(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10')));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

// Agent utilities
export function generateAgentSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
}

export function generateDeploymentUrl(agentName: string, userId: string): string {
  const slug = generateAgentSlug(agentName);
  const shortId = Math.random().toString(36).substring(2, 8);
  return `https://${slug}-${shortId}.agentflow.app`;
}

// Mock deployment service (in real app, this would integrate with actual deployment service)
export class DeploymentService {
  static async deployAgent(agent: any): Promise<{ url: string; logs: string[] }> {
    // Simulate deployment process
    const logs = [
      'Building agent...',
      'Installing dependencies...',
      'Running tests...',
      'Deploying to production...',
      'Deployment complete!',
    ];

    // Simulate deployment time
    await new Promise(resolve => setTimeout(resolve, 2000));

    const deploymentUrl = generateDeploymentUrl(agent.name, agent.user_id);

    return {
      url: deploymentUrl,
      logs,
    };
  }

  static async getDeploymentLogs(deploymentId: string): Promise<string[]> {
    // In real implementation, fetch from deployment service
    return [
      'Deployment started',
      'Building container...',
      'Deployment successful',
    ];
  }

  static async stopDeployment(deploymentId: string): Promise<boolean> {
    // In real implementation, stop the deployment
    return true;
  }
}

export default {
  CreateAgentSchema,
  UpdateAgentSchema,
  CreateDeploymentSchema,
  AgentStatusSchema,
  DeploymentStatusSchema,
  createSuccessResponse,
  createErrorResponse,
  createPaginatedResponse,
  ApiError,
  handleApiError,
  parseRequestBody,
  getSearchParams,
  getPaginationParams,
  generateAgentSlug,
  generateDeploymentUrl,
  DeploymentService,
};