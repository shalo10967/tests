import { useCallback, useMemo } from 'react';
import PriceRow from './PriceRow';
import { useMockWebSocket } from '../hooks/useMockWebSocket';
import { useTradingLadderStore, useSymbol, useIsConnected } from '../store/tradingLadderStore';

const TICK_SIZE = 0.25;
const LEVELS_COUNT = 20;

// generates price levels around center price
function getPriceLevels(center: number): number[] {
  const half = Math.floor(LEVELS_COUNT / 2);
  const levels: number[] = [];
  
  for (let i = half; i >= -half; i--) {
    levels.push(center + i * TICK_SIZE);
  }
  return levels;
}

export default function TradingLadder() {
  const centerPrice = useTradingLadderStore(s => s.centerPrice);
  const symbol = useSymbol();
  const isConnected = useIsConnected();
  
  const { connect, disconnect } = useMockWebSocket();

  // cache price levels
  const priceLevels = useMemo(() => getPriceLevels(centerPrice), [centerPrice]);

  // TODO: integrate with real order system
  const handleOrder = useCallback((side: 'BUY' | 'SELL', price: number) => {
    console.log(`[Order] ${side} LIMIT @ ${price.toFixed(2)} - ${symbol}`);
    alert(`${side} LIMIT @ ${price.toFixed(2)}\nSymbol: ${symbol}`);
  }, [symbol]);

  return (
    <div className="flex flex-col bg-black rounded-lg overflow-hidden border border-neutral-800 w-80">
      {/* header */}
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-900 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-white">{symbol}</span>
          <span
            className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}
            title={isConnected ? 'Connected' : 'Disconnected'}
          />
        </div>
        <button
          onClick={isConnected ? disconnect : connect}
          className="px-3 py-1 text-xs font-medium rounded bg-neutral-700 hover:bg-neutral-600 text-white"
        >
          {isConnected ? 'Stop' : 'Start'}
        </button>
      </div>

      {/* column headers */}
      <div className="grid grid-cols-3 gap-px bg-neutral-800 text-xs font-semibold text-neutral-500 uppercase">
        <div className="px-3 py-2 text-center bg-neutral-900">Bid</div>
        <div className="px-3 py-2 text-center bg-neutral-900">Price</div>
        <div className="px-3 py-2 text-center bg-neutral-900">Ask</div>
      </div>

      {/* price rows */}
      <div className="flex flex-col gap-px bg-neutral-800">
        {priceLevels.map(price => (
          <PriceRow
            key={price}
            price={price}
            centerPrice={centerPrice}
            onOrder={handleOrder}
          />
        ))}
      </div>

      {/* footer */}
      <div className="px-4 py-2 bg-neutral-900 border-t border-neutral-800 text-xs text-neutral-600">
        <div className="flex justify-between">
          <span>Click Bid/Ask to place order</span>
          <span>{LEVELS_COUNT} levels</span>
        </div>
      </div>
    </div>
  );
}
