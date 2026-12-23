import { useCallback, useEffect, useState } from 'react';

/** Load from the device, reload after changes, and report failures (private windows may block storage). */
export function useStore<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const fail = useCallback((e: unknown) => setError(e instanceof Error ? e.message : String(e)), []);
  const refresh = useCallback(() => load().then(setData, fail), [load, fail]);
  useEffect(() => void refresh(), [refresh]);
  /** Run a change, then show what is now stored. */
  const change = useCallback((work: () => Promise<unknown>) => work().then(() => (setError(undefined), refresh()), fail), [refresh, fail]);
  return { data, error, change };
}
