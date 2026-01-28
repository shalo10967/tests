import { memo } from 'react';

interface Props {
  price: number;
  isCenter?: boolean;
}

function PriceCell({ price, isCenter = false }: Props) {
  return (
    <div
      className={`
        px-3 py-1.5 text-center font-mono text-sm
        ${isCenter 
          ? 'bg-yellow-500/10 text-yellow-500 font-bold' 
          : 'bg-neutral-900 text-neutral-400'
        }
      `}
    >
      {price.toFixed(2)}
    </div>
  );
}

export default memo(PriceCell);
