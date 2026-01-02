
import React, { useState } from 'react';

interface DJDeckProps {
  deckId: 'A' | 'B';
  isActive: boolean;
  bpm: number;
}

const DJDeck: React.FC<DJDeckProps> = ({ deckId, isActive, bpm }) => {
  const [pitch, setPitch] = useState(0);
  const [rotation, setRotation] = useState(0);

  // Simulate rotation
  React.useEffect(() => {
    let interval: number;
    if (isActive) {
      interval = window.setInterval(() => {
        setRotation(prev => (prev + (bpm / 60)) % 360);
      }, 16);
    }
    return () => clearInterval(interval);
  }, [isActive, bpm]);

  return (
    <div className={`p-4 rounded-3xl border ${isActive ? 'bg-slate-900 border-indigo-500/50 shadow-indigo-500/20 shadow-2xl' : 'bg-slate-950 border-slate-800 opacity-60'} transition-all duration-500`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Deck {deckId}</span>
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-800'}`}></div>
          <span className="text-[8px] font-mono text-slate-400">SYNC OK</span>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Jog Wheel */}
        <div className="relative">
          <div 
            className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-700 flex items-center justify-center shadow-inner overflow-hidden"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <div className="absolute inset-0 bg-[repeating-conic-gradient(from_0deg,#ffffff05_0deg_10deg,#00000000_10deg_20deg)]"></div>
            <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-slate-800 flex items-center justify-center">
              <div className="w-1 h-4 bg-indigo-500 rounded-full"></div>
            </div>
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
             <span className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter">{bpm}</span>
          </div>
        </div>

        {/* EQ Strip */}
        <div className="flex flex-col gap-3 justify-center">
          {['HI', 'MID', 'LOW'].map(eq => (
            <div key={eq} className="flex flex-col items-center gap-1">
              <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center hover:border-indigo-500 cursor-pointer group">
                <div className="w-0.5 h-3 bg-slate-600 group-hover:bg-indigo-400 rounded-full transform -rotate-45"></div>
              </div>
              <span className="text-[7px] text-slate-600 font-bold">{eq}</span>
            </div>
          ))}
        </div>

        {/* Pitch Slider */}
        <div className="flex flex-col items-center gap-2 h-full">
          <div className="h-32 w-4 bg-slate-950 rounded-full relative border border-slate-800">
             <input 
               type="range" min="-10" max="10" step="0.1" value={pitch} 
               onChange={(e) => setPitch(parseFloat(e.target.value))}
               className="absolute top-0 left-0 w-32 h-4 origin-bottom-left -rotate-90 translate-y-4 translate-x-1 appearance-none bg-transparent cursor-pointer accent-indigo-500"
             />
          </div>
          <span className="text-[7px] text-slate-600 font-bold">PITCH</span>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button className="flex-1 py-1.5 bg-slate-800 rounded-lg text-[8px] font-bold text-slate-400 hover:bg-slate-700 transition-colors uppercase">Cue</button>
        <button className="flex-1 py-1.5 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-lg text-[8px] font-bold hover:bg-indigo-600/30 transition-colors uppercase">Play</button>
      </div>
    </div>
  );
};

export default DJDeck;
