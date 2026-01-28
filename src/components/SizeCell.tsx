import { memo, useRef, useEffect, useState } from 'react';

interface Props {
  size: number;
  prevSize: number;
  side: 'bid' | 'ask';
  updatedAt: number;
  onClick: () => void;
}

function SizeCell({ size, prevSize, side, updatedAt, onClick }: Props) {
  const [flashKey, setFlashKey] = useState(0);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const lastUpdate = useRef(updatedAt);

  useEffect(() => {
    if (updatedAt !== lastUpdate.current) {
      lastUpdate.current = updatedAt;
      
      // trigger flash based on direction
      if (size > prevSize) {
        setFlash('up');
      } else if (size < prevSize) {
        setFlash('down');
      }
      
      setFlashKey(k => k + 1);
      
      const t = setTimeout(() => setFlash(null), 1500);
      return () => clearTimeout(t);
    }
  }, [size, prevSize, updatedAt]);

  const baseStyle = `
    px-3 py-1.5 text-center font-mono text-sm cursor-pointer
    transition-opacity duration-300 hover:opacity-80
  `;

  const sideStyle = side === 'bid'
    ? 'bg-blue-600/20 text-blue-400'
    : 'bg-red-600/20 text-red-400';

  const flashStyle = flash === 'up'
    ? 'animate-flash-green'
    : flash === 'down'
      ? 'animate-flash-red'
      : '';

  return (
    <div
      key={flashKey}
      className={`${baseStyle} ${sideStyle} ${flashStyle}`}
      onClick={onClick}
    >
      {size > 0 ? size.toLocaleString() : '-'}
    </div>
  );
}

export default memo(SizeCell, (prev, next) => {
  return prev.size === next.size && 
         prev.prevSize === next.prevSize && 
         prev.updatedAt === next.updatedAt;
});
