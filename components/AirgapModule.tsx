
import React, { useState, useEffect } from 'react';

interface AirgapModuleProps {
  mountUrl: string;
  onClose: () => void;
}

const AirgapModule: React.FC<AirgapModuleProps> = ({ mountUrl, onClose }) => {
  const [bootSequence, setBootSequence] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const steps = [
      "Initializing Virtual Machine...",
      "Allocating Neural RAM...",
      "Establishing Secure Airgap Partition...",
      "Mounting Virtual Drive: OPAL-OS...",
      "Handshake Successful. Decoding Stream."
    ];

    if (bootSequence < steps.length) {
      const timer = setTimeout(() => setBootSequence(prev => prev + 1), 600);
      return () => clearTimeout(timer);
    } else {
      setTimeout(() => setIsReady(true), 500);
    }
  }, [bootSequence]);

  const steps = [
    "Initializing Virtual Machine...",
    "Allocating Neural RAM...",
    "Establishing Secure Airgap Partition...",
    "Mounting Virtual Drive: OPAL-OS...",
    "Handshake Successful. Decoding Stream."
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-8 animate-in fade-in duration-500">
      <div className="w-full h-full max-w-6xl bg-black rounded-3xl border-4 border-slate-800 shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden relative">
        
        {/* VM Header Bar */}
        <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 select-none">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
            </div>
            <div className="flex items-center gap-2">
              <i className="fas fa-microchip text-slate-500 text-[10px]"></i>
              <span className="text-[9px] font-mono font-bold text-slate-400 tracking-widest uppercase">SonicVM v4.2 // Neural-Airgap</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3 text-[8px] font-mono text-slate-500">
              <span className="flex items-center gap-1"><div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div> CPU: 14.2%</span>
              <span className="flex items-center gap-1"><div className="w-1 h-1 bg-indigo-500 rounded-full"></div> MEM: 8.4GB</span>
              <span className="bg-amber-900/30 text-amber-500 px-2 py-0.5 rounded border border-amber-800/30">AIRGAP ACTIVE</span>
            </div>
            <button 
              onClick={onClose}
              className="text-slate-500 hover:text-white transition-colors"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-slate-950 relative">
          {!isReady ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 bg-black font-mono">
              <div className="w-full max-w-md space-y-4">
                <div className="flex items-center gap-3 text-indigo-500 mb-8">
                  <i className="fas fa-terminal animate-pulse"></i>
                  <span className="text-xs font-bold uppercase tracking-widest">Secure Boot Sequence</span>
                </div>
                {steps.slice(0, bootSequence + 1).map((step, i) => (
                  <div key={i} className="flex items-center gap-3 text-[10px]">
                    <span className="text-slate-700">[{new Date().toLocaleTimeString()}]</span>
                    <span className={i === bootSequence ? "text-white animate-pulse" : "text-slate-400"}>
                      {i < bootSequence ? <i className="fas fa-check text-emerald-500 mr-2"></i> : <i className="fas fa-angle-right mr-2"></i>}
                      {step}
                    </span>
                  </div>
                ))}
                {bootSequence < steps.length && (
                   <div className="w-full h-1 bg-slate-900 rounded-full mt-8 overflow-hidden">
                      <div className="h-full bg-indigo-600 animate-progress w-full"></div>
                   </div>
                )}
              </div>
            </div>
          ) : (
            <iframe 
              src={mountUrl} 
              className="w-full h-full border-none"
              title="Virtual Drive Mount"
              allow="camera; microphone; geolocation"
            />
          )}
        </div>

        {/* VM Footer */}
        <div className="h-8 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-4 text-[8px] font-mono text-slate-500 uppercase tracking-widest">
           <div className="flex gap-4">
             <span>Volume: /dev/opal-mount</span>
             <span>Link: Encrypted-TLS-1.3</span>
           </div>
           <div className="text-indigo-400 font-bold">EMULATION STABLE</div>
        </div>
      </div>

      <style>{`
        @keyframes progress {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        .animate-progress {
          animation: progress 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default AirgapModule;
