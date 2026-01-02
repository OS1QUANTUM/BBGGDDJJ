
export type InstrumentType = 'synth' | 'sampler' | 'drum';

export interface Step {
  active: boolean;
  velocity: number;
}

export interface Track {
  id: string;
  name: string;
  type: InstrumentType;
  steps: Step[];
  muted: boolean;
  color: string;
}

export type OscillatorType = 'sine' | 'square' | 'sawtooth' | 'triangle';

export interface SynthPatch {
  id: string;
  name: string;
  category: 'Lead' | 'Pad' | 'Bass' | 'Keys';
  oscillatorType: OscillatorType;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  cutoff: number;
  resonance: number;
  description: string;
}

export interface DrumKit {
  id: string;
  name: string;
  description: string;
  sounds: { [key: string]: string };
}

export interface RhythmPattern {
  id: string;
  name: string;
  genre: string;
  tracks: { [trackId: string]: number[] };
}

export interface SynthRackLayer {
  id: string;
  name: string;
  oscillatorType: OscillatorType;
  detune: number;
  volume: number;
  pan: number;
  active: boolean;
}

export interface AudioEffectConfig {
  id: string;
  type: EffectType;
  label: string;
  active: boolean;
  params: { [key: string]: number };
}

export type VisualTheme = 'default' | 'hyper-neon' | 'void' | 'cyber-grid' | 'solar' | 'glitch' | 'ambient' | 'cinematic';

export interface Project {
  id: string;
  name: string;
  updatedAt: number;
  bpm: number;
  tracks: Track[];
  melodicSteps: { [key: number]: string[] };
  effects: AudioEffectConfig[];
  synthLayers: SynthRackLayer[];
  visualTheme: VisualTheme;
  videoUrl?: string | null;
}

export type EffectType = 'distortion' | 'delay' | 'reverb' | 'filter' | 'bitcrush' | 'formant';

export interface Agent {
  id: string;
  name: string;
  role: 'Producer' | 'Visualist' | 'DJ' | 'Master' | 'Vocalist' | 'Director';
  status: 'active' | 'idle' | 'thinking';
  capabilities: string[];
}

export interface AICmd {
  type: 'SWEEP_FILTER' | 'TRIGGER_DROP' | 'CHANGE_BPM' | 'RANDOMIZE_ENTROPY' | 'MUTE_TRACK' | 'SET_EFFECT' | 'SET_VISUAL_THEME' | 'DJ_CROSSFADE' | 'SYNC_DECKS' | 'GENERATE_VOCAL' | 'MORPH_SYNTH' | 'GENERATE_VIDEO' | 'SET_PATCH' | 'SET_KIT' | 'UPDATE_SYNTH_LAYER' | 'SET_DRUM_STEP' | 'CLEAR_GRID' | 'ADJUST_MIXER';
  value: any;
  duration?: number;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  agentName?: string;
  suggestedInstruments?: { type: 'synth' | 'kit', id: string, name: string }[];
  injectedPattern?: {
    drums?: { [trackId: string]: number[] };
    melody?: { [stepIndex: number]: string[] };
  };
  commands?: AICmd[];
}
