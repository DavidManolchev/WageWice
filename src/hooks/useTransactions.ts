import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';

import { getErrorMessage } from '../api/client';
import { fetchTransactions } from '../api/transactionsApi';
import { useAuth } from '../context/AuthContext';
import type { Transaction } from '../types/models';

type Status = 'loading' | 'ready' | 'error';

export function useTransactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const hasLoaded = useRef(false);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent') => {
      if (!user) return;
      if (mode === 'initial') setStatus('loading');
      if (mode === 'refresh') setRefreshing(true);

      try {
        const data = await fetchTransactions(user.id);
        setTransactions(data);
        setError(null);
        setStatus('ready');
        hasLoaded.current = true;
      } catch (err) {
        setError(getErrorMessage(err));
        if (!hasLoaded.current) setStatus('error');
      } finally {
        setRefreshing(false);
      }
    },
    [user],
  );

  useFocusEffect(
    useCallback(() => {
      load(hasLoaded.current ? 'silent' : 'initial');
    }, [load]),
  );

  const refresh = useCallback(() => load('refresh'), [load]);
  const retry = useCallback(() => load('initial'), [load]);

  return { transactions, status, error, refreshing, refresh, retry };
}
