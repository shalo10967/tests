import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface PriceLevel {
  price: number;
  bidSize: number;
  askSize: number;
  lastBidSize: number;
  lastAskSize: number;
  bidUpdatedAt: number;
  askUpdatedAt: number;
}

interface LevelUpdate {
  price: number;
  bidSize?: number;
  askSize?: number;
}

interface Store {
  levels: Map<number, PriceLevel>;
  centerPrice: number;
  symbol: string;
  isConnected: boolean;
  updateLevels: (updates: LevelUpdate[]) => void;
  setConnected: (val: boolean) => void;
  reset: () => void;
}

const CENTER = 5250.00;
const TICK = 0.25;

// init levels with random data
function initLevels(): Map<number, PriceLevel> {
  const map = new Map<number, PriceLevel>();
  
  for (let i = 10; i >= -10; i--) {
    const price = CENTER + i * TICK;
    const bid = Math.floor(Math.random() * 290) + 10;
    const ask = Math.floor(Math.random() * 290) + 10;
    
    map.set(price, {
      price,
      bidSize: bid,
      askSize: ask,
      lastBidSize: bid,
      lastAskSize: ask,
      bidUpdatedAt: Date.now(),
      askUpdatedAt: Date.now(),
    });
  }
  return map;
}

export const useTradingLadderStore = create<Store>()(
  subscribeWithSelector((set) => ({
    levels: initLevels(),
    centerPrice: CENTER,
    symbol: 'ES',
    isConnected: false,

    updateLevels: (updates) => {
      set((state) => {
        const newMap = new Map(state.levels);
        const now = Date.now();

        for (const upd of updates) {
          const curr = newMap.get(upd.price);
          if (!curr) continue;

          newMap.set(upd.price, {
            ...curr,
            lastBidSize: curr.bidSize,
            lastAskSize: curr.askSize,
            bidSize: upd.bidSize ?? curr.bidSize,
            askSize: upd.askSize ?? curr.askSize,
            bidUpdatedAt: upd.bidSize !== undefined ? now : curr.bidUpdatedAt,
            askUpdatedAt: upd.askSize !== undefined ? now : curr.askUpdatedAt,
          });
        }

        return { levels: newMap };
      });
    },

    setConnected: (val) => set({ isConnected: val }),
    
    reset: () => set({ levels: initLevels(), isConnected: false }),
  }))
);

// selectors
export function usePriceLevel(price: number) {
  return useTradingLadderStore(s => s.levels.get(price));
}

export function useIsConnected() {
  return useTradingLadderStore(s => s.isConnected);
}

export function useSymbol() {
  return useTradingLadderStore(s => s.symbol);
}
