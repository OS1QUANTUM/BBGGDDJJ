
import React from 'react';
import { Agent } from '../types';

interface AgentSwarmProps {
  agents: Agent[];
}

const AgentSwarm: React.FC<AgentSwarmProps> = ({ agents }) => {
  return (
    <div className="bg-slate-900/50 rounded-2xl border border-slate-800/60 p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <i className="fas fa-project-diagram text-indigo-500"></i>
          Agentic Swarm Console
        </h3>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[8px] font-mono text-emerald-500/80">SWARM_SYNCED</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {agents.map(agent => (
          <div 
            key={agent.id}
            className={`p-3 rounded-xl border transition-all ${
              agent.status === 'active' ? 'bg-indigo-500/5 border-indigo-500/30' : 
              agent.status === 'thinking' ? 'bg-amber-500/5 border-amber-500/30' : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-bold text-slate-300">{agent.name}</span>
              <span className={`text-[7px] font-mono uppercase ${
                agent.status === 'active' ? 'text-emerald-400' : 
                agent.status === 'thinking' ? 'text-amber-400 animate-pulse' : 'text-slate-600'
              }`}>{agent.status}</span>
            </div>
            <div className="text-[7px] text-slate-500 font-medium uppercase tracking-tighter mb-2">{agent.role}</div>
            <div className="flex flex-wrap gap-1">
              {agent.capabilities.map(cap => (
                <span key={cap} className="px-1 py-0.5 rounded bg-slate-800 text-[6px] text-slate-400 border border-slate-700">{cap}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentSwarm;
