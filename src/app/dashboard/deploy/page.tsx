'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import DeploymentWizard from '@/components/DeploymentWizard';

export default function DeployPage() {
  const router = useRouter();

  const handleDeploymentComplete = (url: string) => {
    router.push(`/dashboard/agents`);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto p-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-white/60 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </button>

        <h1 className="text-3xl font-semibold tracking-tight mb-8 text-white">Deploy Agent</h1>

        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-xl p-8">
          <DeploymentWizard onComplete={handleDeploymentComplete} />
        </div>
      </div>
    </div>
  );
}
