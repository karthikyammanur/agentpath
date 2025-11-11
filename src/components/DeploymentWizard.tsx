'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface AgentConfig {
  name: string;
  description: string;
  entryPoint: string;
  environmentVariables: { key: string; value: string }[];
  runtime: 'python' | 'node';
}

interface DeploymentWizardProps {
  onComplete?: (agentUrl: string) => void;
  className?: string;
}

const steps = ['Upload', 'Configure', 'Deploy'];

function DeploymentWizard({ onComplete, className }: DeploymentWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [agentConfig, setAgentConfig] = useState<AgentConfig>({
    name: '',
    description: '',
    entryPoint: 'main.py',
    environmentVariables: [{ key: '', value: '' }],
    runtime: 'python',
  });
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentComplete, setDeploymentComplete] = useState(false);
  const [agentUrl, setAgentUrl] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      setFiles(Array.from(e.dataTransfer.files));
    }
  };

  const addEnvVar = () => {
    setAgentConfig({
      ...agentConfig,
      environmentVariables: [...agentConfig.environmentVariables, { key: '', value: '' }],
    });
  };

  const updateEnvVar = (index: number, field: 'key' | 'value', val: string) => {
    const updated = [...agentConfig.environmentVariables];
    updated[index][field] = val;
    setAgentConfig({ ...agentConfig, environmentVariables: updated });
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const mockUrl = `https://agent-${Date.now()}.agentflow.dev`;
    setAgentUrl(mockUrl);
    setDeploymentComplete(true);
    setIsDeploying(false);
    setCurrentStep(3);
    onComplete?.(mockUrl);
  };

  const canProceed = () => {
    if (currentStep === 0) return files.length > 0;
    if (currentStep === 1) return agentConfig.name && agentConfig.entryPoint;
    return false;
  };

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    } else {
      handleDeploy();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    if (currentStep === 0) {
      return (
        <div>
          <h2 className="text-xl font-medium mb-4 text-white">Upload Files</h2>
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-white/20 rounded-lg p-12 text-center bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04] transition-all"
          >
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <p className="text-white/60 mb-2">Drop files here</p>
              <p className="text-sm text-white/40">or click to browse</p>
            </label>
          </div>

          {files.length > 0 && (
            <div className="mt-4 space-y-2">
              {files.map((file, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-white/70">{file.name}</span>
                  <span className="text-white/50">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (currentStep === 1) {
      return (
        <div>
          <h2 className="text-xl font-medium mb-6 text-white">Configure Agent</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2 text-white/80">Name</label>
              <input
                type="text"
                value={agentConfig.name}
                onChange={(e) => setAgentConfig({ ...agentConfig, name: e.target.value })}
                className="w-full px-3 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/[0.08] text-white placeholder:text-white/40 transition-all"
                placeholder="my-agent"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-white/80">Description</label>
              <input
                type="text"
                value={agentConfig.description}
                onChange={(e) => setAgentConfig({ ...agentConfig, description: e.target.value })}
                className="w-full px-3 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/[0.08] text-white placeholder:text-white/40 transition-all"
                placeholder="Optional"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-white/80">Entry Point</label>
              <input
                type="text"
                value={agentConfig.entryPoint}
                onChange={(e) => setAgentConfig({ ...agentConfig, entryPoint: e.target.value })}
                className="w-full px-3 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/[0.08] text-white placeholder:text-white/40 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-white/80">Runtime</label>
              <select
                value={agentConfig.runtime}
                onChange={(e) => setAgentConfig({ ...agentConfig, runtime: e.target.value as 'python' | 'node' })}
                className="w-full px-3 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/[0.08] text-white transition-all"
              >
                <option value="python" className="bg-black text-white">Python</option>
                <option value="node" className="bg-black text-white">Node.js</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm text-white/80">Environment Variables</label>
                <button
                  onClick={addEnvVar}
                  className="text-sm text-blue-400 hover:text-blue-300 hover:underline"
                >
                  Add Variable
                </button>
              </div>
              <div className="space-y-2">
                {agentConfig.environmentVariables.map((env, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="KEY"
                      value={env.key}
                      onChange={(e) => updateEnvVar(index, 'key', e.target.value)}
                      className="flex-1 px-3 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder:text-white/40 transition-all"
                    />
                    <input
                      type="text"
                      placeholder="value"
                      value={env.value}
                      onChange={(e) => updateEnvVar(index, 'value', e.target.value)}
                      className="flex-1 px-3 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder:text-white/40 transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }
    if (currentStep === 2) {
      return (
        <div>
          <h2 className="text-xl font-medium mb-6 text-white">Deploy</h2>
          {isDeploying ? (
            <div className="text-center py-12">
              <p className="text-white/60">Deploying...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-lg">
                <p className="text-sm text-white/60 mb-2">Ready to deploy:</p>
                <p className="font-mono text-sm text-white">{agentConfig.name}</p>
              </div>
              <p className="text-sm text-white/60">
                Click Deploy to start deployment process
              </p>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === 3) {
      return (
        <div>
          <div className="text-center py-8">
            <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mb-4" />
            <h2 className="text-xl font-medium mb-4 text-white">Deployed</h2>
            
            <div className="max-w-md mx-auto space-y-4">
              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-lg">
                <p className="text-sm text-white/60 mb-2">Agent URL:</p>
                <p className="font-mono text-sm break-all text-white/80">{agentUrl}</p>
              </div>

              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => navigator.clipboard.writeText(agentUrl)}
                  className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-sm text-white transition-all"
                >
                  Copy
                </button>
                <button
                  onClick={() => router.push('/dashboard/agents')}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white rounded-lg text-sm shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
                >
                  View Agent
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
  };

  if (deploymentComplete && currentStep === 3) {
    return renderStepContent();
  }

  return (
    <div className={className}>
      <div className="mb-8 flex items-center justify-center">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                  index === currentStep
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                    : index < currentStep
                    ? 'bg-green-500 text-white'
                    : 'bg-white/10 text-white/40'
                }`}
              >
                {index < currentStep ? '✓' : ''}
              </div>
              <span className="text-xs mt-2 text-white/60">{step}</span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-16 h-[1px] mx-4 ${
                  index < currentStep ? 'bg-blue-500' : 'bg-white/10'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="min-h-[400px]">{renderStepContent()}</div>

      {currentStep < 3 && (
        <div className="flex justify-between border-t border-white/10 pt-6 mt-8">
          <button
            onClick={handleBack}
            disabled={currentStep === 0 || isDeploying}
            className="px-4 py-2 text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={!canProceed() && currentStep !== 2 || isDeploying}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
          >
            {currentStep === 2 ? 'Deploy' : 'Next'}
          </button>
        </div>
      )}
    </div>
  );
}

export default DeploymentWizard;
