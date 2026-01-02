
import React from 'react';
import { AudioEffectConfig } from '../types';

interface EffectsRackProps {
  effects: AudioEffectConfig[];
  updateEffect: (id: string, updates: Partial<AudioEffectConfig>) => void;
}

const EffectsRack: React.FC<EffectsRackProps> = ({ effects, updateEffect }) => {
  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
          <i className="fas fa-microchip text-indigo-500"></i>
          Neural Effects Rack
        </h2>
        <div className="text-[8px] font-mono text-slate-600 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
          SERIAL ROUTING
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {effects.map((effect) => (
          <div 
            key={effect.id} 
            className={`p-3 rounded-xl border transition-all ${effect.active ? 'bg-indigo-500/5 border-indigo-500/30' : 'bg-slate-950 border-slate-800 opacity-60'}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-slate-300 uppercase">{effect.label}</span>
              <button 
                onClick={() => updateEffect(effect.id, { active: !effect.active })}
                className={`w-6 h-3 rounded-full relative transition-colors ${effect.active ? 'bg-indigo-500' : 'bg-slate-800'}`}
              >
                <div className={`absolute top-0.5 w-2 h-2 rounded-full bg-white transition-all ${effect.active ? 'left-3.5' : 'left-0.5'}`} />
              </button>
            </div>

            <div className="space-y-3">
              {Object.entries(effect.params).map(([key, val]) => (
                <div key={key}>
                  <div className="flex justify-between text-[8px] font-mono text-slate-500 mb-1 uppercase">
                    <span>{key}</span>
                    {/* Fixed TS arithmetic error by explicitly casting val to number */}
                    <span>{Math.round((val as number) * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.01" value={val as number}
                    disabled={!effect.active}
                    onChange={(e) => {
                      const newParams = { ...effect.params, [key]: parseFloat(e.target.value) };
                      updateEffect(effect.id, { params: newParams });
                    }}
                    className="w-full h-1 bg-slate-800 rounded-full appearance-none accent-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EffectsRack;
