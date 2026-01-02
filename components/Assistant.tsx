
import React, { useState, useRef, useEffect } from 'react';
import { getSongwritingAdvice } from '../services/geminiService';
import { Message, AICmd, Agent } from '../types';
import { SYNTH_PATCHES } from '../constants';
import AgentSwarm from './AgentSwarm';

interface AssistantProps {
  onLoadInstrument: (type: 'synth' | 'kit', id: string) => void;
  onInjectPattern: (pattern: any) => void;
  onRunCommand: (cmd: AICmd) => void;
  currentState: any;
  isAIDJActive: boolean;
  onToggleAIDJ: () => void;
}

const Assistant: React.FC<AssistantProps> = ({ 
  onLoadInstrument, onInjectPattern, onRunCommand, currentState, isAIDJActive, onToggleAIDJ 
}) => {
  const [agents, setAgents] = useState<Agent[]>([
    { id: 'a1', name: 'M-1000', role: 'Master', status: 'active', capabilities: ['Coordination', 'Strategy'] },
    { id: 'a2', name: 'Synth-X', role: 'Producer', status: 'idle', capabilities: ['Composition', 'Mixing'] },
    { id: 'a3', name: 'Neon-V', role: 'Visualist', status: 'idle', capabilities: ['Rendering', 'Lighting'] },
    { id: 'a4', name: 'Spin-9', role: 'DJ', status: 'idle', capabilities: ['Crossfading', 'Matching'] },
    { id: 'a5', name: 'Veo-Dir', role: 'Director', status: 'idle', capabilities: ['Cinematography', 'Temporal Synthesis'] }
  ]);

  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      agentName: 'M-1000',
      content: "Neural Swarm initialized. I am coordinating the Producer, Visualist, DJ, and Director agents. You can now ask me to 'Direct a music video' for your track." 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const parseMessageData = (text: string) => {
    let pattern;
    let commands: AICmd[] = [];
    
    const patternMatch = text.match(/\[PATTERN:\s*({.*?})\]/s);
    if (patternMatch) {
      try { pattern = JSON.parse(patternMatch[1]); } catch (e) {}
    }

    const commandMatch = text.match(/\[COMMANDS:\s*(\[.*?\])\]/s);
    if (commandMatch) {
      try { commands = JSON.parse(commandMatch[1]); } catch (e) {}
    }

    // Direct capture for GENERATE_VIDEO shorthand if needed, though [COMMANDS] is standard
    const videoMatch = text.match(/\[GENERATE_VIDEO:\s*"(.*?)"\]/s);
    if (videoMatch) {
      commands.push({ type: 'GENERATE_VIDEO', value: videoMatch[1] });
    }

    const suggestions: any[] = [];
    SYNTH_PATCHES.forEach(p => { if (text.toLowerCase().includes(p.name.toLowerCase().split(':')[0])) suggestions.push({ type: 'synth', id: p.id, name: p.name }); });

    return { 
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      pattern,
      commands,
      cleanedText: text.replace(/\[PATTERN:.*?\]/gs, '').replace(/\[COMMANDS:.*?\]/gs, '').replace(/\[GENERATE_VIDEO:.*?\]/gs, '').trim()
    };
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Update agent statuses to 'thinking'
    setAgents(prev => prev.map(a => ({ ...a, status: 'thinking' })));

    const response = await getSongwritingAdvice(input, { ...currentState, isAIDJActive });
    const { suggestions, pattern, commands, cleanedText } = parseMessageData(response);
    
    // Pick an agent randomly or based on role for response
    // If it's a video command, prioritize Director
    const isVideo = cleanedText.toLowerCase().includes('video') || commands.some(c => c.type === 'GENERATE_VIDEO');
    const activeAgent = isVideo ? agents.find(a => a.role === 'Director') || agents[0] : agents[Math.floor(Math.random() * (agents.length - 1))];

    setMessages(prev => [...prev, { 
      role: 'assistant', 
      agentName: activeAgent.name,
      content: cleanedText,
      suggestedInstruments: suggestions,
      injectedPattern: pattern,
      commands: commands
    }]);
    
    setIsLoading(false);
    setAgents(prev => prev.map(a => ({ ...a, status: a.id === activeAgent.id ? 'active' : 'idle' })));

    if (pattern) onInjectPattern(pattern);
    commands.forEach(cmd => onRunCommand(cmd));
  };

  return (
    <div className="flex flex-col gap-4 h-full max-h-[1000px]">
      {/* AI GUI / Swarm Control */}
      <AgentSwarm agents={agents} />

      <div className="flex-1 flex flex-col bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden min-h-0">
        <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">Neural Uplink</h2>
          </div>
          <button 
            onClick={onToggleAIDJ}
            className={`px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest border transition-all ${
              isAIDJActive ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/50' : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
          >
            {isAIDJActive ? 'Autonomous DJ: ON' : 'Autonomous DJ: OFF'}
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-950/40">
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              {m.agentName && <span className="text-[7px] font-bold text-slate-500 uppercase mb-1 ml-1">{m.agentName}</span>}
              <div className={`
                max-w-[92%] p-3 rounded-xl text-[11px] leading-relaxed
                ${m.role === 'user' ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-100' : 'bg-slate-800/60 border border-slate-700/50 text-slate-300'}
              `}>
                {m.content}
                {m.commands && m.commands.some(c => c.type === 'GENERATE_VIDEO') && (
                  <div className="mt-2 p-2 bg-indigo-500/10 rounded border border-indigo-500/30 text-[8px] font-mono italic">
                    Director signal received. Cinematic generation initiated.
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && <div className="text-[8px] font-mono text-indigo-400 animate-pulse">SWARM AGENTS COLLABORATING...</div>}
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Issue command to the swarm..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
            />
            <button onClick={handleSend} disabled={isLoading} className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
              <i className="fas fa-terminal text-sm text-white"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
