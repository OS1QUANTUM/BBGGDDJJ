
import React, { useState } from 'react';
import { NOTES, PAGE_SIZE, GRID_SIZE } from '../constants';
import { audioService } from '../services/audioService';

interface PianoRollProps {
  currentStep: number;
  melodicSteps: { [key: number]: string[] };
  toggleMelodicStep: (step: number, note: string) => void;
}

const PianoRoll: React.FC<PianoRollProps> = ({ currentStep, melodicSteps, toggleMelodicStep }) => {
  const [activePage, setActivePage] = useState(0);
  const totalPages = GRID_SIZE / PAGE_SIZE;
  
  // Show 2 octaves in the roll for clarity (C3-B4)
  const displayNotes = NOTES.filter(n => n.note.includes('3') || n.note.includes('4')).reverse();

  return (
    <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
            <i className="fas fa-wave-square text-indigo-500"></i>
            Melodic Piano Roll
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[9px] font-mono uppercase">Polyphonic Grid</span>
        </div>
        
        <div className="flex gap-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setActivePage(i)}
              className={`w-6 h-6 text-[9px] font-bold rounded flex items-center justify-center transition-all ${activePage === i ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-600'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex border border-slate-800 rounded-lg overflow-hidden h-[300px]">
        {/* Note Labels */}
        <div className="w-12 bg-slate-950 border-r border-slate-800 flex flex-col shrink-0">
          {displayNotes.map(n => (
            <div key={n.note} className={`flex-1 flex items-center justify-center text-[8px] font-bold border-b border-slate-900/50 ${n.note.includes('#') ? 'bg-slate-900 text-slate-600' : 'bg-slate-950 text-slate-400'}`}>
              {n.note}
            </div>
          ))}
        </div>

        {/* Grid Area */}
        <div className="flex-1 overflow-x-auto no-scrollbar relative">
          <div className="grid grid-cols-16 h-full min-w-full">
            {Array.from({ length: PAGE_SIZE }).map((_, stepIdx) => {
              const globalStep = activePage * PAGE_SIZE + stepIdx;
              const isCurrent = globalStep === currentStep;
              
              return (
                <div key={stepIdx} className={`relative flex flex-col border-r border-slate-800/40 ${isCurrent ? 'bg-indigo-500/5' : ''}`}>
                  {displayNotes.map(n => {
                    const isActive = melodicSteps[globalStep]?.includes(n.note);
                    return (
                      <button
                        key={n.note}
                        onClick={() => {
                          toggleMelodicStep(globalStep, n.note);
                          if (!isActive) {
                            audioService.init();
                            audioService.startNote(n.note, n.freq);
                            setTimeout(() => audioService.stopNote(n.note), 200);
                          }
                        }}
                        className={`flex-1 border-b border-slate-800/30 transition-all
                          ${isActive ? 'bg-indigo-500 shadow-[inset_0_0_10px_rgba(255,255,255,0.2)]' : 'hover:bg-slate-800/50'}
                        `}
                      />
                    );
                  })}
                  {isCurrent && <div className="absolute inset-0 pointer-events-none border-x-2 border-indigo-400/30 z-10" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[8px] font-mono text-slate-600 uppercase">
        <span>C3 Start</span>
        <div className="flex gap-4">
          <div className="flex items-center gap-1"><div className="w-2 h-2 bg-indigo-500 rounded-sm"></div> Active Note</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 bg-slate-800 rounded-sm"></div> Empty Step</div>
        </div>
        <span>B4 End</span>
      </div>
    </div>
  );
};

export default PianoRoll;
