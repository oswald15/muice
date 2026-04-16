import { useEffect, useState } from 'react';
import { computeMetricsAsync } from '../lib/api';
import type { DashboardMetrics } from '../lib/types';

const empty: DashboardMetrics = {
  clients: 0,
  pendingKyc: 0,
  pendingCredits: 0,
  totalSavings: 0,
  totalDeposits: 0,
  totalWithdrawals: 0,
  validatedKyc: 0
};

export function useDashboardData() {
  const [data, setData] = useState<DashboardMetrics>(empty);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setData(await computeMetricsAsync());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    window.addEventListener('storage', load);
    return () => window.removeEventListener('storage', load);
  }, []);

  return { data, loading, refresh: () => void load() };
}
