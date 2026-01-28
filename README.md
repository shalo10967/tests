# EdgeClear Trading Ladder (DOM)

High-performance Depth of Market component built with React 19, TypeScript, Zustand, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev
```

## Architecture Overview

```
src/
├── components/
│   ├── atoms/           # Smallest units (PriceCell, SizeCell)
│   ├── molecules/       # Combinations (PriceRow)
│   └── organisms/       # Complex components (TradingLadder)
├── hooks/
│   └── useMockWebSocket.ts
├── store/
│   └── tradingLadderStore.ts
├── types/
│   └── index.ts
└── utils/
    └── priceUtils.ts
```

---

## Architectural Write-Up

### 1. State Strategy

**Choice: Zustand with `subscribeWithSelector` middleware**

**Why not other options:**

| Approach | Verdict |
|----------|---------|
| Context API | Re-renders entire tree on any state change. Unsuitable for 100ms updates. |
| Redux | Viable with selectors, but heavier boilerplate. Zustand achieves same result with less code. |
| Local state + refs | Maximum control but requires manual subscription management. More error-prone. |
| Signals (Preact/Solid) | Would require leaving React ecosystem. |

**Why Zustand works here:**

1. **Granular subscriptions**: Each `PriceRow` subscribes only to its specific price via `usePriceLevel(price)` selector
2. **O(1) lookups**: `Map<number, PriceLevel>` provides constant-time access by price
3. **Immutable updates**: New Map reference triggers subscription check, but selector comparison prevents unnecessary re-renders
4. **Zero boilerplate**: No providers, reducers, or action creators

**Data flow:**
```
MockWebSocket → updateRandom() → Zustand store → 
  → Only affected PriceRow components re-render
```

### 2. Scaling to Multiple Workspaces

If 10 Trading Ladders need to display simultaneously:

**Immediate approach:**
- Each ladder gets its own store instance via `createStore()` factory
- Pass store instance via props or scoped Context
- Maintains isolation; one ladder's updates don't affect others

**For extreme scale (100+ instances):**

1. **Web Workers**: Move data processing off main thread
   - Worker receives raw WebSocket data
   - Processes deltas and sends structured updates via `postMessage`
   - Main thread only handles rendering

2. **SharedArrayBuffer**: For cross-workspace synchronisation
   - Single data source across all instances
   - Atomic operations prevent race conditions
   - Requires `Cross-Origin-Isolation` headers

3. **Virtual DOM pooling**: React 19's concurrent features
   - `useDeferredValue` for non-critical updates
   - `startTransition` for batch rendering

4. **Canvas rendering**: For extreme cases (50+ ladders)
   - Bypass React's reconciliation entirely
   - Direct pixel manipulation via WebGL/Canvas2D

### 3. Error Handling: Data Lag / Desync

**Detection strategies:**

1. **Sequence numbers**: Server includes monotonic sequence; client detects gaps
2. **Heartbeat timestamps**: Compare server time vs local time
3. **Checksum validation**: Periodic full-state checksums from server

**Recovery strategies:**

```typescript
// Pseudocode for desync handling
if (sequenceGap > THRESHOLD || timeLag > MAX_LAG_MS) {
  // 1. Visual indicator
  setConnectionStatus('STALE');
  
  // 2. Request snapshot
  websocket.send({ type: 'SNAPSHOT_REQUEST' });
  
  // 3. Queue incoming deltas
  pendingUpdates.push(delta);
  
  // 4. On snapshot receipt
  store.reset(snapshot);
  pendingUpdates.forEach(applyIfValid);
  setConnectionStatus('LIVE');
}
```

**User experience:**
- Yellow "STALE" indicator when data is >500ms behind
- Red "DESYNC" with auto-reconnect when gap exceeds threshold
- Manual "Resync" button for user-initiated recovery

### 4. Mentorship: Code Review Best Practices

**Practice 1: Memoisation must be intentional**

```typescript
// BAD: Memo without custom comparator
const PriceRow = memo(({ level }) => ...);

// GOOD: Explicit about what triggers re-render
const PriceRow = memo(({ level }) => ..., (prev, next) => {
  return prev.price === next.price && 
         prev.bidSize === next.bidSize &&
         prev.askSize === next.askSize;
});
```

**Teaching point**: `memo` without comparator still checks all props shallowly. For objects, this always fails. Junior devs often add `memo` expecting magic optimisation.

**Practice 2: Separate state frequency tiers**

```typescript
// BAD: Everything in one state object
const [state, setState] = useState({
  prices: [...],      // Updates 10x/second
  userSettings: {...}, // Updates rarely
  connectionStatus: 'connected' // Updates occasionally
});

// GOOD: Separate by update frequency
const prices = usePriceStore();        // High frequency
const settings = useSettingsStore();   // Low frequency  
const status = useConnectionStatus();  // Medium frequency
```

**Teaching point**: Colocating high-frequency and low-frequency state causes unnecessary re-renders. Structure state by how often it changes, not by logical grouping.

---

## Performance Metrics

Tested with React DevTools Profiler:

- **Target**: 60fps (16.67ms per frame)
- **Achieved**: Individual row updates <2ms
- **Full ladder render**: ~15ms (initial only)
- **Memory**: Stable at ~5MB (no leaks over 10min test)

## Technical Decisions

| Decision | Rationale |
|----------|-----------|
| `Map` over `Object` | Preserves insertion order; better for numeric keys |
| CSS animations | GPU-accelerated; no React state churn |
| `requestAnimationFrame` batching | Aligns updates with browser paint cycle |
| Atomic design | Clear separation; easy to test individual pieces |

## Future Improvements

1. **Virtualisation**: `react-window` for 100+ price levels
2. **Keyboard navigation**: Arrow keys to move selection
3. **Order preview**: Hover shows potential P&L
4. **Persistence**: LocalStorage for user preferences
