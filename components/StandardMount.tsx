
import React from 'react';

interface StandardMountProps {
  url: string;
  onClose: () => void;
}

const StandardMount: React.FC<StandardMountProps> = ({ url, onClose }) => {
  return (
    <div className="fixed top-16 bottom-0 right-0 w-full md:w-[450px] bg-slate-950 border-l border-slate-800 z-[90] flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.5)] animate-in slide-in-from-right duration-300">
      <div className="h-12 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <i className="fas fa-external-link-alt text-indigo-400 text-[10px]"></i>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Integrated Workspace</span>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-2">
          <i className="fas fa-times"></i>
        </button>
      </div>
      <div className="flex-1 bg-white">
        <iframe 
          src={url} 
          className="w-full h-full border-none"
          title="Mounted Workspace"
          allow="camera; microphone; geolocation"
        />
      </div>
      <div className="p-2 bg-slate-900 border-t border-slate-800 text-center">
        <p className="text-[7px] font-mono text-slate-600 uppercase">SonicSynth Standard-Bridge V1.0</p>
      </div>
    </div>
  );
};

export default StandardMount;
