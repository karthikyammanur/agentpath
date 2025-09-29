'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Settings,
  Rocket,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Copy,
  Loader2,
  AlertCircle,
  Globe,
  Clock,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import AgentUpload from '@/components/AgentUpload';

interface UploadedFile {
  file: File;
  id: string;
  type: 'python' | 'javascript' | 'typescript' | 'text' | 'other';
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

interface AgentConfig {
  name: string;
  description: string;
  entryPoint: string;
  environmentVariables: { key: string; value: string }[];
  runtime: 'python' | 'node';
}

interface DeploymentStage {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  duration?: number;
}

interface DeploymentWizardProps {
  onComplete?: (agentUrl: string) => void;
  className?: string;
}

const DeploymentWizard: React.FC<DeploymentWizardProps> = ({
  onComplete,
  className
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [agentConfig, setAgentConfig] = useState<AgentConfig>({
    name: '',
    description: '',
    entryPoint: '',
    environmentVariables: [{ key: '', value: '' }],
    runtime: 'python'
  });
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentStages, setDeploymentStages] = useState<DeploymentStage[]>([
    { id: 'building', name: 'Building', status: 'pending' },
    { id: 'deploying', name: 'Deploying', status: 'pending' },
    { id: 'starting', name: 'Starting', status: 'pending' },
    { id: 'live', name: 'Live', status: 'pending' }
  ]);
  const [deploymentComplete, setDeploymentComplete] = useState(false);
  const [agentUrl, setAgentUrl] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const steps = [
    { id: 'upload', title: 'Upload Files', icon: Upload },
    { id: 'configure', title: 'Configure', icon: Settings },
    { id: 'deploy', title: 'Deploy', icon: Rocket },
    { id: 'success', title: 'Success', icon: CheckCircle }
  ];

  const validateConfig = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!agentConfig.name.trim()) {
      errors.name = 'Agent name is required';
    }
    
    if (!agentConfig.description.trim()) {
      errors.description = 'Description is required';
    }
    
    if (!agentConfig.entryPoint.trim()) {
      errors.entryPoint = 'Entry point is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const generateAgentUrl = (): string => {
    const randomId = Math.random().toString(36).substring(2, 10);
    return `https://agentflow.dev/agents/${agentConfig.name.toLowerCase().replace(/\s+/g, '-')}-${randomId}`;
  };

  const simulateDeployment = useCallback(async (): Promise<void> => {
    console.log('Starting deployment simulation...');
    
    try {
      // Reset deployment state
      const initialStages: DeploymentStage[] = [
        { id: 'building', name: 'Building', status: 'pending' },
        { id: 'deploying', name: 'Deploying', status: 'pending' },
        { id: 'starting', name: 'Starting', status: 'pending' },
        { id: 'live', name: 'Live', status: 'pending' }
      ];
      
      setDeploymentStages(initialStages);
      
      // Process each stage
      for (let i = 0; i < initialStages.length; i++) {
        console.log(`Processing stage ${i}: ${initialStages[i].name}`);
        
        // Set current stage as active
        const activeStages = [...initialStages];
        activeStages[i] = { ...activeStages[i], status: 'active' };
        setDeploymentStages(activeStages);
        
        // Simulate stage duration (2-4 seconds)
        const duration = 2000 + Math.random() * 2000;
        console.log(`Stage ${i} will take ${duration}ms`);
        
        await new Promise(resolve => setTimeout(resolve, duration));
        
        // Complete current stage
        const completedStages = [...activeStages];
        completedStages[i] = { 
          ...completedStages[i], 
          status: 'completed',
          duration: Math.round(duration)
        };
        setDeploymentStages(completedStages);
      }
      
      // Generate agent URL and complete deployment
      const url = generateAgentUrl();
      console.log('Deployment complete, generated URL:', url);
      
      setAgentUrl(url);
      setDeploymentComplete(true);
      setIsDeploying(false);
      
      // Call completion callback
      if (onComplete) {
        onComplete(url);
      }
      
    } catch (error) {
      console.error('Deployment simulation failed:', error);
      setIsDeploying(false);
    }
  }, [agentConfig.name, onComplete]);

  const handleNext = () => {
    console.log('Next button clicked, current step:', currentStep);
    
    if (currentStep === 1 && !validateConfig()) {
      console.log('Config validation failed');
      return;
    }
    
    if (currentStep === 2 && !isDeploying && !deploymentComplete) {
      console.log('Starting deployment...');
      setIsDeploying(true);
      simulateDeployment();
    }
    
    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'success');
      case 1:
        return agentConfig.name && agentConfig.description && agentConfig.entryPoint;
      case 2:
        return true;
      default:
        return false;
    }
  };

  const addEnvironmentVariable = () => {
    setAgentConfig(prev => ({
      ...prev,
      environmentVariables: [...prev.environmentVariables, { key: '', value: '' }]
    }));
  };

  const updateEnvironmentVariable = (index: number, field: 'key' | 'value', value: string) => {
    setAgentConfig(prev => ({
      ...prev,
      environmentVariables: prev.environmentVariables.map((env, i) =>
        i === index ? { ...env, [field]: value } : env
      )
    }));
  };

  const removeEnvironmentVariable = (index: number) => {
    setAgentConfig(prev => ({
      ...prev,
      environmentVariables: prev.environmentVariables.filter((_, i) => i !== index)
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Upload Your Agent Files
              </h2>
              <p className="text-gray-600">
                Upload your Python, JavaScript, or TypeScript files to get started.
              </p>
            </div>
            
            <AgentUpload
              onFilesUploaded={setUploadedFiles}
              maxFiles={10}
            />
            
            {/* Progress indicator */}
            {uploadedFiles.length > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      canProceed() ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
                    }`}>
                      {canProceed() ? '✅' : '⏳'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {canProceed() ? 'Ready to Configure!' : 'Upload in Progress...'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {canProceed() 
                          ? `${uploadedFiles.filter(f => f.status === 'success').length} files uploaded successfully`
                          : `${uploadedFiles.length} files processing...`
                        }
                      </p>
                    </div>
                  </div>
                  
                  {canProceed() && (
                    <Button
                      onClick={handleNext}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
                    >
                      Configure Agent →
                    </Button>
                  )}
                </div>
                
                {/* File status list */}
                {uploadedFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {uploadedFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between text-sm bg-white rounded-lg p-2 border border-gray-100">
                        <span className="font-medium text-gray-700">{file.file.name}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          file.status === 'success' 
                            ? 'bg-green-100 text-green-800'
                            : file.status === 'error'
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {file.status === 'success' ? '✓ Complete' : 
                           file.status === 'error' ? '✗ Error' : 
                           `${file.progress}%`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Configure Your Agent
              </h2>
              <p className="text-gray-600">
                Set up your agent's configuration and environment.
              </p>
            </div>
            
            <div className="max-w-2xl mx-auto space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Agent Name *
                </label>
                <input
                  type="text"
                  value={agentConfig.name}
                  onChange={(e) => setAgentConfig(prev => ({ ...prev, name: e.target.value }))}
                  className={cn(
                    "w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200",
                    formErrors.name ? "border-red-300 bg-red-50" : "border-gray-300"
                  )}
                  placeholder="My Awesome Agent"
                />
                {formErrors.name && (
                  <p className="text-red-600 text-sm mt-1">{formErrors.name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={agentConfig.description}
                  onChange={(e) => setAgentConfig(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className={cn(
                    "w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200",
                    formErrors.description ? "border-red-300 bg-red-50" : "border-gray-300"
                  )}
                  placeholder="Describe what your agent does..."
                />
                {formErrors.description && (
                  <p className="text-red-600 text-sm mt-1">{formErrors.description}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Entry Point *
                </label>
                <select
                  value={agentConfig.entryPoint}
                  onChange={(e) => setAgentConfig(prev => ({ ...prev, entryPoint: e.target.value }))}
                  className={cn(
                    "w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200",
                    formErrors.entryPoint ? "border-red-300 bg-red-50" : "border-gray-300"
                  )}
                >
                  <option value="">Select entry point file</option>
                  {uploadedFiles.map((file) => (
                    <option key={file.id} value={file.file.name}>
                      {file.file.name}
                    </option>
                  ))}
                </select>
                {formErrors.entryPoint && (
                  <p className="text-red-600 text-sm mt-1">{formErrors.entryPoint}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Runtime
                </label>
                <select
                  value={agentConfig.runtime}
                  onChange={(e) => setAgentConfig(prev => ({ ...prev, runtime: e.target.value as 'python' | 'node' }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="python">Python 3.11</option>
                  <option value="node">Node.js 18</option>
                </select>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Environment Variables
                  </label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addEnvironmentVariable}
                  >
                    Add Variable
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {agentConfig.environmentVariables.map((env, index) => (
                    <div key={index} className="flex space-x-3">
                      <input
                        type="text"
                        value={env.key}
                        onChange={(e) => updateEnvironmentVariable(index, 'key', e.target.value)}
                        placeholder="KEY"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <input
                        type="text"
                        value={env.value}
                        onChange={(e) => updateEnvironmentVariable(index, 'value', e.target.value)}
                        placeholder="value"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeEnvironmentVariable(index)}
                        className="px-3"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {deploymentComplete ? 'Deployment Complete!' : 'Deploying Your Agent'}
              </h2>
              <p className="text-gray-600">
                {deploymentComplete 
                  ? 'Your agent is now live and ready to use.'
                  : 'Sit back while we build and deploy your agent to production.'
                }
              </p>
            </div>
            
            {!deploymentComplete && (
              <div className="max-w-md mx-auto space-y-4">
                {deploymentStages.map((stage, index) => (
                  <motion.div
                    key={stage.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center space-x-4 p-4 bg-white border rounded-lg"
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center",
                      stage.status === 'completed' && "bg-green-100",
                      stage.status === 'active' && "bg-blue-100",
                      stage.status === 'pending' && "bg-gray-100"
                    )}>
                      {stage.status === 'active' ? (
                        <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                      ) : stage.status === 'completed' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <p className={cn(
                        "font-medium",
                        stage.status === 'completed' && "text-green-900",
                        stage.status === 'active' && "text-blue-900",
                        stage.status === 'pending' && "text-gray-500"
                      )}>
                        {stage.name}
                      </p>
                      
                      {stage.status === 'completed' && stage.duration && (
                        <p className="text-sm text-gray-500">
                          Completed in {(stage.duration / 1000).toFixed(1)}s
                        </p>
                      )}
                      
                      {stage.status === 'active' && (
                        <p className="text-sm text-blue-600">
                          In progress...
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            
            {deploymentComplete && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-2xl mx-auto"
              >
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-4">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-green-900">
                        {agentConfig.name} is Live!
                      </h3>
                      <p className="text-green-700">
                        Your agent is now running in production.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-green-800 mb-2">
                        Agent URL
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={agentUrl}
                          readOnly
                          className="flex-1 px-3 py-2 bg-white border border-green-300 rounded-lg text-green-900"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(agentUrl)}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(agentUrl, '_blank')}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-green-200">
                      <div className="text-center">
                        <Globe className="w-6 h-6 text-green-600 mx-auto mb-1" />
                        <p className="text-sm font-medium text-green-900">Live</p>
                        <p className="text-xs text-green-700">Ready for requests</p>
                      </div>
                      <div className="text-center">
                        <Zap className="w-6 h-6 text-green-600 mx-auto mb-1" />
                        <p className="text-sm font-medium text-green-900">Auto-scaling</p>
                        <p className="text-xs text-green-700">Scales with demand</p>
                      </div>
                      <div className="text-center">
                        <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                        <p className="text-sm font-medium text-green-900">Monitored</p>
                        <p className="text-xs text-green-700">24/7 health checks</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={cn("max-w-4xl mx-auto", className)}>
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            
            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                    isActive && "bg-blue-600 text-white shadow-lg",
                    isCompleted && "bg-green-600 text-white",
                    !isActive && !isCompleted && "bg-gray-200 text-gray-500"
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={cn(
                    "text-sm font-medium mt-2 transition-colors duration-300",
                    isActive && "text-blue-600",
                    isCompleted && "text-green-600",
                    !isActive && !isCompleted && "text-gray-500"
                  )}>
                    {step.title}
                  </span>
                </div>
                
                {index < steps.length - 1 && (
                  <div className={cn(
                    "w-16 h-0.5 mx-4 transition-colors duration-300",
                    index < currentStep ? "bg-green-600" : "bg-gray-200"
                  )} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation - Always show except on final success step */}
      {currentStep !== steps.length - 1 && (
        <div className="flex justify-between mt-8 p-4 bg-white border border-gray-200 rounded-lg shadow-sm sticky bottom-4">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center space-x-4">
            {/* Debug info */}
            <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded">
              Step {currentStep + 1} of {steps.length} | 
              Files: {uploadedFiles.length} | 
              Can proceed: {canProceed() ? '✅' : '❌'}
            </div>
            
            <Button
              onClick={handleNext}
              disabled={!canProceed() || isDeploying}
              className={`flex items-center ${
                canProceed() 
                  ? 'bg-blue-600 hover:bg-blue-700' 
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {currentStep === 2 ? (
                <>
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
                </>
              ) : (
                <>
                  Continue to {steps[currentStep + 1]?.title}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Fallback navigation for debugging */}
      {currentStep === 0 && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">🔍 Upload Step Navigation</h4>
          <div className="flex items-center justify-between">
            <div className="text-sm text-yellow-700">
              Upload {uploadedFiles.length} files, then click Continue
            </div>
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              size="sm"
              className={canProceed() ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {canProceed() ? '✅ Ready to Configure' : '⏳ Upload Files First'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeploymentWizard;