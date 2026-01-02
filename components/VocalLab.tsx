
import React, { useState } from 'react';
import { generateNeuralVocal } from '../services/geminiService';
import { audioService } from '../services/audioService';

const VocalLab: React.FC = () => {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState('Zephyr');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim() || isGenerating) return;
    setIsGenerating(true);
    const audioData = await generateNeuralVocal(text, voice);
    if (audioData) {
      audioService.playVocalSnippet(audioData);
    }
    setIsGenerating(false);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-500 flex items-center gap-2">
          <i className="fas fa-microphone-alt"></i>
          Neural Vocal Lab
        </h2>
        <span className="text-[8px] font-mono text-slate-600 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
          TTS ENGINE: 2.5-FLASH
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <input 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter lyrics for the AI to sing..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-rose-500 outline-none text-slate-200"
          />
          <button 
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`px-4 bg-rose-600 rounded-xl text-xs font-bold transition-all hover:bg-rose-500 disabled:opacity-50 ${isGenerating ? 'animate-pulse' : ''}`}
          >
            {isGenerating ? 'GENERATING...' : 'SYNTHESIZE'}
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir'].map(v => (
            <button
              key={v}
              onClick={() => setVoice(v)}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-bold transition-all border shrink-0 ${
                voice === v ? 'bg-rose-500/20 text-rose-400 border-rose-500/50' : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
              }`}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VocalLab;
