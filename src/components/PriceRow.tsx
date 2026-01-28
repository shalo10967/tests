import { memo, useCallback } from 'react';
import SizeCell from './SizeCell';
import PriceCell from './PriceCell';
import { usePriceLevel } from '../store/tradingLadderStore';

interface Props {
  price: number;
  centerPrice: number;
  onOrder: (side: 'BUY' | 'SELL', price: number) => void;
}

function PriceRow({ price, centerPrice, onOrder }: Props) {
  const data = usePriceLevel(price);
  
  const onBidClick = useCallback(() => onOrder('BUY', price), [price, onOrder]);
  const onAskClick = useCallback(() => onOrder('SELL', price), [price, onOrder]);

  if (!data) return null;

  const isCenter = price === centerPrice;

  return (
    <div className={`grid grid-cols-3 gap-px ${isCenter ? 'ring-1 ring-yellow-500/50' : ''}`}>
      <SizeCell
        size={data.bidSize}
        prevSize={data.lastBidSize}
        side="bid"
        updatedAt={data.bidUpdatedAt}
        onClick={onBidClick}
      />
      <PriceCell price={price} isCenter={isCenter} />
      <SizeCell
        size={data.askSize}
        prevSize={data.lastAskSize}
        side="ask"
        updatedAt={data.askUpdatedAt}
        onClick={onAskClick}
      />
    </div>
  );
}

export default memo(PriceRow, (prev, next) => {
  return prev.price === next.price && prev.centerPrice === next.centerPrice;
});
