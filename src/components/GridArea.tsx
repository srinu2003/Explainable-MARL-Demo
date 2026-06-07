import { GameState } from '../types';
import { Bot, Flame, CheckCircle2, User } from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface GridAreaProps {
  state: GameState;
}

export default function GridArea({ state }: GridAreaProps) {
  const { gridSize, drones, targets, obstacles } = state;
  const cells = Array.from({ length: gridSize.height * gridSize.width });

  return (
    <div className="flex flex-col h-full w-full">
      
      {/* HUD Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Mission Environment [Dynamic Grid]</h2>
        <div className="flex gap-4 text-[10px] items-center text-slate-500 font-mono">
          <span className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded"></div> Agent</span>
          <span className="flex items-center gap-1"><div className="w-2 h-2 bg-red-500 rounded"></div> Hazard</span>
          <span className="flex items-center gap-1"><div className="w-2 h-2 bg-amber-400 rounded-full shadow-[0_0_5px_rgba(251,191,36,0.5)]"></div> Target</span>
        </div>
      </div>

      {/* The Grid Outer Framework */}
      <div className="flex-1 relative border border-slate-800 rounded-lg bg-[#0F1218] p-4 flex items-center justify-center overflow-hidden">
        
        {/* The Grid Layout container matching the target spec layout pattern */}
        <div 
          className="relative w-full max-w-[500px] aspect-square"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${gridSize.width}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize.height}, minmax(0, 1fr))`,
            gap: '1px',
          }}
        >
          {/* Static elements/grid pattern representation */}
          <div className="absolute inset-0 pointer-events-none grid"
               style={{
                  gridTemplateColumns: `repeat(${gridSize.width}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${gridSize.height}, minmax(0, 1fr))`,
               }}
          >
            {cells.map((_, i) => (
               <div key={`border-${i}`} className="border-r border-b border-slate-700/30"></div>
            ))}
          </div>

          {/* Render Quadrant Grid Lines lightly based on original component logic, matched aesthetically */}
          {cells.map((_, i) => {
            const x = i % gridSize.width;
            const y = Math.floor(i / gridSize.width);
            
            return (
              <div 
                key={`cell-${x}-${y}`} 
                className="w-full h-full relative"
              >
                {x === gridSize.width / 2 - 1 && <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-slate-700/50 z-0"></div>}
                {y === gridSize.height / 2 - 1 && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-700/50 z-0"></div>}
              </div>
            );
          })}


        {/* Lines Overlay */}
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-10">
          {drones.map(drone => (
            drone.targetPos && drone.status === 'moving_to_target' && (
              <motion.line 
                key={`line-${drone.id}`}
                initial={false}
                animate={{
                   x1: `${(drone.pos.x / gridSize.width) * 100 + (50 / gridSize.width)}%`,
                   y1: `${(drone.pos.y / gridSize.height) * 100 + (50 / gridSize.height)}%`,
                   x2: `${(drone.targetPos.x / gridSize.width) * 100 + (50 / gridSize.width)}%`,
                   y2: `${(drone.targetPos.y / gridSize.height) * 100 + (50 / gridSize.height)}%`
                }}
                stroke="currentColor" 
                strokeWidth="2" 
                strokeDasharray="6 6" 
                className={cn("opacity-40",
                  drone.id === 'D1' && "text-blue-500",
                  drone.id === 'D2' && "text-emerald-500",
                  drone.id === 'D3' && "text-indigo-500",
                  drone.id === 'D4' && "text-rose-500"
                )}
              />
            )
          ))}
        </svg>

        {/* Entities container (overlay) */}
        {obstacles.map(obs => (
           <div
            key={obs.id}
            className="absolute flex items-center justify-center pointer-events-none"
            style={{
              width: `${100 / gridSize.width}%`,
              height: `${100 / gridSize.height}%`,
              left: `${(obs.pos.x / gridSize.width) * 100}%`,
              top: `${(obs.pos.y / gridSize.height) * 100}%`,
            }}
          >
            {obs.type === 'fire' ? (
              <Flame className="w-3/5 h-3/5 text-orange-500 animate-pulse drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
            ) : (
              <div className="w-3/5 h-3/5 bg-stone-600 rounded-sm rotate-45 border border-stone-500"></div>
            )}
           </div>
        ))}

        {targets.map(target => (
          <div
            key={target.id}
            className="absolute flex items-center justify-center transition-opacity duration-1000 pointer-events-none"
            style={{
              width: `${100 / gridSize.width}%`,
              height: `${100 / gridSize.height}%`,
              left: `${(target.pos.x / gridSize.width) * 100}%`,
              top: `${(target.pos.y / gridSize.height) * 100}%`,
              opacity: target.status === 'rescued' ? 0.4 : 1
            }}
          >
            {target.status === 'active' ? (
                <div className="relative flex items-center justify-center w-full h-full">
                    <span className="animate-ping absolute inline-flex h-3/4 w-3/4 rounded-full bg-rose-400 opacity-40"></span>
                    <User className="w-1/2 h-1/2 text-rose-400 z-10 drop-shadow-[0_0_5px_rgba(251,113,133,0.8)]" />
                </div>
            ) : (
               <CheckCircle2 className="w-1/3 h-1/3 text-emerald-500/50" />
            )}
          </div>
        ))}

        {drones.map(drone => {
          const droneTarget = drone.targetPos 
            ? targets.find(t => t.pos.x === drone.targetPos?.x && t.pos.y === drone.targetPos?.y)
            : null;

          return (
           <motion.div
            key={drone.id}
            initial={false}
            animate={{
              left: `${(drone.pos.x / gridSize.width) * 100}%`,
              top: `${(drone.pos.y / gridSize.height) * 100}%`,
            }}
            transition={{ type: 'tween', ease: 'linear', duration: 0.8 }}
            className="absolute flex items-center justify-center z-20 group cursor-pointer"
            style={{
              width: `${100 / gridSize.width}%`,
              height: `${100 / gridSize.height}%`,
            }}
          >
            {/* Permanent Status Label */}
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-700/80 text-white text-[9px] rounded p-1.5 shadow-lg z-50 w-max pointer-events-none flex flex-col gap-1 backdrop-blur-sm">
              <div className="font-bold border-b border-slate-700/80 pb-0.5 flex items-center gap-1.5 uppercase tracking-wide">
                <div className={cn("w-1.5 h-1.5 rounded-full", drone.color)} />
                {drone.name}
              </div>
              <div className="flex justify-between gap-4">
                 <span className="text-slate-400 font-bold uppercase tracking-widest text-[7px]">Target</span>
                 <span className="font-mono text-amber-400">{droneTarget ? droneTarget.id : 'None'}</span>
              </div>
              <div className="flex justify-between gap-4">
                 <span className="text-slate-400 font-bold uppercase tracking-widest text-[7px]">Battery</span>
                 <span className={cn("font-mono", drone.battery < 30 ? "text-red-400 animate-pulse" : "text-emerald-400")}>{drone.battery}%</span>
              </div>
              <div className="flex justify-between gap-4">
                 <span className="text-slate-400 font-bold uppercase tracking-widest text-[7px]">State</span>
                 <span className="font-mono text-blue-400 uppercase">{drone.status.replace(/_/g, ' ')}</span>
              </div>
            </div>

            <div className={cn(
              "w-4/5 h-4/5 rounded-md flex items-center justify-center shadow-lg border border-white/20 pointer-events-auto",
              drone.color,
              drone.status === 'rescuing' ? 'animate-bounce' : ''
            )}>
              <Bot className="w-2/3 h-2/3 text-white" strokeWidth={2.5}/>
            </div>
          </motion.div>
        )})}

        </div>
      </div>
    </div>
  );
}
