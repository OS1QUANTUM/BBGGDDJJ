
import React, { useEffect, useState, useRef } from 'react';
import { NOTES } from '../constants';
import { audioService } from '../services/audioService';
import { SynthPatch } from '../types';

interface PianoProps {
  currentPatch: SynthPatch;
}

const Piano: React.FC<PianoProps> = ({ currentPatch }) => {
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);

  const handleNoteStart = (note: string, freq: number) => {
    audioService.init();
    audioService.startNote(note, freq);
    setActiveNotes(prev => new Set(prev).add(note));
  };

  const handleNoteStop = (note: string) => {
    audioService.stopNote(note);
    setActiveNotes(prev => {
      const next = new Set(prev);
      next.delete(note);
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mapping = NOTES.find(n => n.key === e.key.toLowerCase());
      if (mapping && !activeNotes.has(mapping.note)) {
        handleNoteStart(mapping.note, mapping.freq);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const mapping = NOTES.find(n => n.key === e.key.toLowerCase());
      if (mapping) {
        handleNoteStop(mapping.note);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeNotes]);

  // Scroll to middle octave on load
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth / 2 - containerRef.current.clientWidth / 2;
    }
  }, []);

  return (
    <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <i className="fas fa-music text-indigo-500"></i>
            Expanded 5-Octave Range
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-1">Instrument: {currentPatch.name}</p>
        </div>
        <div className="flex gap-4">
          <div className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-mono text-indigo-400">
            MASTER FX: ACTIVE
          </div>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="flex relative h-56 select-none overflow-x-auto pb-4 custom-scrollbar"
      >
        <div className="flex relative">
          {NOTES.map((n) => {
            const isBlack = n.note.includes('#');
            return (
              <div
                key={n.note}
                onMouseDown={() => handleNoteStart(n.note, n.freq)}
                onMouseUp={() => handleNoteStop(n.note)}
                onMouseLeave={() => activeNotes.has(n.note) && handleNoteStop(n.note)}
                className={`
                  flex flex-col justify-end items-center pb-4 cursor-pointer transition-all border-r border-slate-900
                  ${isBlack 
                    ? 'bg-slate-800 text-slate-500 h-[65%] w-10 -mx-5 z-20 rounded-b-md hover:bg-slate-700' 
                    : 'bg-slate-50 text-slate-400 h-full w-14 rounded-b-md hover:bg-white'}
                  ${activeNotes.has(n.note) ? (isBlack ? '!bg-indigo-500 !text-white' : '!bg-indigo-100 !text-indigo-900 shadow-inner') : ''}
                `}
              >
                <span className={`text-[8px] font-bold uppercase ${isBlack ? 'mb-1' : ''}`}>{n.note}</span>
                {!isBlack && <div className="w-1 h-1 bg-slate-300 rounded-full mb-1"></div>}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="absolute left-6 bottom-4 pointer-events-none text-[8px] font-mono text-slate-600">LOWER RANGE (C1)</div>
      <div className="absolute right-6 bottom-4 pointer-events-none text-[8px] font-mono text-slate-600">UPPER RANGE (C6)</div>
    </div>
  );
};

export default Piano;
