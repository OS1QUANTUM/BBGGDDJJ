
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Sequencer from './components/Sequencer';
import PianoRoll from './components/PianoRoll';
import Assistant from './components/Assistant';
import Visualizer from './components/Visualizer';
import InstrumentIndex from './components/InstrumentIndex';
import XYPad from './components/XYPad';
import EffectsRack from './components/EffectsRack';
import DJDeck from './components/DJDeck';
import SynthRack from './components/SynthRack';
import VocalLab from './components/VocalLab';
import MusicGenLab from './components/MusicGenLab';
import ProjectManager from './components/ProjectManager';
import DrumPatternLibrary from './components/DrumPatternLibrary';
import AirgapModule from './components/AirgapModule';
import VirtualDriveSuite from './components/VirtualDriveSuite';
import StandardMount from './components/StandardMount';
import { audioService } from './services/audioService';
import { storageService } from './services/storageService';
import { generateNeuralVocal } from './services/geminiService';
import { GRID_SIZE, DEFAULT_BPM, DRUM_TRACKS, SYNTH_PATCHES, DRUM_KITS, NOTES, RHYTHM_PATTERNS } from './constants';
import { Track, SynthPatch, DrumKit, AICmd, AudioEffectConfig, VisualTheme, SynthRackLayer, Project, RhythmPattern } from './types';

const App: React.FC = () => {
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  const [volume, setVolume] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [currentPatch, setCurrentPatch] = useState<SynthPatch>(SYNTH_PATCHES[0]);
  const [currentKit, setCurrentKit] = useState<DrumKit>(DRUM_KITS[0]);
  const [entropy, setEntropy] = useState(0);
  const [visualTheme, setVisualTheme] = useState<VisualTheme>('default');
  const [isAIDJActive, setIsAIDJActive] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("1111 Alpha One");
  
  // Virtual Drive State
  const [isDriveSuiteOpen, setIsDriveSuiteOpen] = useState(false);
  const [airgapMount, setAirgapMount] = useState<string | null>(null);
  const [standardMount, setStandardMount] = useState<string | null>(null);

  // Neural Pulse Tracker
  const [pulseComponents, setPulseComponents] = useState<Set<string>>(new Set());

  const [effects, setEffects] = useState<AudioEffectConfig[]>([
    { id: 'dist-01', type: 'distortion', label: 'Overdrive', active: false, params: { amount: 0.2 } },
    { id: 'formant-01', type: 'formant', label: 'Vocal Morph', active: false, params: { shift: 0.5 } },
    { id: 'filt-01', type: 'filter', label: 'S-Filter', active: true, params: { cutoff: 0.8, resonance: 0.1 } },
    { id: 'del-01', type: 'delay', label: 'E-Delay', active: false, params: { time: 0.375, feedback: 0.4 } },
    { id: 'rev-01', type: 'reverb', label: 'Nebula', active: false, params: { mix: 0.5 } }
  ]);

  const [synthLayers, setSynthLayers] = useState<SynthRackLayer[]>([
    { id: 'l1', name: 'Sub Pulse', oscillatorType: 'sawtooth', detune: 0, volume: 0.4, pan: 0, active: true },
    { id: 'l2', name: 'Glow Sine', oscillatorType: 'sine', detune: 12, volume: 0.3, pan: -0.5, active: true }
  ]);

  const [melodicSteps, setMelodicSteps] = useState<{ [key: number]: string[] }>({});
  const [tracks, setTracks] = useState<Track[]>(
    DRUM_TRACKS.map(d => ({
      id: d.id,
      name: d.name,
      type: 'drum',
      muted: false,
      color: d.color,
      steps: Array.from({ length: GRID_SIZE }, () => ({ active: false, velocity: 1 })),
    }))
  );

  const timerRef = useRef<number | null>(null);

  const triggerPulse = (component: string) => {
    setPulseComponents(prev => new Set(prev).add(component));
    setTimeout(() => {
      setPulseComponents(prev => {
        const next = new Set(prev);
        next.delete(component);
        return next;
      });
    }, 1000);
  };

  useEffect(() => { 
    const init = async () => {
      await storageService.init();
      const session = storageService.loadSession();
      if (session) {
        if (session.bpm) setBpm(session.bpm);
        if (session.tracks) setTracks(session.tracks);
        if (session.melodicSteps) setMelodicSteps(session.melodicSteps);
        if (session.effects) setEffects(session.effects);
        if (session.synthLayers) setSynthLayers(session.synthLayers);
        if (session.visualTheme) setVisualTheme(session.visualTheme);
      }
    };
    init();
  }, []);

  useEffect(() => {
    storageService.saveSession({ bpm, tracks, melodicSteps, effects, synthLayers, visualTheme, videoUrl });
  }, [bpm, tracks, melodicSteps, effects, synthLayers, visualTheme, videoUrl]);

  useEffect(() => { audioService.setPatch(currentPatch); }, [currentPatch]);
  useEffect(() => { audioService.setRackLayers(synthLayers); }, [synthLayers]);
  useEffect(() => { effects.forEach(e => audioService.updateEffect(e)); }, [effects]);

  const togglePlayback = () => { audioService.init(); setIsPlaying(!isPlaying); };

  const handleCommand = async (cmd: AICmd) => {
    switch(cmd.type) {
      case 'SET_EFFECT':
        triggerPulse('effects');
        setEffects(prev => prev.map(e => e.type === cmd.value.id ? { ...e, ...cmd.value } : e));
        break;
      case 'SET_VISUAL_THEME':
        triggerPulse('visualizer');
        setVisualTheme(cmd.value);
        break;
      case 'SWEEP_FILTER':
        triggerPulse('effects');
        audioService.performFilterSweep(cmd.value, cmd.duration || 1);
        break;
      case 'GENERATE_VOCAL':
        triggerPulse('vocal');
        const vocalBuffer = await generateNeuralVocal(cmd.value.text, cmd.value.voice);
        if (vocalBuffer) audioService.playVocalSnippet(vocalBuffer);
        break;
      case 'GENERATE_VIDEO':
        triggerPulse('visualizer');
        setVisualTheme('cinematic');
        break;
      case 'MORPH_SYNTH':
        triggerPulse('synth');
        setSynthLayers(prev => prev.map(l => ({ ...l, detune: l.detune + (Math.random() - 0.5) * 15 })));
        break;
      case 'CHANGE_BPM':
        setBpm(cmd.value);
        break;
      case 'RANDOMIZE_ENTROPY':
        setEntropy(cmd.value);
        break;
      case 'SET_PATCH':
        triggerPulse('instruments');
        const patch = SYNTH_PATCHES.find(p => p.id === cmd.value.id);
        if (patch) setCurrentPatch(patch);
        break;
      case 'SET_KIT':
        triggerPulse('instruments');
        const kit = DRUM_KITS.find(k => k.id === cmd.value.id);
        if (kit) setCurrentKit(kit);
        break;
      case 'UPDATE_SYNTH_LAYER':
        triggerPulse('synth');
        setSynthLayers(prev => prev.map(l => l.id === cmd.value.id ? { ...l, ...cmd.value } : l));
        break;
      case 'SET_DRUM_STEP':
        triggerPulse('sequencer');
        setTracks(prev => prev.map(t => t.id === cmd.value.trackId ? {
          ...t, steps: t.steps.map((s, i) => i === cmd.value.step ? { ...s, active: cmd.value.active } : s)
        } : t));
        break;
      case 'CLEAR_GRID':
        triggerPulse('sequencer');
        setTracks(prev => prev.map(t => ({ ...t, steps: t.steps.map(s => ({ ...s, active: false })) })));
        setMelodicSteps({});
        break;
      case 'ADJUST_MIXER':
        triggerPulse('sequencer');
        if (cmd.value.muted !== undefined) {
          setTracks(prev => prev.map(t => t.id === cmd.value.trackId ? { ...t, muted: cmd.value.muted } : t));
        }
        if (cmd.value.pan !== undefined) {
          audioService.setTrackPan(cmd.value.trackId, cmd.value.pan);
        }
        if (cmd.value.volume !== undefined) {
          audioService.setTrackVolume(cmd.value.trackId, cmd.value.volume);
        }
        break;
    }
  };

  const handleLoadProject = (project: Project) => {
    setBpm(project.bpm); setTracks(project.tracks); setMelodicSteps(project.melodicSteps);
    setEffects(project.effects); setSynthLayers(project.synthLayers); setVisualTheme(project.visualTheme);
    setProjectName(project.name);
  };

  const handleSaveProject = async (name: string) => {
    const project: Project = { id: crypto.randomUUID(), name, updatedAt: Date.now(), bpm, tracks, melodicSteps, effects, synthLayers, visualTheme, videoUrl: null };
    await storageService.saveProject(project);
    setProjectName(name);
  };

  const applyRhythmPattern = (pattern: RhythmPattern) => {
    setTracks(prev => prev.map(track => {
      const activeSteps = pattern.tracks[track.id];
      if (!activeSteps) return track;
      const newSteps = [...track.steps];
      for (let i = 0; i < GRID_SIZE; i += 16) {
        activeSteps.forEach(s => { if (i + s < GRID_SIZE) newSteps[i + s] = { ...newSteps[i + s], active: true }; });
      }
      return { ...track, steps: newSteps };
    }));
  };

  const handleMountDrive = (url: string, airgap: boolean) => {
    if (airgap) { setAirgapMount(url); setStandardMount(null); } 
    else { setStandardMount(url); setAirgapMount(null); }
    setIsDriveSuiteOpen(false);
  };

  const toggleStep = (trackId: string, stepIndex: number) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, steps: t.steps.map((s, idx) => idx === stepIndex ? { ...s, active: !s.active } : s) } : t));
    if (!isPlaying) { audioService.init(); audioService.playDrum(trackId); }
  };

  const toggleMelodicStep = (step: number, note: string) => {
    setMelodicSteps(prev => {
      const stepNotes = prev[step] || [];
      const newStepNotes = stepNotes.includes(note) ? stepNotes.filter(n => n !== note) : [...stepNotes, note];
      return { ...prev, [step]: newStepNotes };
    });
  };

  const injectPattern = (pattern: any) => {
    if (pattern.drums) {
      setTracks(prev => prev.map(track => {
        const activeIndices = pattern.drums[track.id] || [];
        return { ...track, steps: track.steps.map((s, idx) => ({ ...s, active: activeIndices.includes(idx % 16) || s.active })) };
      }));
    }
    if (pattern.melody) setMelodicSteps(prev => ({ ...prev, ...pattern.melody }));
  };

  useEffect(() => {
    if (isPlaying) {
      const stepInterval = (60 / bpm / 4) * 1000;
      timerRef.current = window.setInterval(() => {
        setCurrentStep(prev => {
          const next = (prev + 1) % GRID_SIZE;
          tracks.forEach(track => {
            if (track.steps[next].active && !track.muted) {
              const velocity = 0.8 + Math.random() * 0.4;
              if (!(entropy > 0 && Math.random() < entropy * 0.2)) audioService.playDrum(track.id, velocity);
            }
          });
          (melodicSteps[next] || []).forEach(noteName => {
            const nData = NOTES.find(n => n.note === noteName);
            if (nData) { audioService.startNote(noteName, nData.freq); setTimeout(() => audioService.stopNote(noteName), stepInterval * 0.8); }
          });
          return next;
        });
      }, stepInterval);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCurrentStep(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, bpm, tracks, melodicSteps, entropy, isAIDJActive]);

  return (
    <div className={`min-h-screen bg-slate-950 flex flex-col text-slate-200 selection:bg-indigo-500/30 transition-all duration-1000 theme-${visualTheme}`}>
      <Header bpm={bpm} setBpm={setBpm} isPlaying={isPlaying} togglePlayback={togglePlayback} volume={volume} setVolume={(v) => { setVolume(v); audioService.setVolume(v); }} />
      
      <main className="flex-1 p-4 space-y-4 max-w-[1920px] mx-auto w-full overflow-x-hidden">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          <div className="xl:col-span-9 space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
               <div className={`lg:col-span-8 space-y-6 transition-all duration-500 ${pulseComponents.has('visualizer') ? 'scale-[1.01] brightness-125' : ''}`}>
                  <Visualizer theme={visualTheme} />
                  <MusicGenLab />
               </div>
               <div className="lg:col-span-4 flex flex-col gap-6">
                  <div className={`transition-all duration-500 ${pulseComponents.has('instruments') ? 'ring-2 ring-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.4)] rounded-2xl' : ''}`}>
                    <InstrumentIndex currentPatch={currentPatch} setCurrentPatch={setCurrentPatch} currentKit={currentKit} setCurrentKit={setCurrentKit} />
                  </div>
                  <DrumPatternLibrary onSelectPattern={applyRhythmPattern} />
                  <div className={`transition-all duration-500 ${pulseComponents.has('vocal') ? 'ring-2 ring-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.4)] rounded-2xl' : ''}`}>
                    <VocalLab />
                  </div>
                  <ProjectManager currentProjectName={projectName} onLoad={handleLoadProject} onSaveCurrent={handleSaveProject} onOpenDriveSuite={() => setIsDriveSuiteOpen(true)} />
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
               <div className={`lg:col-span-4 transition-all duration-500 ${pulseComponents.has('synth') ? 'ring-2 ring-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.4)] rounded-2xl' : ''}`}>
                  <SynthRack layers={synthLayers} setLayers={setSynthLayers} />
               </div>
               <div className={`lg:col-span-8 flex flex-col gap-6 transition-all duration-500 ${pulseComponents.has('effects') ? 'ring-2 ring-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.4)] rounded-2xl' : ''}`}>
                  <div className="grid grid-cols-2 gap-6">
                    <DJDeck deckId="A" isActive={currentStep % 32 < 16} bpm={bpm} />
                    <DJDeck deckId="B" isActive={currentStep % 32 >= 16} bpm={bpm} />
                  </div>
                  <EffectsRack effects={effects} updateEffect={(id, u) => setEffects(prev => prev.map(e => e.id === id ? {...e, ...u} : e))} />
               </div>
            </div>
            
            <div className={`grid grid-cols-1 2xl:grid-cols-2 gap-6 transition-all duration-500 ${pulseComponents.has('sequencer') ? 'ring-2 ring-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.3)] rounded-2xl' : ''}`}>
               <Sequencer tracks={tracks} setTracks={setTracks} currentStep={currentStep} toggleStep={toggleStep} />
               <PianoRoll currentStep={currentStep} melodicSteps={melodicSteps} toggleMelodicStep={toggleMelodicStep} />
            </div>
          </div>

          <div className="xl:col-span-3 h-full">
            <Assistant 
              onLoadInstrument={(t, id) => console.log('Load', id)} 
              onInjectPattern={injectPattern} 
              onRunCommand={handleCommand}
              isAIDJActive={isAIDJActive}
              onToggleAIDJ={() => setIsAIDJActive(!isAIDJActive)}
              currentState={{ 
                bpm, entropy, isPlaying, visualTheme, projectName,
                activeEffects: effects.filter(e => e.active).map(e => e.type),
                synthLayerCount: synthLayers.length,
                step: currentStep,
                patch: currentPatch.name,
                kit: currentKit.name
              }}
            />
          </div>
        </div>
      </main>

      {isDriveSuiteOpen && <VirtualDriveSuite onMount={handleMountDrive} onClose={() => setIsDriveSuiteOpen(false)} />}
      {airgapMount && <AirgapModule mountUrl={airgapMount} onClose={() => setAirgapMount(null)} />}
      {standardMount && <StandardMount url={standardMount} onClose={() => setStandardMount(null)} />}

      <footer className="py-4 px-8 bg-slate-900/60 backdrop-blur-xl border-t border-slate-800/60 flex justify-between items-center text-[8px] font-mono text-slate-500">
        <div className="flex gap-6">
          <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> CORE: 44.1kHz</span>
          <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div> SWARM_LOAD: HIGH</span>
          <span className="flex items-center gap-2 font-bold text-indigo-400 uppercase tracking-widest">Global Neural Override: Engaged</span>
        </div>
        <div className="uppercase tracking-[0.8em] font-bold">1111 // Sonic Evolution // BBGG-X</div>
      </footer>
    </div>
  );
};

export default App;
