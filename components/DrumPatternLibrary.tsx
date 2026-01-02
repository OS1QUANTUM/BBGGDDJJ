
import React from 'react';
import { RHYTHM_PATTERNS } from '../constants';
import { RhythmPattern } from '../types';

interface DrumPatternLibraryProps {
  onSelectPattern: (pattern: RhythmPattern) => void;
}

const DrumPatternLibrary: React.FC<DrumPatternLibraryProps> = ({ onSelectPattern }) => {
  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-500 flex items-center gap-2">
          <i className="fas fa-drum-steelpan"></i>
          Neural Rhythm Engine
        </h2>
        <span className="text-[8px] font-mono text-slate-600 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
          PRESETS: {RHYTHM_PATTERNS.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
        {RHYTHM_PATTERNS.map((pattern) => (
          <button
            key={pattern.id}
            onClick={() => onSelectPattern(pattern)}
            className="group relative bg-slate-950/60 border border-slate-800/60 rounded-xl p-3 text-left hover:border-amber-500/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="text-[9px] font-bold text-slate-200 group-hover:text-amber-400 transition-colors">{pattern.name}</div>
              <div className="text-[7px] font-mono text-slate-600 uppercase mt-1">{pattern.genre}</div>
            </div>
            <div className="flex gap-1 mt-2">
              {Object.keys(pattern.tracks).slice(0, 3).map(tid => (
                <div key={tid} className="w-1 h-1 rounded-full bg-slate-700" />
              ))}
            </div>
            <i className="fas fa-plus absolute top-3 right-3 text-[8px] text-slate-700 group-hover:text-amber-500 transition-colors"></i>
          </button>
        ))}
      </div>
    </div>
  );
};

export default DrumPatternLibrary;
