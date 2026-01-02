
import React, { useState } from 'react';
import { generateNeuralVideo } from '../services/geminiService';

interface VideoGeneratorProps {
  onVideoGenerated: (url: string) => void;
  initialPrompt?: string;
}

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ onVideoGenerated, initialPrompt = "" }) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState("");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setVideoUrl(null);
    
    const url = await generateNeuralVideo(prompt, (msg) => setStatus(msg));
    
    if (url) {
      setVideoUrl(url);
      onVideoGenerated(url);
    } else {
      setStatus("Neural bridge failed. Project billing or project selection might be required.");
    }
    setIsGenerating(false);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl overflow-hidden relative">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
          <i className="fas fa-film"></i>
          Cinematic Director Suite
        </h2>
        <div className="flex items-center gap-2">
           <a 
             href="https://ai.google.dev/gemini-api/docs/billing" 
             target="_blank" 
             rel="noreferrer"
             className="text-[7px] text-slate-500 underline hover:text-indigo-400"
           >
             Billing Info
           </a>
           <span className="text-[8px] font-mono text-slate-600 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
             VEO 3.1 FAST
           </span>
        </div>
      </div>

      <div className="space-y-4">
        {videoUrl ? (
          <div className="relative group aspect-video rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
            <video 
              src={videoUrl} 
              autoPlay 
              loop 
              muted 
              className="w-full h-full object-cover"
            />
            <button 
              onClick={() => setVideoUrl(null)}
              className="absolute top-2 right-2 p-2 bg-slate-900/80 rounded-full text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <i className="fas fa-redo-alt text-xs"></i>
            </button>
          </div>
        ) : (
          <div className="aspect-video bg-slate-950 rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center text-center p-6 gap-3">
            {isGenerating ? (
              <>
                <div className="w-12 h-12 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-indigo-400 animate-pulse uppercase tracking-widest">Generating Visuals</p>
                  <p className="text-[8px] text-slate-500 font-mono">{status}</p>
                </div>
              </>
            ) : (
              <>
                <i className="fas fa-clapperboard text-3xl text-slate-800"></i>
                <p className="text-[9px] text-slate-500 uppercase tracking-widest font-medium">No Visual Stream Detected</p>
              </>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <input 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder="Describe your music video... (e.g. 'Cyberpunk street in rain')"
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none text-slate-200"
          />
          <button 
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`px-4 bg-indigo-600 rounded-xl text-xs font-bold transition-all hover:bg-indigo-500 disabled:opacity-50 ${isGenerating ? 'cursor-not-allowed' : ''}`}
          >
            {isGenerating ? <i className="fas fa-cog animate-spin"></i> : <i className="fas fa-magic"></i>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;
