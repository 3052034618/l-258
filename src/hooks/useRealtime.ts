import { useState, useEffect, useCallback, useRef } from 'react';

export function useRealtime<T>(
  fetchData: () => Promise<T>,
  interval: number = 5000,
  enabled: boolean = true
): {
  data: T | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
} {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const fetchDataRef = useRef(fetchData);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    fetchDataRef.current = fetchData;
  }, [fetchData]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const fetch = useCallback(async () => {
    if (!enabledRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDataRef.current();
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    
    if (enabled && interval > 0) {
      intervalRef.current = setInterval(fetch, interval);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetch, interval, enabled]);

  return { data, loading, error, lastUpdated, refresh: fetch };
}

export function useRealtimeValue<T>(
  initialValue: T,
  updateFn: (prev: T) => T,
  interval: number = 5000,
  enabled: boolean = true
): {
  value: T;
  lastUpdated: Date | null;
} {
  const [value, setValue] = useState<T>(initialValue);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const updateFnRef = useRef(updateFn);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    updateFnRef.current = updateFn;
  }, [updateFn]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const timer = setInterval(() => {
      setValue(prev => updateFnRef.current(prev));
      setLastUpdated(new Date());
    }, interval);

    return () => clearInterval(timer);
  }, [interval, enabled]);

  return { value, lastUpdated };
}
