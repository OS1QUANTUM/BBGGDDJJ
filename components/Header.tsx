
import React from 'react';

interface HeaderProps {
  bpm: number;
  setBpm: (val: number) => void;
  isPlaying: boolean;
  togglePlayback: () => void;
  volume: number;
  setVolume: (val: number) => void;
}

const Header: React.FC<HeaderProps> = ({ bpm, setBpm, isPlaying, togglePlayback, volume, setVolume }) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <i className="fas fa-wave-square text-white text-xl"></i>
        </div>
        <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          SonicSynth <span className="text-indigo-500">AI</span>
        </h1>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-4 bg-slate-800/50 p-1 rounded-full px-4 border border-slate-700">
          <button 
            onClick={togglePlayback}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              isPlaying ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30' : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
            }`}
          >
            <i className={`fas ${isPlaying ? 'fa-stop' : 'fa-play'} text-sm`}></i>
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">BPM</span>
            <input 
              type="number" 
              value={bpm} 
              onChange={(e) => setBpm(Number(e.target.value))}
              className="bg-transparent text-sm font-mono w-12 text-center focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <i className="fas fa-volume-up text-slate-500 text-xs"></i>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>
      </div>
      
      <div className="hidden md:flex items-center gap-2 text-slate-500 text-sm">
        <span className="bg-slate-800 px-2 py-1 rounded text-[10px] font-mono border border-slate-700">MIDI OK</span>
        <span className="bg-emerald-900/30 text-emerald-500 px-2 py-1 rounded text-[10px] font-bold border border-emerald-800/30">ONLINE</span>
      </div>
    </header>
  );
};

export default Header;
