// Real deployment integration for DeploymentWizard
import { DeploymentOptions } from '@/lib/deploymentManager';

interface DeploymentRequest {
  name: string;
  displayName: string;
  description: string;
  code: string;
  language: 'javascript' | 'python';
  entryPoint?: string;
  environmentVariables?: Record<string, string>;
}

interface DeploymentResponse {
  success: boolean;
  data?: {
    agentId: string;
    deploymentUrl: string;
    message: string;
  };
  error?: string;
}

interface ExecutionRequest {
  input?: any;
  timeout?: number;
}

interface ExecutionResponse {
  success: boolean;
  data?: {
    result: any;
    executionId: string;
    duration: number;
  };
  error?: string;
}

export class AgentFlowAPI {
  private static baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  /**
   * Deploy a new agent using the real deployment system
   */
  static async deployAgent(request: DeploymentRequest): Promise<DeploymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/deploy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`
        };
      }

      return data;
    } catch (error) {
      console.error('Deployment API error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred'
      };
    }
  }

  /**
   * Execute an agent with the given input
   */
  static async executeAgent(agentId: string, request: ExecutionRequest): Promise<ExecutionResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/agents/${agentId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`
        };
      }

      return data;
    } catch (error) {
      console.error('Execution API error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred'
      };
    }
  }

  /**
   * Get list of deployed agents
   */
  static async getAgents(page: number = 1, limit: number = 10): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/deploy?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`
        };
      }

      return data;
    } catch (error) {
      console.error('Get agents API error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred'
      };
    }
  }

  /**
   * Test agent execution with sample data
   */
  static async testAgent(agentId: string, testInput?: any): Promise<ExecutionResponse> {
    const defaultTestInputs = {
      javascript: { type: 'greet', name: 'Test User' },
      python: { type: 'greet', name: 'Test User' }
    };

    return this.executeAgent(agentId, {
      input: testInput || defaultTestInputs.javascript,
      timeout: 10000
    });
  }
}

/**
 * Utility functions for file processing
 */
export class FileProcessor {
  /**
   * Extract code from uploaded files
   */
  static extractCodeFromFiles(files: File[]): Promise<{ code: string; language: string; entryPoint?: string }> {
    return new Promise((resolve, reject) => {
      if (files.length === 0) {
        reject(new Error('No files provided'));
        return;
      }

      // For simplicity, take the first supported file
      const supportedFile = files.find(file => 
        file.name.endsWith('.js') || 
        file.name.endsWith('.ts') || 
        file.name.endsWith('.py')
      );

      if (!supportedFile) {
        reject(new Error('No supported files found. Please upload .js, .ts, or .py files.'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const code = e.target?.result as string;
        const language = this.detectLanguage(supportedFile.name);
        const entryPoint = this.extractEntryPoint(code, language);

        resolve({ code, language, entryPoint });
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(supportedFile);
    });
  }

  /**
   * Detect programming language from file extension
   */
  static detectLanguage(filename: string): 'javascript' | 'python' {
    if (filename.endsWith('.py')) return 'python';
    if (filename.endsWith('.js') || filename.endsWith('.ts')) return 'javascript';
    return 'javascript'; // default
  }

  /**
   * Extract entry point function from code
   */
  static extractEntryPoint(code: string, language: string): string {
    if (language === 'python') {
      // Look for main function in Python
      if (code.includes('def main(')) return 'main';
      // Look for other common entry points
      const funcMatch = code.match(/def\s+(\w+)\s*\(/);
      return funcMatch ? funcMatch[1] : 'main';
    } else {
      // JavaScript/TypeScript
      if (code.includes('function main(') || code.includes('const main =') || code.includes('export { main }')) {
        return 'main';
      }
      // Look for exported functions
      const exportMatch = code.match(/module\.exports\s*=\s*\{\s*(\w+)/);
      if (exportMatch) return exportMatch[1];
      
      const funcMatch = code.match(/function\s+(\w+)\s*\(/);
      return funcMatch ? funcMatch[1] : 'main';
    }
  }

  /**
   * Validate code before deployment
   */
  static validateCode(code: string, language: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Basic validation
    if (!code.trim()) {
      errors.push('Code cannot be empty');
    }

    if (code.length > 100000) {
      errors.push('Code is too large (max 100KB)');
    }

    // Language-specific validation
    if (language === 'javascript') {
      if (!code.includes('module.exports') && !code.includes('export')) {
        errors.push('JavaScript code must export functions');
      }
    } else if (language === 'python') {
      if (!code.includes('def ')) {
        errors.push('Python code must contain function definitions');
      }
    }

    // Security validation - check for dangerous patterns
    const dangerousPatterns = [
      'eval(',
      'exec(',
      'fs.readFile',
      'fs.writeFile',
      'child_process',
      'subprocess',
      'os.system',
      'import os',
      'require("fs")',
      'process.exit'
    ];

    const foundDangerous = dangerousPatterns.filter(pattern => 
      code.toLowerCase().includes(pattern.toLowerCase())
    );

    if (foundDangerous.length > 0) {
      errors.push(`Dangerous patterns detected: ${foundDangerous.join(', ')}`);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

export type { DeploymentRequest, DeploymentResponse, ExecutionRequest, ExecutionResponse };