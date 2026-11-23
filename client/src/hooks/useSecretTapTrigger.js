import { useRef } from 'react';

export function useSecretTapTrigger(onUnlock, tapsNeeded = 5, maxDelayMs = 2000) {
  const tapsRef = useRef([]);

  const handleSecretTap = () => {
    const now = Date.now();
    tapsRef.current = tapsRef.current.filter((timestamp) => now - timestamp <= maxDelayMs);
    tapsRef.current.push(now);

    if (tapsRef.current.length >= tapsNeeded) {
      tapsRef.current = [];
      onUnlock();
    }
  };

  return handleSecretTap;
}