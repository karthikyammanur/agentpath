'use client';

import { useCallback, useEffect, useState } from 'react';

import { DashboardStats, getDashboardStats } from '@/lib/api/dashboard';

interface DashboardDataState {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
}

export function useDashboardData() {
  const [{ stats, loading, error }, setState] = useState<DashboardDataState>({
    stats: null,
    loading: true,
    error: null,
  });

  const fetchStats = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const data = await getDashboardStats();
      setState({ stats: data, loading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard data';
      setState({ stats: null, loading: false, error: message });
    }
  }, []);

  useEffect(() => {
    void fetchStats();

    const interval = window.setInterval(() => {
      void fetchStats();
    }, 30_000);

    return () => window.clearInterval(interval);
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refresh: fetchStats,
  };
}
