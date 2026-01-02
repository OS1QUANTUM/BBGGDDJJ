
import React, { useState, useRef, useEffect } from 'react';
import { audioService } from '../services/audioService';

const XYPad: React.FC = () => {
  const [pos, setPos] = useState({ x: 0.8, y: 0.2 });
  const padRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleUpdate = (clientX: number, clientY: number) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    setPos({ x, y });
    audioService.updateMasterFX(x, y);
  };

  return (
    <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Master Macro Pad</h3>
        <span className="text-[8px] font-mono text-indigo-400 uppercase">F: {Math.round(pos.x*100)}% | D: {Math.round(pos.y*100)}%</span>
      </div>
      <div 
        ref={padRef}
        className="relative aspect-video bg-slate-950 rounded-xl cursor-crosshair border border-slate-800 overflow-hidden"
        onMouseDown={(e) => { isDragging.current = true; handleUpdate(e.clientX, e.clientY); }}
        onMouseMove={(e) => { if(isDragging.current) handleUpdate(e.clientX, e.clientY); }}
        onMouseUp={() => isDragging.current = false}
        onMouseLeave={() => isDragging.current = false}
      >
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/20 to-transparent"></div>
          <div className="grid grid-cols-4 grid-rows-4 h-full w-full border-slate-700 border"></div>
        </div>
        
        <div 
          className="absolute w-6 h-6 -ml-3 -mt-3 bg-indigo-500 rounded-full shadow-[0_0_20px_rgba(99,102,241,0.8)] border-2 border-white pointer-events-none transition-transform duration-75"
          style={{ left: `${pos.x * 100}%`, top: `${(1 - pos.y) * 100}%` }}
        />
        <div className="absolute bottom-2 left-3 text-[8px] font-bold text-slate-700 uppercase">Lowpass Filter (X)</div>
        <div className="absolute top-2 right-3 text-[8px] font-bold text-slate-700 uppercase rotate-90 origin-right">Feedback (Y)</div>
      </div>
    </div>
  );
};

export default XYPad;
