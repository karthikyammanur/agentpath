'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  Copy,
  ExternalLink,
  Play,
  Plus,
  RefreshCw,
  Square,
  Trash2,
  Zap,
} from 'lucide-react';

import {
  deleteAgent,
  listAgents,
  updateAgentStatus,
  type AgentSummary,
} from '@/lib/api/agents';
import { toast } from '@/lib/toast';

interface AgentWithProcessing extends AgentSummary {
  isProcessing?: boolean;
}

function formatDate(value: string) {
  try {
    return new Date(value).toLocaleString();
  } catch (error) {
    return value;
  }
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<AgentWithProcessing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAgents = useCallback(async () => {
    try {
      setError(null);
      const data = await listAgents();
      setAgents(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch agents';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAgents().catch((err) => {
      console.error('Initial agent fetch failed:', err);
    });
  }, [fetchAgents]);

  const runningAgents = useMemo(
    () => agents.filter((agent) => agent.status === 'RUNNING').length,
    [agents]
  );

  const stoppedAgents = useMemo(
    () => agents.filter((agent) => agent.status === 'STOPPED').length,
    [agents]
  );

  const deletingOrUpdating = useMemo(
    () => agents.some((agent) => agent.isProcessing),
    [agents]
  );

  const handleDelete = async (agentId: string) => {
    const proceed = typeof window === 'undefined' || window.confirm('Delete this agent permanently?');

    if (!proceed) {
      return;
    }

    try {
      setAgents((prev) =>
        prev.map((agent) =>
          agent.id === agentId ? { ...agent, isProcessing: true } : agent
        )
      );

      await deleteAgent(agentId);
      toast.success('Agent deleted successfully');
      await fetchAgents();
    } catch (err) {
      console.error('Failed to delete agent:', err);
      toast.error('Failed to delete agent');
      setAgents((prev) =>
        prev.map((agent) =>
          agent.id === agentId ? { ...agent, isProcessing: false } : agent
        )
      );
    }
  };

  const handleToggleStatus = async (agentId: string, currentStatus: AgentSummary['status']) => {
    const nextStatus = currentStatus === 'RUNNING' ? 'STOPPED' : 'RUNNING';

    try {
      setAgents((prev) =>
        prev.map((agent) =>
          agent.id === agentId ? { ...agent, isProcessing: true } : agent
        )
      );

      await updateAgentStatus(agentId, nextStatus);
      toast.success(`Agent ${nextStatus === 'RUNNING' ? 'started' : 'stopped'}`);
      await fetchAgents();
    } catch (err) {
      console.error('Failed to update agent status:', err);
      toast.error('Failed to update agent status');
      setAgents((prev) =>
        prev.map((agent) =>
          agent.id === agentId ? { ...agent, isProcessing: false } : agent
        )
      );
    }
  };

  const copyUrl = async (url: string | null) => {
    if (!url) {
      toast.error('This agent does not have a deployment URL yet');
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success('URL copied to clipboard');
    } catch (err) {
      console.error('Clipboard error:', err);
      toast.error('Failed to copy URL');
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await fetchAgents();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 rounded bg-white/5 animate-pulse" />
            <div className="h-4 w-64 rounded bg-white/5 animate-pulse" />
          </div>
          <div className="h-10 w-40 rounded bg-white/5 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-32 rounded-xl bg-white/[0.03] backdrop-blur-xl border border-white/10 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-48 animate-pulse rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/10" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-20 text-center">
        <p className="text-lg text-red-400">{error}</p>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 px-4 py-2 text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  if (agents.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-white" style={{ letterSpacing: '-0.02em' }}>
            Agents (0)
          </h1>
          <Link
            href="/dashboard/deploy"
            className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            Deploy
          </Link>
        </header>
        
        <div className="py-20 text-center space-y-4">
          <Bot className="w-16 h-16 text-white/20 mx-auto" />
          <h3 className="text-white text-lg font-semibold">No agents deployed yet</h3>
          <p className="text-white/60">
            Get started by deploying your first agent.
          </p>
          <Link href="/dashboard/deploy" className="inline-block text-blue-400 hover:text-blue-300 transition-colors duration-150">
            Deploy your first agent →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto p-8 space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white" style={{ letterSpacing: '-0.02em' }}>
          Agents ({agents.length})
        </h1>
        <Link
          href="/dashboard/deploy"
          className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
        >
          <Plus className="h-4 w-4" />
          Deploy
        </Link>
      </header>

      <section className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => {
          const isRunning = agent.status === 'RUNNING';
          const hasUrl = Boolean(agent.deploymentUrl);
          const createdDate = new Date(agent.createdAt);
          const daysAgo = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
          const timeDisplay = daysAgo === 0 ? 'today' : `${daysAgo}d ago`;

          return (
            <div
              key={agent.id}
              className="flex flex-col bg-white/[0.03] backdrop-blur-xl rounded-xl border border-white/10 hover:bg-white/[0.05] hover:border-white/20 p-6 transition-all duration-200"
            >
              {/* Status dot and header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <h3 className="text-lg font-medium text-white">{agent.name}</h3>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-white/60 mb-4 line-clamp-2 min-h-[40px]">
                {agent.description ?? 'No description provided.'}
              </p>

              {/* Metrics row */}
              <div className="text-xs text-white/40 mb-4 font-mono">
                {agent.executionCount} runs • {agent.runtime || 'Node'} • {timeDisplay}
              </div>

              {/* URL */}
              <div className="mb-4 pb-4 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-white/40">URL</span>
                  <button
                    type="button"
                    onClick={() => copyUrl(agent.deploymentUrl)}
                    className="text-white/60 hover:text-white transition-colors duration-200"
                    disabled={!hasUrl}
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-xs font-mono text-white/60 truncate">
                  {hasUrl ? agent.deploymentUrl : 'Not deployed'}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(agent.id, agent.status)}
                  disabled={agent.isProcessing}
                  className="text-blue-400 hover:text-blue-300 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isRunning ? 'Stop' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(agent.id)}
                  disabled={agent.isProcessing}
                  className="text-red-400 hover:text-red-300 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Delete
                </button>
                <Link
                  href={`/dashboard/agents/${agent.id}`}
                  className="text-white/60 hover:text-white transition-colors duration-200 ml-auto"
                >
                  View
                </Link>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}