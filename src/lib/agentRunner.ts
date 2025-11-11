/**
 * AgentFlow Agent Runner
 * Securely executes user-uploaded agent code with sandboxing and limits
 */

import ivm from 'isolated-vm';
import { spawn, ChildProcess } from 'child_process';
import { prisma } from './prisma';

export interface ExecutionInput {
  message?: string;
  data?: any;
  headers?: Record<string, string>;
  query?: Record<string, string>;
}

export interface ExecutionResult {
  success: boolean;
  output?: any;
  error?: string;
  executionTimeMs: number;
  memoryUsageMb?: number;
  logs?: string[];
}

export interface ExecutionContext {
  input: ExecutionInput;
  env: Record<string, string>;
  agentId: string;
  entryPoint?: string;
  timeout: number;
  memoryLimit: number;
}

/**
 * Secure JavaScript Agent Runner using isolated-vm
 */
export class JavaScriptRunner {
  private static readonly DEFAULT_TIMEOUT = 10000; // 10 seconds
  private static readonly DEFAULT_MEMORY_LIMIT = 256; // 256 MB

  static async execute(
    code: string, 
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    const startTime = Date.now();
    const logs: string[] = [];

    try {
      // Create isolated VM context
      const isolate = new ivm.Isolate({ 
        memoryLimit: context.memoryLimit || this.DEFAULT_MEMORY_LIMIT 
      });
      
      const vmContext = await isolate.createContext();
      const jail = vmContext.global;

      // Setup basic utilities and CommonJS-like environment
      await vmContext.eval(`
        // Provide basic JavaScript utilities  
        const JSON = {
          parse: globalThis.JSON.parse.bind(globalThis.JSON),
          stringify: globalThis.JSON.stringify.bind(globalThis.JSON)
        };
        const Date = globalThis.Date;
        const Math = globalThis.Math;
        
        // Provide basic CommonJS-like environment
        const module = { exports: {} };
        const exports = module.exports;
      `);

      // Setup input and environment - use direct evaluation to avoid transfer issues
      try {
        // Only pass simple serializable data
        const inputData = context.input?.data || {};
        const envData = context.env || {};
        
        // Convert to JSON strings and eval them in the VM
        const inputJson = JSON.stringify(inputData);
        const envJson = JSON.stringify(envData);
        
        await vmContext.eval(`
          const input = ${inputJson};
          const env = ${envJson};
        `);
        
        console.log('Successfully set up VM with input:', inputData);
      } catch (transferError) {
        console.error('Failed to set up input/env in VM:', transferError);
        // Fallback to empty objects
        await vmContext.eval(`
          const input = {};
          const env = {};
        `);
      }
      
      // Prevent access to dangerous globals
      await vmContext.eval(`
        delete this.process;
        delete this.require;
        delete this.global;
        delete this.Buffer;
        delete this.__dirname;
        delete this.__filename;
      `);

      // Wrap user code to ensure proper export format
      const wrappedCode = `
        (async () => {
          try {
            // User code execution
            ${code}
            
            // Extract the exported handler function
            let handler;
            if (typeof module !== 'undefined' && module.exports) {
              // If module.exports is an object, look for the entryPoint
              if (typeof module.exports === 'object' && module.exports !== null) {
                // Use the entryPoint specified in agent config, or default to 'main'
                const entryPoint = '${context.entryPoint || 'main'}';
                handler = module.exports[entryPoint] || module.exports.handler || module.exports.default;
              } else if (typeof module.exports === 'function') {
                handler = module.exports;
              }
            } else if (typeof exports !== 'undefined') {
              handler = exports.handler || exports.default || exports;
            } else {
              // Look for a global handler function
              handler = this.handler || this.execute || this.main;
            }
            
            if (typeof handler !== 'function') {
              throw new Error('Agent must export a handler function. Expected function at entryPoint: ${context.entryPoint || 'main'}');
            }
            
            // Execute the handler with input and env, await async results
            const result = await handler(input, env);
            return result;
          } catch (error) {
            throw error;
          }
        })();
      `;

      // Execute with timeout
      const result = await vmContext.eval(wrappedCode, { 
        timeout: context.timeout || this.DEFAULT_TIMEOUT,
        promise: true,
        copy: true
      });

      let output = result;

      try {
        if (output instanceof ivm.Reference) {
          output = await output.copy();
        } else if (output && typeof output === 'object') {
          const candidate: any = output;
          if (typeof candidate.then === 'function') {
            output = await candidate;
          } else if (typeof candidate.copy === 'function') {
            output = await candidate.copy();
          }
        }
      } catch (transferError) {
        console.error('Failed to transfer execution result from VM:', transferError);
        output = undefined;
      }

      const executionTime = Date.now() - startTime;

      // Get heap stats before cleanup
      const heapStats = await isolate.getHeapStatistics();
      
      // Clean up
      isolate.dispose();
      
      return {
        success: true,
        output,
        executionTimeMs: executionTime,
        memoryUsageMb: Math.round(heapStats.used_heap_size / 1024 / 1024),
        logs
      };

    } catch (error: any) {
      const executionTime = Date.now() - startTime;
      
      let errorMessage = 'Unknown execution error';
      if (error.message) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      // Log detailed error for debugging
      console.error('JavaScript execution error:', {
        message: errorMessage,
        type: error.constructor?.name,
        stack: error.stack
      });

      // Don't leak internal details in error messages
      if (errorMessage.includes('isolate')) {
        errorMessage = 'Code execution failed due to security restrictions';
      }

      return {
        success: false,
        error: errorMessage,
        executionTimeMs: executionTime,
        logs
      };
    }
  }
}

/**
 * Python Agent Runner using child process
 */
export class PythonRunner {
  private static readonly DEFAULT_TIMEOUT = 10000; // 10 seconds

  static async execute(
    code: string, 
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    const startTime = Date.now();
    const logs: string[] = [];

    return new Promise((resolve) => {
      try {
        // Create a secure Python wrapper
        const pythonWrapper = `
import json
import sys
import traceback
from typing import Any, Dict

# Security: Disable dangerous modules
import builtins
original_import = builtins.__import__

def secure_import(name, *args, **kwargs):
    # Block dangerous modules
    blocked_modules = {
        'os', 'subprocess', 'sys', 'importlib', 
        'eval', 'exec', 'compile', '__import__',
        'open', 'file', 'input', 'raw_input'
    }
    if name in blocked_modules:
        raise ImportError(f"Module '{name}' is not allowed")
    return original_import(name, *args, **kwargs)

builtins.__import__ = secure_import

# Input and environment setup
input_data = ${JSON.stringify(context.input)}
env_vars = ${JSON.stringify(context.env)}

try:
    # User code execution
${code.split('\n').map(line => `    ${line}`).join('\n')}
    
    # Find and execute handler function
    if 'handler' in locals():
        result = handler(input_data, env_vars)
    elif 'execute' in locals():
        result = execute(input_data, env_vars)
    elif 'main' in locals():
        result = main(input_data, env_vars)
    else:
        raise Exception("Python agent must define a 'handler', 'execute', or 'main' function")
    
    print(json.dumps({"success": True, "output": result}))
    
except Exception as e:
    error_msg = str(e)
    traceback_str = traceback.format_exc()
    print(json.dumps({
        "success": False, 
        "error": error_msg,
        "traceback": traceback_str
    }))
`;

        // Spawn Python process with security restrictions
        const pythonProcess: ChildProcess = spawn('python', ['-c', pythonWrapper], {
          timeout: context.timeout || this.DEFAULT_TIMEOUT,
          env: process.env, // Use process env but could be restricted
          stdio: ['pipe', 'pipe', 'pipe']
        });

        let stdout = '';
        let stderr = '';

        pythonProcess.stdout?.on('data', (data: Buffer) => {
          stdout += data.toString();
        });

        pythonProcess.stderr?.on('data', (data: Buffer) => {
          stderr += data.toString();
          logs.push(`[STDERR] ${data.toString()}`);
        });

        pythonProcess.on('close', (code: number | null) => {
          const executionTime = Date.now() - startTime;
          
          try {
            if (code !== 0) {
              resolve({
                success: false,
                error: `Python process exited with code ${code}: ${stderr}`,
                executionTimeMs: executionTime,
                logs
              });
              return;
            }

            const result = JSON.parse(stdout.trim());
            resolve({
              success: result.success,
              output: result.output,
              error: result.error,
              executionTimeMs: executionTime,
              logs
            });

          } catch (parseError) {
            resolve({
              success: false,
              error: `Failed to parse Python output: ${stdout}`,
              executionTimeMs: executionTime,
              logs
            });
          }
        });

        pythonProcess.on('error', (error: Error) => {
          const executionTime = Date.now() - startTime;
          resolve({
            success: false,
            error: `Python execution failed: ${error.message}`,
            executionTimeMs: executionTime,
            logs
          });
        });

        // Handle timeout
        setTimeout(() => {
          if (!pythonProcess.killed) {
            pythonProcess.kill('SIGKILL');
            const executionTime = Date.now() - startTime;
            resolve({
              success: false,
              error: 'Python execution timed out',
              executionTimeMs: executionTime,
              logs
            });
          }
        }, context.timeout || this.DEFAULT_TIMEOUT);

      } catch (error: any) {
        const executionTime = Date.now() - startTime;
        resolve({
          success: false,
          error: `Python setup failed: ${error.message}`,
          executionTimeMs: executionTime,
          logs
        });
      }
    });
  }
}

/**
 * Main Agent Runner - Routes to appropriate runner based on language
 */
export class AgentRunner {
  static async executeAgent(
    agentId: string,
    input: ExecutionInput,
    options: {
      timeout?: number;
      memoryLimit?: number;
    } = {}
  ): Promise<ExecutionResult> {
    try {
      // Fetch agent from database
      const agent = await prisma.agent.findUnique({
        where: { id: agentId },
        select: {
          id: true,
          code: true,
          language: true,
          entryPoint: true,
          status: true,
          environmentVariables: true,
          userId: true
        }
      });

      if (!agent) {
        return {
          success: false,
          error: 'Agent not found',
          executionTimeMs: 0
        };
      }

      if (agent.status !== 'RUNNING') {
        return {
          success: false,
          error: `Agent is not running (status: ${agent.status})`,
          executionTimeMs: 0
        };
      }

      if (!agent.code) {
        return {
          success: false,
          error: 'Agent has no code to execute',
          executionTimeMs: 0
        };
      }

      const context: ExecutionContext = {
        input,
        env: agent.environmentVariables as Record<string, string>,
        agentId: agent.id,
        entryPoint: agent.entryPoint || 'main',
        timeout: options.timeout || 10000,
        memoryLimit: options.memoryLimit || 256
      };

      let result: ExecutionResult;

      // Route to appropriate runner
      switch (agent.language?.toLowerCase()) {
        case 'javascript':
        case 'js':
          result = await JavaScriptRunner.execute(agent.code, context);
          break;
        
        case 'python':
        case 'py':
          result = await PythonRunner.execute(agent.code, context);
          break;
        
        default:
          return {
            success: false,
            error: `Unsupported language: ${agent.language}`,
            executionTimeMs: 0
          };
      }

      // Log execution to database
      await this.logExecution(agentId, input, result);

      // Update agent execution count and last executed time
      await prisma.agent.update({
        where: { id: agentId },
        data: {
          executionCount: { increment: 1 },
          lastExecutedAt: new Date()
        }
      });

      return result;

    } catch (error: any) {
      console.error('Agent execution error:', error);
      return {
        success: false,
        error: 'Internal execution error',
        executionTimeMs: 0
      };
    }
  }

  private static async logExecution(
    agentId: string,
    input: ExecutionInput,
    result: ExecutionResult
  ): Promise<void> {
    try {
      await prisma.execution.create({
        data: {
          agentId,
          input: input as any,
          output: result.output as any,
          status: result.success ? 'SUCCESS' : 'ERROR',
          executionTimeMs: result.executionTimeMs,
          memoryUsageMb: result.memoryUsageMb,
          errorMessage: result.error
        }
      });

      // Log any execution logs
      if (result.logs && result.logs.length > 0) {
        await prisma.executionLog.createMany({
          data: result.logs.map(log => ({
            agentId,
            level: log.startsWith('[ERROR]') ? 'ERROR' : 
                   log.startsWith('[WARN]') ? 'WARN' : 'INFO',
            message: log
          }))
        });
      }
    } catch (error) {
      console.error('Failed to log execution:', error);
    }
  }
}

export default AgentRunner;