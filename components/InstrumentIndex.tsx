
import React, { useState } from 'react';
import { SYNTH_PATCHES, DRUM_KITS } from '../constants';
import { SynthPatch, DrumKit } from '../types';

interface InstrumentIndexProps {
  currentPatch: SynthPatch;
  setCurrentPatch: (patch: SynthPatch) => void;
  currentKit: DrumKit;
  setCurrentKit: (kit: DrumKit) => void;
}

const InstrumentIndex: React.FC<InstrumentIndexProps> = ({ 
  currentPatch, setCurrentPatch, currentKit, setCurrentKit 
}) => {
  const [synthOpen, setSynthOpen] = useState(false);
  const [kitOpen, setKitOpen] = useState(false);

  return (
    <div className="flex flex-row gap-3 w-full bg-slate-900/40 p-1.5 rounded-xl border border-slate-800/60 shadow-inner">
      {/* Synth Patch Dropdown */}
      <div className="relative flex-1">
        <button
          onClick={() => { setSynthOpen(!synthOpen); setKitOpen(false); }}
          className="w-full bg-slate-900 border border-slate-800/80 rounded-lg px-3 py-2 flex items-center justify-between hover:bg-slate-800 hover:border-indigo-500/50 transition-all shadow-sm"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-6 h-6 shrink-0 rounded bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-[10px]">
              <i className={`fas ${
                currentPatch.category === 'Lead' ? 'fa-bolt' : 
                currentPatch.category === 'Pad' ? 'fa-cloud' : 
                currentPatch.category === 'Bass' ? 'fa-wave-square' : 'fa-keyboard'
              }`}></i>
            </div>
            <div className="text-left overflow-hidden">
              <div className="text-[10px] font-bold text-slate-200 truncate">{currentPatch.name}</div>
              <div className="text-[8px] text-slate-500 uppercase tracking-tighter leading-none">{currentPatch.category}</div>
            </div>
          </div>
          <i className={`fas fa-chevron-down text-[8px] text-slate-600 ml-2 transition-transform ${synthOpen ? 'rotate-180' : ''}`}></i>
        </button>

        {synthOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-[100] max-h-60 overflow-y-auto backdrop-blur-xl">
            {SYNTH_PATCHES.map((patch) => (
              <button
                key={patch.id}
                onClick={() => { setCurrentPatch(patch); setSynthOpen(false); }}
                className={`w-full p-2 flex items-center gap-3 hover:bg-indigo-600/10 transition-colors border-b border-slate-800/30 last:border-0 ${currentPatch.id === patch.id ? 'bg-indigo-600/5' : ''}`}
              >
                <div className={`w-5 h-5 shrink-0 rounded flex items-center justify-center text-[9px] ${currentPatch.id === patch.id ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-600'}`}>
                  <i className={`fas ${
                    patch.category === 'Lead' ? 'fa-bolt' : 
                    patch.category === 'Pad' ? 'fa-cloud' : 
                    patch.category === 'Bass' ? 'fa-wave-square' : 'fa-keyboard'
                  }`}></i>
                </div>
                <div className="text-left overflow-hidden">
                  <div className={`text-[10px] font-medium truncate ${currentPatch.id === patch.id ? 'text-white' : 'text-slate-400'}`}>{patch.name}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Drum Kit Dropdown */}
      <div className="relative flex-1">
        <button
          onClick={() => { setKitOpen(!kitOpen); setSynthOpen(false); }}
          className="w-full bg-slate-900 border border-slate-800/80 rounded-lg px-3 py-2 flex items-center justify-between hover:bg-slate-800 hover:border-rose-500/50 transition-all shadow-sm"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-6 h-6 shrink-0 rounded bg-rose-600/20 text-rose-400 flex items-center justify-center text-[10px]">
              <i className="fas fa-drum"></i>
            </div>
            <div className="text-left overflow-hidden">
              <div className="text-[10px] font-bold text-slate-200 truncate">{currentKit.name}</div>
              <div className="text-[8px] text-slate-500 uppercase tracking-tighter leading-none">Drum Group</div>
            </div>
          </div>
          <i className={`fas fa-chevron-down text-[8px] text-slate-600 ml-2 transition-transform ${kitOpen ? 'rotate-180' : ''}`}></i>
        </button>

        {kitOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-[100] max-h-60 overflow-y-auto backdrop-blur-xl">
            {DRUM_KITS.map((kit) => (
              <button
                key={kit.id}
                onClick={() => { setCurrentKit(kit); setKitOpen(false); }}
                className={`w-full p-2 flex items-center gap-3 hover:bg-rose-600/10 transition-colors border-b border-slate-800/30 last:border-0 ${currentKit.id === kit.id ? 'bg-rose-600/5' : ''}`}
              >
                <div className={`w-5 h-5 shrink-0 rounded flex items-center justify-center text-[9px] ${currentKit.id === kit.id ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-600'}`}>
                  <i className="fas fa-layer-group"></i>
                </div>
                <div className="text-left overflow-hidden">
                  <div className={`text-[10px] font-medium truncate ${currentKit.id === kit.id ? 'text-white' : 'text-slate-400'}`}>{kit.name}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InstrumentIndex;