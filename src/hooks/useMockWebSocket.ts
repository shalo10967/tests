import { useEffect, useRef, useCallback } from 'react';
import { useTradingLadderStore } from '../store/tradingLadderStore';

interface Config {
  minInterval?: number;
  maxInterval?: number;
  minUpdates?: number;
  maxUpdates?: number;
}

const defaults: Required<Config> = {
  minInterval: 3000,
  maxInterval: 6000,
  minUpdates: 10,
  maxUpdates: 20,
};

export function useMockWebSocket(config: Config = {}) {
  const opts = { ...defaults, ...config };
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const running = useRef(false);

  const { levels, updateLevels, setConnected, isConnected } = useTradingLadderStore();

  const genUpdates = useCallback(() => {
    const prices = Array.from(levels.keys());
    const count = Math.floor(Math.random() * (opts.maxUpdates - opts.minUpdates + 1)) + opts.minUpdates;
    
    // pick random prices without duplicates
    const selected = new Set<number>();
    while (selected.size < count && selected.size < prices.length) {
      const idx = Math.floor(Math.random() * prices.length);
      selected.add(prices[idx]);
    }

    const updates: { price: number; bidSize?: number; askSize?: number }[] = [];
    
    selected.forEach(price => {
      const lvl = levels.get(price);
      if (!lvl) return;

      // 70% chance to update each side
      const doBid = Math.random() > 0.3;
      const doAsk = Math.random() > 0.3;

      if (doBid || doAsk) {
        updates.push({
          price,
          ...(doBid && { bidSize: Math.max(0, lvl.bidSize + Math.floor(Math.random() * 100) - 50) }),
          ...(doAsk && { askSize: Math.max(0, lvl.askSize + Math.floor(Math.random() * 100) - 50) }),
        });
      }
    });

    return updates;
  }, [levels, opts.minUpdates, opts.maxUpdates]);

  const tick = useCallback(() => {
    if (!running.current) return;

    const delay = Math.floor(Math.random() * (opts.maxInterval - opts.minInterval + 1)) + opts.minInterval;

    timerRef.current = window.setTimeout(() => {
      rafRef.current = requestAnimationFrame(() => {
        const updates = genUpdates();
        if (updates.length) updateLevels(updates);
        tick();
      });
    }, delay);
  }, [opts.minInterval, opts.maxInterval, genUpdates, updateLevels]);

  const connect = useCallback(() => {
    if (running.current) return;
    running.current = true;
    setConnected(true);
    tick();
  }, [setConnected, tick]);

  const disconnect = useCallback(() => {
    running.current = false;
    setConnected(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, [setConnected]);

  // auto connect on mount
  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { connect, disconnect, isConnected };
}
