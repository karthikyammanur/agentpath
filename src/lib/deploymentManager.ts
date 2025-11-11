/**
 * AgentFlow Deployment Manager
 * Handles agent deployment, validation, and URL generation
 */

import { RateLimiterMemory } from 'rate-limiter-flexible';
import Joi from 'joi';
import crypto from 'crypto';
import { prisma } from './prisma';

// Rate limiter for deployments (5 deployments per hour per user)
const deploymentLimiter = new RateLimiterMemory({
  points: 5,
  duration: 3600, // 1 hour
});

// Rate limiter for agent executions (100 per hour per agent)
const executionLimiter = new RateLimiterMemory({
  points: 100,
  duration: 3600, // 1 hour
});

export interface DeploymentOptions {
  name: string;
  displayName: string;
  description: string;
  code: string;
  language: 'javascript' | 'python';
  entryPoint?: string;
  environmentVariables?: Record<string, string>;
  templateId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface DeploymentResult {
  success: boolean;
  agentId?: string;
  deploymentUrl?: string;
  error?: string;
}

/**
 * Code Validation Utilities
 */
export class CodeValidator {
  /**
   * Validate JavaScript code
   */
  static validateJavaScript(code: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Basic syntax validation using Function constructor
      new Function(code);
      
      // Check for required export patterns
      if (!code.includes('module.exports') && !code.includes('exports') && !code.includes('handler')) {
        errors.push('JavaScript agents must export a handler function via module.exports, exports, or define a global handler function');
      }

      // Check for dangerous patterns
      const dangerousPatterns = [
        /require\s*\(\s*['"]fs['"]/, // File system access
        /require\s*\(\s*['"]child_process['"]/, // Process spawning
        /require\s*\(\s*['"]os['"]/, // OS access
        /eval\s*\(/, // Code evaluation
        /Function\s*\(/, // Dynamic function creation
        /setTimeout\s*\(/, // Timers (could be used for DoS)
        /setInterval\s*\(/, // Intervals
        /while\s*\(\s*true\s*\)/, // Infinite loops
        /for\s*\(\s*;\s*;\s*\)/, // Infinite loops
      ];

      for (const pattern of dangerousPatterns) {
        if (pattern.test(code)) {
          warnings.push(`Potentially dangerous pattern detected: ${pattern.toString()}`);
        }
      }

      // Check code length (max 100KB)
      if (code.length > 100000) {
        errors.push('Code is too large (max 100KB allowed)');
      }

    } catch (syntaxError: any) {
      errors.push(`JavaScript syntax error: ${syntaxError.message}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate Python code
   */
  static validatePython(code: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for required function definitions
    if (!code.includes('def handler') && !code.includes('def execute') && !code.includes('def main')) {
      errors.push('Python agents must define a handler, execute, or main function');
    }

    // Check for dangerous imports and patterns
    const dangerousPatterns = [
      /import\s+os/, // OS access
      /from\s+os\s+import/, // OS access
      /import\s+subprocess/, // Process spawning
      /import\s+sys/, // System access
      /eval\s*\(/, // Code evaluation
      /exec\s*\(/, // Code execution
      /compile\s*\(/, // Code compilation
      /__import__\s*\(/, // Dynamic imports
      /open\s*\(/, // File operations
      /file\s*\(/, // File operations
      /while\s+True\s*:/, // Infinite loops
      /for\s+\w+\s+in\s+iter\s*\(/, // Potential infinite iterators
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(code)) {
        warnings.push(`Potentially dangerous pattern detected: ${pattern.toString()}`);
      }
    }

    // Check code length (max 100KB)
    if (code.length > 100000) {
      errors.push('Code is too large (max 100KB allowed)');
    }

    // Basic Python syntax validation (simplified)
    const lines = code.split('\n');
    let indentLevel = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.endsWith(':') && !line.startsWith('#')) {
        // This should increase indent level
        const nextLine = lines[i + 1];
        if (nextLine && !nextLine.startsWith('    ') && !nextLine.trim().startsWith('#')) {
          warnings.push(`Line ${i + 2}: Expected indentation after line ending with ':'`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate deployment options
   */
  static validateDeploymentOptions(options: DeploymentOptions): ValidationResult {
    const schema = Joi.object({
      name: Joi.string().alphanum().min(3).max(50).required()
        .messages({
          'string.alphanum': 'Agent name must contain only alphanumeric characters',
          'string.min': 'Agent name must be at least 3 characters',
          'string.max': 'Agent name must be less than 50 characters'
        }),
      displayName: Joi.string().min(3).max(100).required(),
      description: Joi.string().min(10).max(1000).required(),
      code: Joi.string().min(10).required(),
      language: Joi.string().valid('javascript', 'python').required(),
      entryPoint: Joi.string().optional(),
      environmentVariables: Joi.object().pattern(Joi.string(), Joi.string()).optional(),
      templateId: Joi.string().uuid().optional()
    });

    const { error } = schema.validate(options);
    
    if (error) {
      return {
        valid: false,
        errors: error.details.map(detail => detail.message),
        warnings: []
      };
    }

    return { valid: true, errors: [], warnings: [] };
  }
}

/**
 * Deployment Manager Main Class
 */
export class DeploymentManager {
  /**
   * Validate agent code before deployment
   */
  static async validateCode(code: string, language: string): Promise<ValidationResult> {
    switch (language.toLowerCase()) {
      case 'javascript':
      case 'js':
        return CodeValidator.validateJavaScript(code);
      
      case 'python':
      case 'py':
        return CodeValidator.validatePython(code);
      
      default:
        return {
          valid: false,
          errors: [`Unsupported language: ${language}`],
          warnings: []
        };
    }
  }

  /**
   * Create a new agent deployment
   */
  static async createDeployment(
    userId: string, 
    options: DeploymentOptions
  ): Promise<DeploymentResult> {
    try {
      // Check deployment rate limit
      const disableRateLimit =
        process.env.DISABLE_DEPLOY_RATE_LIMIT === 'true' ||
        process.env.NODE_ENV !== 'production';

      if (disableRateLimit) {
        // Skip limiter in test/dev environments when explicitly disabled
      } else {
        try {
          await deploymentLimiter.consume(`deploy:${userId}`);
        } catch (rejRes) {
          return {
            success: false,
            error: 'Deployment rate limit exceeded. Please try again later.'
          };
        }
      }

      // Validate deployment options
      const optionsValidation = CodeValidator.validateDeploymentOptions(options);
      if (!optionsValidation.valid) {
        return {
          success: false,
          error: `Validation failed: ${optionsValidation.errors.join(', ')}`
        };
      }

      // Validate code
      const codeValidation = await this.validateCode(options.code, options.language);
      if (!codeValidation.valid) {
        return {
          success: false,
          error: `Code validation failed: ${codeValidation.errors.join(', ')}`
        };
      }

      // Check if agent name already exists for this user
      const existingAgent = await prisma.agent.findFirst({
        where: {
          userId,
          name: options.name
        }
      });

      if (existingAgent) {
        return {
          success: false,
          error: 'An agent with this name already exists'
        };
      }

      // Create agent in database
      const agent = await prisma.agent.create({
        data: {
          userId,
          name: options.name,
          displayName: options.displayName,
          description: options.description,
          code: options.code,
          language: options.language,
          entryPoint: options.entryPoint,
          templateId: options.templateId,
          status: 'RUNNING', // Immediately mark as running
          environmentVariables: options.environmentVariables || {},
          deployedUrl: this.generateAgentUrl(options.name, userId)
        }
      });

      // Create deployment record
      await prisma.deployment.create({
        data: {
          agentId: agent.id,
          status: 'DEPLOYED',
          deployedAt: new Date(),
          deployedUrl: agent.deployedUrl!,
          environment: 'PRODUCTION',
          logs: ['Agent deployed successfully']
        }
      });

      return {
        success: true,
        agentId: agent.id,
        deploymentUrl: agent.deployedUrl!
      };

    } catch (error: any) {
      console.error('Deployment error:', error);
      console.error('Error details:', {
        message: error.message,
        name: error.name,
        code: error.code,
        stack: error.stack
      });
      return {
        success: false,
        error: 'Internal deployment error'
      };
    }
  }

  /**
   * Update an existing agent deployment
   */
  static async updateDeployment(
    agentId: string,
    userId: string,
    updates: Partial<DeploymentOptions>
  ): Promise<DeploymentResult> {
    try {
      // Check if agent exists and user owns it
      const agent = await prisma.agent.findFirst({
        where: {
          id: agentId,
          userId
        }
      });

      if (!agent) {
        return {
          success: false,
          error: 'Agent not found or access denied'
        };
      }

      // Validate code if provided
      if (updates.code && updates.language) {
        const codeValidation = await this.validateCode(updates.code, updates.language);
        if (!codeValidation.valid) {
          return {
            success: false,
            error: `Code validation failed: ${codeValidation.errors.join(', ')}`
          };
        }
      }

      // Update agent
      const updatedAgent = await prisma.agent.update({
        where: { id: agentId },
        data: {
          ...(updates.displayName && { displayName: updates.displayName }),
          ...(updates.description && { description: updates.description }),
          ...(updates.code && { code: updates.code }),
          ...(updates.language && { language: updates.language }),
          ...(updates.entryPoint && { entryPoint: updates.entryPoint }),
          ...(updates.environmentVariables && { environmentVariables: updates.environmentVariables }),
          updatedAt: new Date()
        }
      });

      // Create new deployment record
      await prisma.deployment.create({
        data: {
          agentId: agent.id,
          status: 'DEPLOYED',
          deployedAt: new Date(),
          deployedUrl: agent.deployedUrl!,
          environment: 'PRODUCTION',
          logs: ['Agent updated successfully']
        }
      });

      return {
        success: true,
        agentId: updatedAgent.id,
        deploymentUrl: updatedAgent.deployedUrl!
      };

    } catch (error: any) {
      console.error('Update deployment error:', error);
      return {
        success: false,
        error: 'Failed to update deployment'
      };
    }
  }

  /**
   * Generate a unique agent execution URL
   */
  static generateAgentUrl(agentName: string, userId: string): string {
    // Create a short hash from user ID and timestamp for uniqueness
    const hash = crypto
      .createHash('sha256')
      .update(`${userId}-${agentName}-${Date.now()}`)
      .digest('hex')
      .substring(0, 8);

    const sanitizedName = agentName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    
    // Return the path to the execution endpoint
    return `/api/agents/execute/${sanitizedName}-${hash}`;
  }

  /**
   * Get agent URL by agent ID
   */
  static async getAgentUrl(agentId: string): Promise<string | null> {
    try {
      const agent = await prisma.agent.findUnique({
        where: { id: agentId },
        select: { deployedUrl: true }
      });

      return agent?.deployedUrl || null;
    } catch (error) {
      console.error('Error getting agent URL:', error);
      return null;
    }
  }

  /**
   * Update agent status
   */
  static async updateAgentStatus(
    agentId: string, 
    status: 'DRAFT' | 'DEPLOYING' | 'RUNNING' | 'STOPPED' | 'ERROR'
  ): Promise<boolean> {
    try {
      await prisma.agent.update({
        where: { id: agentId },
        data: { status }
      });
      return true;
    } catch (error) {
      console.error('Error updating agent status:', error);
      return false;
    }
  }

  /**
   * Check execution rate limit for an agent
   */
  static async checkExecutionRateLimit(agentId: string): Promise<boolean> {
    try {
      await executionLimiter.consume(`execute:${agentId}`);
      return true;
    } catch (rejRes) {
      return false;
    }
  }

  /**
   * Get agent deployment statistics
   */
  static async getDeploymentStats(userId: string): Promise<{
    totalAgents: number;
    runningAgents: number;
    totalExecutions: number;
    deploymentsToday: number;
  }> {
    try {
      const [totalAgents, runningAgents, totalExecutions, deploymentsToday] = await Promise.all([
        prisma.agent.count({ where: { userId } }),
        prisma.agent.count({ where: { userId, status: 'RUNNING' } }),
        prisma.execution.count({ 
          where: { 
            agent: { userId } 
          } 
        }),
        prisma.deployment.count({
          where: {
            agent: { userId },
            deployedAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        })
      ]);

      return {
        totalAgents,
        runningAgents,
        totalExecutions,
        deploymentsToday
      };
    } catch (error) {
      console.error('Error getting deployment stats:', error);
      return {
        totalAgents: 0,
        runningAgents: 0,
        totalExecutions: 0,
        deploymentsToday: 0
      };
    }
  }
}

export default DeploymentManager;