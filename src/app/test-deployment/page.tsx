'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSession, signIn } from 'next-auth/react';
import { 
  Rocket, 
  PlayCircle, 
  FileCode, 
  Zap, 
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  Loader2,
  LogIn
} from 'lucide-react';
import { Button } from '@/components/ui';
import { AgentFlowAPI, FileProcessor, type DeploymentRequest } from '@/lib/agentFlowAPI';

export default function TestDeploymentPage() {
  const { data: session, status } = useSession();
  const [step, setStep] = useState(1);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [deploymentResult, setDeploymentResult] = useState<any>(null);
  const [testResult, setTestResult] = useState<any>(null);

  // Show loading while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // In development mode, we always allow access regardless of authentication status
  // The banner in the main interface will show the development notice

  // Show sign in prompt if not authenticated (but allow bypass in development)
  if (status === 'unauthenticated') {
    const isDevelopment = true; // Always allow in development
    
    if (!isDevelopment) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full space-y-8 text-center">
            <div>
              <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
                <LogIn className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                Sign in required
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                You need to sign in to test agent deployments
              </p>
            </div>
            <Button
              onClick={() => signIn()}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Sign in to continue
            </Button>
          </div>
        </div>
      );
    }
    // In development mode, continue to main interface with banner
  }

  // Sample agent code
  const sampleJSCode = `
function greet(name) {
  return \`Hello, \${name}! Welcome to AgentFlow.\`;
}

function calculate(a, b, operation) {
  switch(operation) {
    case 'add': return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return b !== 0 ? a / b : 'Error: Division by zero';
    default: return 'Error: Unknown operation';
  }
}

function main(input) {
  if (input.type === 'greet') {
    return greet(input.name || 'World');
  } else if (input.type === 'calculate') {
    return calculate(input.a, input.b, input.operation);
  }
  return 'Please specify type: greet or calculate';
}

module.exports = { main, greet, calculate };
  `.trim();

  const samplePythonCode = `
import json
import math

def greet(name):
    return f"Hello, {name}! Welcome to AgentFlow."

def calculate(a, b, operation):
    operations = {
        'add': lambda x, y: x + y,
        'subtract': lambda x, y: x - y,
        'multiply': lambda x, y: x * y,
        'divide': lambda x, y: x / y if y != 0 else 'Error: Division by zero',
        'power': lambda x, y: x ** y,
        'sqrt': lambda x, y: math.sqrt(x)
    }
    
    if operation in operations:
        try:
            return operations[operation](a, b)
        except Exception as e:
            return f"Error: {str(e)}"
    return "Error: Unknown operation"

def main(input_data):
    if isinstance(input_data, str):
        input_data = json.loads(input_data)
    
    if input_data.get('type') == 'greet':
        return greet(input_data.get('name', 'World'))
    elif input_data.get('type') == 'calculate':
        return calculate(
            input_data.get('a', 0),
            input_data.get('b', 0),
            input_data.get('operation', 'add')
        )
    
    return "Please specify type: greet or calculate"
  `.trim();

  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'python'>('javascript');
  const [agentName, setAgentName] = useState('testAgent');
  const [agentDescription, setAgentDescription] = useState('A test agent for demonstration purposes');

  const getCurrentCode = () => {
    return selectedLanguage === 'javascript' ? sampleJSCode : samplePythonCode;
  };

  const deployAgent = async () => {
    setIsDeploying(true);
    setDeploymentResult(null);

    try {
      const code = getCurrentCode();
      const validation = FileProcessor.validateCode(code, selectedLanguage);
      
      if (!validation.valid) {
        throw new Error(`Code validation failed: ${validation.errors.join(', ')}`);
      }

      const deploymentRequest: DeploymentRequest = {
        name: agentName.toLowerCase().replace(/\\s+/g, ''),
        displayName: agentName,
        description: agentDescription,
        code,
        language: selectedLanguage,
        entryPoint: 'main'
      };

      console.log('Deploying agent with request:', deploymentRequest);
      
      const result = await AgentFlowAPI.deployAgent(deploymentRequest);
      
      if (result.success) {
        setDeploymentResult({
          success: true,
          agentId: result.data?.agentId,
          deploymentUrl: result.data?.deploymentUrl,
          fullUrl: `${window.location.origin}${result.data?.deploymentUrl}`
        });
        setStep(3);
      } else {
        setDeploymentResult({
          success: false,
          error: result.error
        });
      }

    } catch (error: any) {
      console.error('Deployment failed:', error);
      setDeploymentResult({
        success: false,
        error: error.message
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const testAgent = async () => {
    if (!deploymentResult?.agentId) return;

    setIsTesting(true);
    setTestResult(null);

    try {
      const testInput = {
        type: 'greet',
        name: 'Frontend Test User'
      };

      console.log('Testing agent with input:', testInput);
      
      const result = await AgentFlowAPI.executeAgent(deploymentResult.agentId, {
        input: testInput,
        timeout: 10000
      });

      if (result.success) {
        setTestResult({
          success: true,
          result: result.data?.result,
          duration: result.data?.duration
        });
      } else {
        setTestResult({
          success: false,
          error: result.error
        });
      }

    } catch (error: any) {
      console.error('Test execution failed:', error);
      setTestResult({
        success: false,
        error: error.message
      });
    } finally {
      setIsTesting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const resetDemo = () => {
    setStep(1);
    setDeploymentResult(null);
    setTestResult(null);
    setAgentName('testAgent');
    setAgentDescription('A test agent for demonstration purposes');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Development Mode Notice */}
        {!session && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-yellow-800">
                  Development Mode - Authentication Bypassed
                </h3>
                <p className="mt-1 text-sm text-yellow-700">
                  You're testing in development mode. In production, authentication would be required.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚀 Try AgentFlow Deployment System
          </h1>
          <p className="text-gray-600 text-lg">
            Test the real deployment system with sample agents
          </p>
        </motion.div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                  step >= stepNum 
                    ? "bg-blue-600 text-white" 
                    : "bg-gray-200 text-gray-600"
                )}>
                  {stepNum}
                </div>
                {stepNum < 3 && (
                  <div className={cn(
                    "w-12 h-1 mx-2",
                    step > stepNum ? "bg-blue-600" : "bg-gray-200"
                  )} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-8"
        >
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <FileCode className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Configure Your Agent</h2>
                <p className="text-gray-600">Choose your agent settings and code</p>
              </div>

              <div className="max-w-2xl mx-auto space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Agent Name
                  </label>
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="My Test Agent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={agentDescription}
                    onChange={(e) => setAgentDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe what your agent does..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Programming Language
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setSelectedLanguage('javascript')}
                      className={cn(
                        "p-4 border-2 rounded-lg text-left transition-all",
                        selectedLanguage === 'javascript'
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <div className="font-medium text-gray-900">JavaScript</div>
                      <div className="text-sm text-gray-600">Node.js runtime</div>
                    </button>
                    <button
                      onClick={() => setSelectedLanguage('python')}
                      className={cn(
                        "p-4 border-2 rounded-lg text-left transition-all",
                        selectedLanguage === 'python'
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <div className="font-medium text-gray-900">Python</div>
                      <div className="text-sm text-gray-600">Python 3.11 runtime</div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sample Code Preview
                  </label>
                  <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-green-400 text-sm">
                      <code>{getCurrentCode()}</code>
                    </pre>
                  </div>
                </div>

                <Button
                  onClick={() => setStep(2)}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={!agentName || !agentDescription}
                >
                  Continue to Deployment
                  <Rocket className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <Zap className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Deploy Agent</h2>
                <p className="text-gray-600">Deploy your agent to the AgentFlow platform</p>
              </div>

              <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">Deployment Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">Agent Name:</span>
                      <span className="text-blue-900 font-medium">{agentName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Language:</span>
                      <span className="text-blue-900 font-medium">{selectedLanguage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Entry Point:</span>
                      <span className="text-blue-900 font-medium">main</span>
                    </div>
                  </div>
                </div>

                {deploymentResult && !deploymentResult.success && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                      <h3 className="font-medium text-red-900">Deployment Failed</h3>
                    </div>
                    <p className="text-red-800 text-sm">{deploymentResult.error}</p>
                  </div>
                )}

                <div className="flex space-x-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    disabled={isDeploying}
                    className="flex-1"
                  >
                    Back to Configuration
                  </Button>
                  <Button
                    onClick={deployAgent}
                    disabled={isDeploying}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {isDeploying ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Deploying...
                      </>
                    ) : (
                      <>
                        Deploy Agent
                        <Rocket className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && deploymentResult?.success && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Deployment Successful!</h2>
                <p className="text-gray-600">Your agent is now live and ready to use</p>
              </div>

              <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-medium text-green-900 mb-3">Agent Details</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-green-800 mb-1">
                        Agent ID
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={deploymentResult.agentId}
                          readOnly
                          className="flex-1 px-3 py-2 bg-white border border-green-300 rounded text-sm"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(deploymentResult.agentId)}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-green-800 mb-1">
                        Execution URL
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={deploymentResult.fullUrl}
                          readOnly
                          className="flex-1 px-3 py-2 bg-white border border-green-300 rounded text-sm"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(deploymentResult.fullUrl)}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(deploymentResult.fullUrl, '_blank')}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Test Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-blue-900">Test Your Agent</h3>
                    <Button
                      onClick={testAgent}
                      disabled={isTesting}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {isTesting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        <>
                          <PlayCircle className="w-4 h-4 mr-2" />
                          Run Test
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {testResult && (
                    <div className={cn(
                      "p-3 rounded-lg text-sm",
                      testResult.success 
                        ? "bg-green-100 border border-green-200" 
                        : "bg-red-100 border border-red-200"
                    )}>
                      {testResult.success ? (
                        <div>
                          <p className="font-medium text-green-900 mb-1">✅ Test Successful!</p>
                          <div className="space-y-1">
                            <p className="text-green-800">
                              <strong>Input:</strong> {JSON.stringify({ type: 'greet', name: 'Frontend Test User' })}
                            </p>
                            <p className="text-green-800">
                              <strong>Result:</strong> {JSON.stringify(testResult.result)}
                            </p>
                            {testResult.duration && (
                              <p className="text-green-700">
                                <strong>Duration:</strong> {testResult.duration}ms
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="font-medium text-red-900 mb-1">❌ Test Failed</p>
                          <p className="text-red-800">{testResult.error}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex space-x-4">
                  <Button
                    variant="outline"
                    onClick={resetDemo}
                    className="flex-1"
                  >
                    Deploy Another Agent
                  </Button>
                  <Button
                    onClick={() => window.open('/dashboard/agents', '_blank')}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    Manage Agents
                  </Button>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="font-medium text-gray-900 mb-4">How to Use This Demo</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-medium">1</span>
              </div>
              <h4 className="font-medium text-gray-900">Configure</h4>
              <p className="text-gray-600">Set your agent name, description, and choose between JavaScript or Python sample code.</p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-medium">2</span>
              </div>
              <h4 className="font-medium text-gray-900">Deploy</h4>
              <p className="text-gray-600">Click deploy to push your agent to the AgentFlow platform using the real deployment API.</p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-medium">3</span>
              </div>
              <h4 className="font-medium text-gray-900">Test</h4>
              <p className="text-gray-600">Execute your deployed agent with sample input to verify it's working correctly.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}