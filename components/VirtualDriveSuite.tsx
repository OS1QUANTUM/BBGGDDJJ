
import React, { useState } from 'react';

interface VirtualDrive {
  id: string;
  name: string;
  provider: string;
  url: string;
  type: 'workspace' | 'assets' | 'samples' | 'tools';
  icon: string;
  description: string;
}

interface VirtualDriveSuiteProps {
  onMount: (url: string, airgap: boolean) => void;
  onClose: () => void;
}

const DRIVES: VirtualDrive[] = [
  {
    id: 'opal-flow',
    name: 'Opal Neural OS',
    provider: 'Google',
    url: 'https://opal.google/?flow=drive:/1PcqlzdW571JXigvrc8Vf8CSyEz7JZzDP&shared&mode=app',
    type: 'workspace',
    icon: 'fa-microchip',
    description: 'Cloud-based neural execution environment and collaborative flow.'
  },
  {
    id: 'opal-nexus',
    name: 'Opal Neural Nexus',
    provider: 'Google',
    url: 'https://opal.google/?flow=drive:/1OS_vk0pXroKyre4ZDeQOrK5LcRZsaI5G&shared&mode=app',
    type: 'workspace',
    icon: 'fa-brain',
    description: 'High-performance neural compute flow for advanced synthesis and logic.'
  },
  {
    id: 'sample-vault',
    name: 'Neural Sample Vault',
    provider: 'SonicCloud',
    url: 'https://www.google.com/search?q=music+samples+library&tbm=isch', // Placeholder for a real tool
    type: 'samples',
    icon: 'fa-layer-group',
    description: 'Distributed repository of high-fidelity auditory textures.'
  },
  {
    id: 'vector-lab',
    name: 'Vector Vision',
    provider: 'Visualist Corp',
    url: 'https://vector.google.com',
    type: 'assets',
    icon: 'fa-shapes',
    description: 'Visual asset management and vector rendering pipeline.'
  },
  {
    id: 'external-synth',
    name: 'Virtual Patchbay',
    provider: 'PatchCloud',
    url: 'https://learningsynths.ableton.com/',
    type: 'tools',
    icon: 'fa-plug',
    description: 'External synthesis tools and educational modular patching.'
  }
];

const VirtualDriveSuite: React.FC<VirtualDriveSuiteProps> = ({ onMount, onClose }) => {
  const [useAirgap, setUseAirgap] = useState(true);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600/20 text-emerald-500 rounded-xl flex items-center justify-center border border-emerald-500/30">
              <i className="fas fa-network-wired"></i>
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-white">Neural Drive Suite</h2>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">Distributed Storage & External Environments</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Security Toggle */}
        <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <i className={`fas fa-shield-alt text-[10px] ${useAirgap ? 'text-amber-500' : 'text-slate-600'}`}></i>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">High-Security Airgap Mode</span>
          </div>
          <button 
            onClick={() => setUseAirgap(!useAirgap)}
            className={`w-12 h-6 rounded-full relative transition-colors ${useAirgap ? 'bg-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.3)]' : 'bg-slate-800'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${useAirgap ? 'left-7' : 'left-1'}`} />
          </button>
        </div>

        {/* Drive List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
          {DRIVES.map((drive) => (
            <div key={drive.id} className="group bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 hover:border-indigo-500/50 transition-all">
              <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-all">
                <i className={`fas ${drive.icon} text-lg`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-200">{drive.name}</span>
                  <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 uppercase">{drive.provider}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{drive.description}</p>
              </div>
              <button 
                onClick={() => onMount(drive.url, useAirgap)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${
                  useAirgap 
                    ? 'bg-amber-600 text-white hover:bg-amber-500 shadow-lg shadow-amber-600/20' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20'
                }`}
              >
                <i className={`fas ${useAirgap ? 'fa-lock' : 'fa-external-link-alt'}`}></i>
                Mount
              </button>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 text-center">
          <p className="text-[8px] font-mono text-slate-600 uppercase tracking-[0.2em]">All drives are virtualized via SonicVM Neural Bridge</p>
        </div>
      </div>
    </div>
  );
};

export default VirtualDriveSuite;
