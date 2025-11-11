'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  deployAgent,
  type DeployAgentRequest,
  type DeployAgentResponse,
} from '@/lib/api/agents';

const STAGE_SEQUENCE = ['building', 'deploying', 'starting'] as const;

type DeploymentStage = (typeof STAGE_SEQUENCE)[number] | 'idle' | 'completed' | 'error';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface DeploymentState {
  stage: DeploymentStage;
  isDeploying: boolean;
  error: string | null;
  deploymentResult: DeployAgentResponse | null;
}

export interface UseAgentDeploymentReturn extends DeploymentState {
  deploy: (data: DeployAgentRequest) => Promise<DeployAgentResponse>;
  reset: () => void;
  stages: Array<{ key: DeploymentStage; label: string; completed: boolean }>;
}

const STAGE_LABELS: Record<DeploymentStage, string> = {
  idle: 'Idle',
  building: 'Building agent bundle',
  deploying: 'Deploying agent',
  starting: 'Starting runtime',
  completed: 'Deployment complete',
  error: 'Deployment failed',
};

export function useAgentDeployment(): UseAgentDeploymentReturn {
  const [stage, setStage] = useState<DeploymentStage>('idle');
  const [isDeploying, setIsDeploying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deploymentResult, setDeploymentResult] = useState<DeployAgentResponse | null>(null);

  const reset = useCallback(() => {
    setStage('idle');
    setIsDeploying(false);
    setError(null);
    setDeploymentResult(null);
  }, []);

  const deploy = useCallback(
    async (data: DeployAgentRequest): Promise<DeployAgentResponse> => {
      setIsDeploying(true);
      setError(null);
      setDeploymentResult(null);
      setStage('building');

      try {
        for (const currentStage of STAGE_SEQUENCE) {
          setStage(currentStage);
          await sleep(1000);
        }

        const result = await deployAgent(data);

        setStage('starting');
        await sleep(1000);

        setDeploymentResult(result);
        setStage('completed');

        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Deployment failed';
        setError(message);
        setStage('error');
        throw err;
      } finally {
        setIsDeploying(false);
      }
    },
    []
  );

  const stages = useMemo(() => {
    const completedStages = new Set<DeploymentStage>();

    switch (stage) {
      case 'completed':
        completedStages.add('starting');
      // fall-through intended
      case 'starting':
        completedStages.add('deploying');
      // fall-through intended
      case 'deploying':
        completedStages.add('building');
      // fall-through intended
      case 'building':
        break;
      default:
        break;
    }

    return STAGE_SEQUENCE.map((key) => ({
      key,
      label: STAGE_LABELS[key],
      completed: completedStages.has(key),
    }));
  }, [stage]);

  return {
    deploy,
    reset,
    stage,
    isDeploying,
    error,
    deploymentResult,
    stages,
  };
}
