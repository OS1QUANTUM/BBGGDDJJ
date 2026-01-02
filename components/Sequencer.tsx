
import React, { useState } from 'react';
import { GRID_SIZE, PAGE_SIZE } from '../constants';
import { Track } from '../types';
import { audioService } from '../services/audioService';

interface SequencerProps {
  tracks: Track[];
  currentStep: number;
  toggleStep: (trackId: string, stepIndex: number) => void;
  setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
}

const Sequencer: React.FC<SequencerProps> = ({ tracks, currentStep, toggleStep, setTracks }) => {
  const [activePage, setActivePage] = useState(0);
  const totalPages = GRID_SIZE / PAGE_SIZE;

  const toggleMute = (id: string) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, muted: !t.muted } : t));
  };

  const handlePan = (id: string, val: number) => {
    audioService.setTrackPan(id, val);
  };

  return (
    <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
            <i className="fas fa-sliders-h text-indigo-500"></i>
            Mixing Console & Matrix
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[9px] font-mono">PAGE {activePage + 1}</span>
        </div>
        <div className="flex gap-1 overflow-x-auto no-scrollbar max-w-[150px] md:max-w-none">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setActivePage(i)}
              className={`w-5 h-5 text-[8px] font-bold rounded flex items-center justify-center transition-all ${activePage === i ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-600'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 select-none">
        {tracks.map((track) => (
          <div key={track.id} className="flex items-center gap-3 w-full group">
            {/* Mixer Controls */}
            <div className="flex items-center gap-1.5 w-32 shrink-0">
              <button 
                onClick={() => toggleMute(track.id)}
                className={`w-6 h-6 rounded flex items-center justify-center text-[8px] font-bold border ${track.muted ? 'bg-rose-500/20 text-rose-500 border-rose-500/40' : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-white'}`}
              >
                M
              </button>
              <div className="flex-1 overflow-hidden">
                <div className="text-[9px] font-bold text-slate-400 truncate uppercase leading-none mb-1">{track.name}</div>
                <input 
                  type="range" min="-1" max="1" step="0.1" defaultValue="0"
                  onChange={(e) => handlePan(track.id, parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 appearance-none rounded-full accent-slate-600"
                />
              </div>
            </div>

            {/* Grid */}
            <div className="flex-1 grid grid-cols-16 gap-1.5">
              {track.steps.slice(activePage * PAGE_SIZE, (activePage + 1) * PAGE_SIZE).map((step, idx) => {
                const globalIdx = activePage * PAGE_SIZE + idx;
                return (
                  <button
                    key={idx}
                    onClick={() => toggleStep(track.id, globalIdx)}
                    className={`
                      relative w-full aspect-square rounded-[2px] transition-all
                      ${step.active ? `${track.color} shadow-lg scale-100` : 'bg-slate-800/60 hover:bg-slate-700'}
                      ${globalIdx === currentStep ? 'ring-1 ring-white z-10 scale-110' : ''}
                      ${idx % 4 === 0 ? 'brightness-125' : 'brightness-75'}
                    `}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sequencer;
