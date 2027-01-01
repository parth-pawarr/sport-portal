import { useEffect, useRef } from 'react';

export function useMatchPolling(
  fetcher,
  { enabled = true, intervalMs = 5000 } = {},
) {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!enabled) return undefined;

    const tick = async () => {
      if (document.visibilityState === 'hidden' || inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        await fetcherRef.current();
      } finally {
        inFlightRef.current = false;
      }
    };

    const timer = setInterval(tick, intervalMs);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled, intervalMs]);
}
