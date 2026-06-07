import { useEffect, useState } from 'react';
import { GameState } from './types';
import { INITIAL_STATE, computeNextState } from './lib/simulation';
import GridArea from './components/GridArea';
import DashboardArea from './components/DashboardArea';
import { Play, Pause, RotateCcw } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (isRunning && !gameState.completed) {
      intervalId = setInterval(() => {
        setGameState(prev => computeNextState(prev));
      }, 700); // Faster ticks for scaled environment
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isRunning, gameState.completed]);

  const toggleSimulation = () => setIsRunning(!isRunning);
  
  const resetSimulation = () => {
    setIsRunning(false);
    setGameState(INITIAL_STATE);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#0A0C10] text-[#E0E6ED] font-sans overflow-hidden">
      
      {/* Header Section */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-4 md:px-8 bg-[#0F1218] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
          <h1 className="text-lg font-semibold tracking-wide uppercase text-slate-200 truncate">
            X-MARL-HRL: Search & Rescue Operations
          </h1>
        </div>
        
        {/* Controls */}
        <div className="hidden sm:flex gap-8 text-xs font-mono mr-8">
          <div className="flex flex-col">
            <span className="text-slate-500">SESSION ID</span>
            <span className="text-blue-400">MT-{(new Date()).getFullYear()}-SAR-01</span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-500">MODEL STATUS</span>
            <span className={gameState.completed ? "text-slate-500 font-bold" : isRunning ? "text-green-400 font-bold animate-pulse" : "text-amber-400 font-bold"}>
               {gameState.completed ? 'COMPLETED' : isRunning ? 'INFERENCE ACTIVE' : 'IDLE / PAUSED'}
            </span>
          </div>
        </div>

      </header>

      {/* Main Content Areas */}
      <main className="flex-1 flex flex-col xl:flex-row overflow-hidden">
        
        {/* Left visually represents the Grid */}
        <section className="flex-1 p-4 md:p-8 flex flex-col gap-4 overflow-y-auto">
          <GridArea state={gameState} />
        </section>

        {/* Right visually represents the Dashboard Logs */}
        <aside className="w-full xl:w-[380px] shrink-0 border-t xl:border-t-0 xl:border-l border-slate-800 bg-[#0A0C10] flex flex-col overflow-hidden max-h-[40vh] xl:max-h-none">
          <DashboardArea state={gameState} />
        </aside>
      </main>

      {/* Footer Dashboard Metrics */}
      <footer className="h-auto md:h-24 border-t border-slate-800 bg-[#0F1218] px-4 md:px-8 py-4 md:py-0 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
        <div className="flex flex-wrap max-md:justify-center gap-6 md:gap-12">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Task Success Rate</span>
            <span className="text-2xl font-mono text-white">96.4<small className="text-sm text-slate-500">%</small></span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Coordination Score</span>
            <span className="text-2xl font-mono text-white">{gameState.efficiencyScore.toFixed(0)}<small className="text-sm text-slate-500">%</small></span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">XAI Fidelity</span>
            <span className="text-2xl font-mono text-white">0.94</span>
          </div>
          <div className="flex flex-col hidden sm:flex">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Global Clock</span>
            <span className="text-2xl font-mono text-blue-400">T+{gameState.tick}s</span>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={resetSimulation}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-bold transition-all border border-slate-700"
          >
            RESET SIM
          </button>
          
          <button 
            onClick={toggleSimulation}
            disabled={gameState.completed}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] disabled:opacity-50 disabled:shadow-none"
          >
            {isRunning ? 'PAUSE INFERENCE' : 'START SIMULATION'}
          </button>
        </div>
      </footer>
      
    </div>
  );
}
