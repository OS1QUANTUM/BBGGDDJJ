
import React, { useState } from 'react';
import { generateNeuralMusic } from '../services/geminiService';
import { audioService } from '../services/audioService';

const MusicGenLab: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<{prompt: string, data: string}[]>([]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    
    const audioData = await generateNeuralMusic(prompt);
    if (audioData) {
      setHistory(prev => [{ prompt, data: audioData }, ...prev].slice(0, 5));
      audioService.playVocalSnippet(audioData); // Reuse playVocalSnippet for general audio playback
    }
    
    setIsGenerating(false);
  };

  return (
    <div className="bg-slate-900 rounded-3xl border border-indigo-500/30 p-5 shadow-[0_0_50px_rgba(79,70,229,0.1)] relative overflow-hidden group">
      {/* Background Pulse */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none"></div>
      
      <div className="flex items-center justify-between mb-5 relative z-10">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-indigo-400 flex items-center gap-2">
          <i className="fas fa-brain animate-pulse"></i>
          Neural Lyria Lab
        </h2>
        <div className="flex items-center gap-2">
           <span className="text-[8px] font-mono text-emerald-500 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/30 uppercase">BBGG-Audio v2.0</span>
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        <div className="relative">
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the sonic atmosphere... (e.g. 'Ethereal cyber-noir echoes in a vast glass cathedral')"
            className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-4 text-xs focus:ring-2 focus:ring-indigo-500/50 outline-none text-slate-200 min-h-[100px] resize-none placeholder:text-slate-600"
          />
          <button 
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`absolute bottom-3 right-3 px-6 py-2 bg-indigo-600 rounded-xl text-[10px] font-bold uppercase transition-all hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 flex items-center gap-2 ${isGenerating ? 'opacity-50' : ''}`}
          >
            {isGenerating ? (
              <><i className="fas fa-sync-alt animate-spin"></i> GENERATING</>
            ) : (
              <><i className="fas fa-wand-sparkles"></i> SYNTHESIZE ATMOSPHERE</>
            )}
          </button>
        </div>

        {history.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-[8px] font-bold text-slate-500 uppercase tracking-widest ml-1">Generated Textures</h3>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
              {history.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-950/40 border border-slate-800/60 p-2 rounded-lg group/item hover:border-indigo-500/30 transition-all">
                  <span className="text-[9px] text-slate-400 truncate flex-1 mr-3 italic">"{item.prompt}"</span>
                  <button 
                    onClick={() => audioService.playVocalSnippet(item.data)}
                    className="w-6 h-6 rounded-full bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center"
                  >
                    <i className="fas fa-play text-[8px]"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-800/40 text-[7px] font-mono text-slate-600 flex justify-between items-center uppercase">
        <span>Audio Latency: 42ms</span>
        <span>Neural Weights: Loaded</span>
      </div>
    </div>
  );
};

export default MusicGenLab;
