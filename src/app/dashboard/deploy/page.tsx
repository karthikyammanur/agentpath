'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Sparkles,
  Rocket,
  Zap,
  CheckCircle
} from 'lucide-react';
import DeploymentWizard from '@/components/DeploymentWizard';
import { Button } from '@/components/ui';

export default function DeployPage() {
  const router = useRouter();
  const [deploymentCompleted, setDeploymentCompleted] = useState(false);
  const [agentUrl, setAgentUrl] = useState('');

  const handleDeploymentComplete = (url: string) => {
    setAgentUrl(url);
    setDeploymentCompleted(true);
  };

  const features = [
    {
      icon: Zap,
      title: 'Instant Deployment',
      description: 'Deploy your agents in seconds with zero configuration'
    },
    {
      icon: Rocket,
      title: 'Auto-scaling',
      description: 'Automatically scales based on demand and usage patterns'
    },
    {
      icon: CheckCircle,
      title: 'Production Ready',
      description: 'Enterprise-grade infrastructure with 99.9% uptime SLA'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="w-px h-6 bg-gray-300" />
            <h1 className="text-xl font-semibold text-gray-900">Deploy Agent</h1>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Sparkles className="w-4 h-4" />
            <span>Deploy in under 30 seconds</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Features */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6 sticky top-8"
            >
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Why AgentFlow?
                </h2>
                <div className="space-y-4">
                  {features.map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="flex items-start space-x-3"
                    >
                      <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0">
                        <feature.icon className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 text-sm">
                          {feature.title}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          {feature.description}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Help Section */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-medium text-blue-900 text-sm mb-2">
                  Need Help?
                </h3>
                <p className="text-blue-700 text-sm mb-3">
                  Check our deployment guide or contact support if you need assistance.
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-blue-700 border-blue-300 hover:bg-blue-100"
                  >
                    View Documentation
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-blue-700 border-blue-300 hover:bg-blue-100"
                  >
                    Contact Support
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Deployment Wizard */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-xl border border-gray-200 shadow-sm p-8"
            >
              <DeploymentWizard onComplete={handleDeploymentComplete} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Success Actions - Only show when deployment is completed */}
      {deploymentCompleted && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-6 shadow-lg"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Agent Successfully Deployed!
                </h3>
                <p className="text-gray-600 text-sm">
                  Your agent is now live and ready to receive requests.
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
              >
                Back to Dashboard
              </Button>
              <Button
                onClick={() => router.push('/dashboard/agents')}
                className="flex items-center"
              >
                <Rocket className="w-4 h-4 mr-2" />
                Manage Agents
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}