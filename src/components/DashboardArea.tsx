import { GameState, Log } from '../types';
import { Terminal, ShieldAlert, Zap, Network, CheckCircle2, Activity, Map, GitMerge } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cn } from './GridArea';
import * as d3 from 'd3';

interface DashboardAreaProps {
  state: GameState;
}

export default function DashboardArea({ state }: DashboardAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const d3Container = useRef<SVGSVGElement>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'reasoning' | 'heatmap'>('overview');

  // Auto-scroll to bottom
  useEffect(() => {
    if (activeTab === 'overview' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.logs, activeTab]);

  // Risk Density Heatmap effect
  useEffect(() => {
    if (activeTab === 'heatmap' && d3Container.current) {
      const counts = { 'North-West': 0, 'North-East': 0, 'South-West': 0, 'South-East': 0 };
      let activeAgents = 0;
      state.drones.forEach(d => {
        if (d.status !== 'idle') {
          activeAgents++;
          const isEast = d.pos.x >= state.gridSize.width / 2;
          const isSouth = d.pos.y >= state.gridSize.height / 2;
          if (!isEast && !isSouth) counts['North-West']++;
          else if (isEast && !isSouth) counts['North-East']++;
          else if (!isEast && isSouth) counts['South-West']++;
          else counts['South-East']++;
        }
      });

      const total = Math.max(1, activeAgents); // prevent division by zero
      const data = [
        { id: 'North-West',   x: 0, y: 0, val: counts['North-West'] / total,  label: 'NW' },
        { id: 'North-East',   x: 1, y: 0, val: counts['North-East'] / total,  label: 'NE' },
        { id: 'South-West',   x: 0, y: 1, val: counts['South-West'] / total,  label: 'SW' },
        { id: 'South-East',   x: 1, y: 1, val: counts['South-East'] / total,  label: 'SE' },
      ];

      const svg = d3.select(d3Container.current);
      svg.selectAll('*').remove(); // clear existing

      const width = d3Container.current.clientWidth || 300;
      const height = 300;
      const margin = 20;
      const innerWidth = width - margin * 2;
      const innerHeight = height - margin * 2;

      const g = svg.append('g').attr('transform', `translate(${margin},${margin})`);

      // Scale
      const xScale = d3.scaleBand<number>().domain([0, 1]).range([0, innerWidth]).padding(0.05);
      const yScale = d3.scaleBand<number>().domain([0, 1]).range([0, innerHeight]).padding(0.05);

      const colorScale = d3.scaleSequential(d3.interpolateYlOrRd).domain([0, 1]);

      const cells = g.selectAll('g.cell')
        .data(data)
        .enter()
        .append('g')
        .attr('class', 'cell')
        .attr('transform', d => `translate(${xScale(d.x)},${yScale(d.y)})`);

      cells.append('rect')
        .attr('width', xScale.bandwidth())
        .attr('height', yScale.bandwidth())
        .attr('fill', d => colorScale(d.val))
        .attr('rx', 4)
        .attr('stroke', '#334155')
        .attr('stroke-width', 2);

      cells.append('text')
        .attr('x', xScale.bandwidth() / 2)
        .attr('y', yScale.bandwidth() / 2 - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', d => d.val > 0.5 ? '#000' : '#fff')
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .attr('font-family', 'monospace')
        .text(d => d.label);

      cells.append('text')
        .attr('x', xScale.bandwidth() / 2)
        .attr('y', yScale.bandwidth() / 2 + 15)
        .attr('text-anchor', 'middle')
        .attr('fill', d => d.val > 0.5 ? '#000' : '#fff')
        .attr('font-size', '20px')
        .attr('font-family', 'monospace')
        .text(d => `${(d.val * 100).toFixed(0)}%`);
    }
  }, [state, activeTab]);

  const getLogBorderColor = (level: string) => {
    switch (level) {
      case 'system': return 'bg-slate-500';
      case 'high_level': return 'bg-blue-500';
      case 'low_level': return 'bg-green-500';
      case 'metric': return 'bg-emerald-500';
      default: return 'bg-slate-500';
    }
  };

  const getLogTextColor = (level: string) => {
    switch (level) {
      case 'system': return 'text-slate-400';
      case 'high_level': return 'text-blue-400';
      case 'low_level': return 'text-green-400';
      case 'metric': return 'text-emerald-400';
      default: return 'text-slate-400';
    }
  };

  const getAgentReasoning = (droneName: string) => {
    const droneLogs = state.logs.filter(l => l.source === droneName);
    const lastHigh = droneLogs.find(l => l.level === 'high_level');
    const lastLow = droneLogs.find(l => l.level === 'low_level');
    return { high: lastHigh, low: lastLow };
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0A0C10] lg:border-l border-slate-800 font-mono overflow-hidden">
      
      {/* Header Tabs */}
      <div className="flex border-b border-slate-800 bg-[#0F1218] p-2 gap-2 shrink-0 overflow-x-auto custom-scrollbar">
        <button 
          onClick={() => setActiveTab('overview')}
          className={cn("px-3 py-2 text-xs font-bold uppercase tracking-widest rounded flex items-center gap-2 whitespace-nowrap transition-colors", activeTab === 'overview' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300')}
        >
          <Activity size={14} /> XAI Trace
        </button>
        <button 
          onClick={() => setActiveTab('reasoning')}
          className={cn("px-3 py-2 text-xs font-bold uppercase tracking-widest rounded flex items-center gap-2 whitespace-nowrap transition-colors", activeTab === 'reasoning' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300')}
        >
          <GitMerge size={14} /> Reasoning Chains
        </button>
        <button 
          onClick={() => setActiveTab('heatmap')}
          className={cn("px-3 py-2 text-xs font-bold uppercase tracking-widest rounded flex items-center gap-2 whitespace-nowrap transition-colors", activeTab === 'heatmap' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300')}
        >
          <Map size={14} /> D3 Density
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col p-6">
        {activeTab === 'overview' && (
          <>
            {/* SHAP Algorithm Visualizer */}
            <div className="mb-4 p-3 rounded border border-slate-800 bg-[#0F1218] shrink-0">
              <span className="text-[10px] text-slate-400 block mb-3 uppercase font-bold tracking-widest">Global Policy Feature Importance (SHAP)</span>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-20 text-[9px] text-slate-400 tracking-wider">OBSTACLE PROX</span>
                  <div className="flex-1 h-1.5 bg-slate-800 overflow-hidden rounded-full">
                    <motion.div animate={{ width: `${state.shapValues?.obstacle || 40}%` }} className="h-full bg-rose-500 rounded-full" />
                  </div>
                  <span className="w-8 text-right text-[9px] text-slate-500">{((state.shapValues?.obstacle || 40) / 100).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-[9px] text-slate-400 tracking-wider">GOAL VECTOR</span>
                  <div className="flex-1 h-1.5 bg-slate-800 overflow-hidden rounded-full">
                    <motion.div animate={{ width: `${state.shapValues?.goal || 70}%` }} className="h-full bg-blue-500 rounded-full" />
                  </div>
                  <span className="w-8 text-right text-[9px] text-slate-500">{((state.shapValues?.goal || 70) / 100).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-[9px] text-slate-400 tracking-wider">COORDINATION</span>
                  <div className="flex-1 h-1.5 bg-slate-800 overflow-hidden rounded-full">
                    <motion.div animate={{ width: `${state.shapValues?.coordination || 60}%` }} className="h-full bg-emerald-500 rounded-full" />
                  </div>
                  <span className="w-8 text-right text-[9px] text-slate-500">{((state.shapValues?.coordination || 60) / 100).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Log Container */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar text-[11px]"
            >
              <AnimatePresence initial={false}>
                {[...state.logs].reverse().map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="p-3 rounded border border-slate-800 bg-[#0F1218] relative overflow-hidden"
                  >
                    <div className={cn("absolute left-0 top-0 bottom-0 w-1", getLogBorderColor(log.level))}></div>
                    <div className={cn("flex justify-between mb-1 font-bold", getLogTextColor(log.level))}>
                      <span>{log.source.toUpperCase()} {log.level === 'high_level' ? ': HIGH-LEVEL' : log.level === 'low_level' ? ': LOW-LEVEL' : ''}</span>
                      <span>{log.timestamp}</span>
                    </div>
                    <p className="text-slate-300">
                      {log.level === 'high_level' ? 'MACRO-ACTION: ' : log.level === 'low_level' ? 'MICRO-ACTION: ' : 'EVENT: '}
                      <span className="text-white">{log.message}</span>
                    </p>
                    
                    {log.reasoning && (
                      <p className="mt-2 text-slate-500 leading-relaxed italic text-[10px]">
                        Rationale: {log.reasoning}
                      </p>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}

        {activeTab === 'reasoning' && (
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
            <span className="text-[10px] text-slate-400 block mb-4 uppercase font-bold tracking-widest">Active Hierarchical Reasoning Chains</span>
            {state.drones.map(drone => {
              const { high, low } = getAgentReasoning(drone.name);
              return (
                <div key={drone.id} className="p-4 rounded border border-slate-800 bg-[#0F1218] flex flex-col gap-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                    <div className="flex items-center gap-2 uppercase tracking-widest font-bold text-xs">
                      <div className={cn("w-2 h-2 rounded-full", drone.color)} />
                      <span className="text-white">{drone.name}</span>
                    </div>
                    <span className="text-[9px] text-slate-500 tracking-widest uppercase">{drone.status.replace(/_/g, ' ')}</span>
                  </div>
                  
                  {/* High Level Policy */}
                  <div>
                    <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest mb-1 block">Macro Policy (Manager)</span>
                    <div className="bg-[#0A0C10] p-2 rounded border border-slate-800/80">
                      <div className="text-[10px] text-white font-bold mb-1">{high?.message || 'Awaiting orders'}</div>
                      <div className="text-[10px] text-slate-400 italic leading-relaxed">{high?.reasoning || 'No active high-level strategic computation.'}</div>
                    </div>
                  </div>

                  {/* Low Level Policy */}
                  <div>
                    <span className="text-[9px] font-bold text-green-400 uppercase tracking-widest mb-1 block">Micro Policy (Worker)</span>
                    <div className="bg-[#0A0C10] p-2 rounded border border-slate-800/80 relative overflow-hidden">
                      <div className="text-[10px] text-white font-bold mb-1">{low?.message || 'Awaiting execution'}</div>
                      <div className="text-[10px] text-slate-400 italic leading-relaxed">{low?.reasoning || 'No active local-level movement computation.'}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'heatmap' && (
          <div className="flex-1 flex flex-col items-center">
            <div className="mb-6 w-full text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Sector Exploration Density (D3)</span>
              <p className="text-[10px] text-slate-500 mt-1">Real-time probability distribution of agent allocations across global grid sectors.</p>
            </div>
            
            <div className="flex-1 w-full flex items-center justify-center p-2">
              <svg ref={d3Container} className="w-full max-w-[300px] aspect-square object-contain" />
            </div>

            <div className="mt-8 flex gap-4 text-[9px] uppercase tracking-widest font-bold text-slate-400 items-center">
              <span>Low Cov</span>
              <div className="w-32 h-2 rounded-full overflow-hidden bg-gradient-to-r from-[#ffffcc] to-[#800026]"></div>
              <span>High Cov</span>
            </div>
          </div>
        )}

      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}</style>
    </div>
  );
}

