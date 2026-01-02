
import React from 'react';
import { SynthRackLayer, OscillatorType } from '../types';

interface SynthRackProps {
  layers: SynthRackLayer[];
  setLayers: React.Dispatch<React.SetStateAction<SynthRackLayer[]>>;
}

const SynthRack: React.FC<SynthRackProps> = ({ layers, setLayers }) => {
  const toggleLayer = (id: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, active: !l.active } : l));
  };

  const updateParam = (id: string, key: keyof SynthRackLayer, val: any) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, [key]: val } : l));
  };

  const oscTypes: OscillatorType[] = ['sine', 'square', 'sawtooth', 'triangle'];

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-500 flex items-center gap-2">
          <i className="fas fa-layer-group"></i>
          Modular Synth Rack
        </h2>
        <button 
          onClick={() => {
            const newLayer: SynthRackLayer = {
              id: `layer-${Date.now()}`,
              name: `OSC ${layers.length + 1}`,
              oscillatorType: 'sine',
              detune: 0,
              volume: 0.5,
              pan: 0,
              active: true
            };
            setLayers(prev => [...prev, newLayer]);
          }}
          className="text-[10px] bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-2 py-1 rounded hover:bg-indigo-600/30 transition-all font-bold"
        >
          + ADD OSC
        </button>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {layers.map((layer) => (
          <div key={layer.id} className={`p-3 rounded-xl border transition-all ${layer.active ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-slate-950 border-slate-800 opacity-60'}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => toggleLayer(layer.id)}
                  className={`w-6 h-6 rounded flex items-center justify-center text-[10px] ${layer.active ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-600'}`}
                >
                  <i className="fas fa-power-off"></i>
                </button>
                <input 
                  value={layer.name}
                  onChange={(e) => updateParam(layer.id, 'name', e.target.value)}
                  className="bg-transparent text-[10px] font-bold text-slate-300 w-16 focus:outline-none"
                />
              </div>
              <div className="flex gap-1">
                {oscTypes.map(t => (
                  <button 
                    key={t}
                    onClick={() => updateParam(layer.id, 'oscillatorType', t)}
                    className={`w-5 h-5 rounded text-[8px] border ${layer.oscillatorType === t ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
                  >
                    {t.slice(0, 2).toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
               <div>
                  <div className="flex justify-between text-[7px] text-slate-600 uppercase mb-1">Detune</div>
                  <input 
                    type="range" min="-50" max="50" step="1" value={layer.detune}
                    onChange={(e) => updateParam(layer.id, 'detune', parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded appearance-none accent-indigo-500"
                  />
               </div>
               <div>
                  <div className="flex justify-between text-[7px] text-slate-600 uppercase mb-1">Volume</div>
                  <input 
                    type="range" min="0" max="1" step="0.01" value={layer.volume}
                    onChange={(e) => updateParam(layer.id, 'volume', parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded appearance-none accent-indigo-500"
                  />
               </div>
               <div>
                  <div className="flex justify-between text-[7px] text-slate-600 uppercase mb-1">Pan</div>
                  <input 
                    type="range" min="-1" max="1" step="0.1" value={layer.pan}
                    onChange={(e) => updateParam(layer.id, 'pan', parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded appearance-none accent-indigo-500"
                  />
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SynthRack;
