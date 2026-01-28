import { TradingLadder } from './components';

function App() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">
          EdgeClear X Pro
        </h1>
        <p className="text-neutral-500 text-sm">
          Trading Ladder / Depth of Market (DOM)
        </p>
      </header>

      <main>
        <TradingLadder />
      </main>


    </div>
  );
}

export default App;
