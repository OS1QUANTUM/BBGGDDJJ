
import { SynthPatch, DrumKit, OscillatorType, RhythmPattern } from './types';

export const GRID_SIZE = 320; 
export const PAGE_SIZE = 16;
export const DEFAULT_BPM = 124;

const OCTAVES = [1, 2, 3, 4, 5];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BASE_FREQS: { [key: string]: number } = {
  'C': 16.35, 'C#': 17.32, 'D': 18.35, 'D#': 19.45, 'E': 20.60, 'F': 21.83,
  'F#': 23.12, 'G': 24.50, 'G#': 25.96, 'A': 27.50, 'A#': 29.14, 'B': 30.87
};

export const NOTES = OCTAVES.flatMap(oct => 
  NOTE_NAMES.map(name => ({
    note: `${name}${oct}`,
    freq: BASE_FREQS[name] * Math.pow(2, oct),
    key: oct === 3 ? name.toLowerCase() : null 
  }))
);

const categories: SynthPatch['category'][] = ['Lead', 'Pad', 'Bass', 'Keys'];
const oscTypes: OscillatorType[] = ['sine', 'square', 'sawtooth', 'triangle'];

export const SYNTH_PATCHES: SynthPatch[] = Array.from({ length: 80 }).map((_, i) => ({
  id: `patch-${i}`,
  name: `Engine ${i + 1}: ${['Vortex', 'Nebula', 'Pulse', 'Zenith', 'Echo'][i % 5]} ${i}`,
  category: categories[i % 4],
  oscillatorType: oscTypes[i % 4],
  attack: 0.01 + (i * 0.02) % 2,
  decay: 0.1 + (i * 0.05) % 1,
  sustain: 0.2 + (i * 0.01) % 0.8,
  release: 0.1 + (i * 0.1) % 2.5,
  cutoff: 200 + (i * 150) % 8000,
  resonance: 1 + (i % 12),
  description: `Precision-tuned ${categories[i % 4]} unit for professional scoring.`
}));

export const DRUM_KITS: DrumKit[] = [
  {
    id: 'genesis-808',
    name: 'Genesis 808',
    description: 'Sub-heavy kick, iconic snare, and sharp hats.',
    sounds: { kick: 'kick-deep', snare: 'snare-crisp', hihat: 'hat-closed', clap: 'clap-tight' }
  },
  {
    id: 'techno-core',
    name: 'Techno Core',
    description: 'Driving warehouse kicks and industrial textures.',
    sounds: { kick: 'kick-punchy', snare: 'snare-noisy', hihat: 'hat-metallic', clap: 'clap-heavy' }
  },
  {
    id: 'lofi-dream',
    name: 'LoFi Dream',
    description: 'Muffled, warm sounds with vinyl crackle energy.',
    sounds: { kick: 'kick-soft', snare: 'snare-box', hihat: 'hat-dull', clap: 'clap-snap' }
  },
  {
    id: 'hyper-kinetic',
    name: 'Hyper Kinetic',
    description: 'High-frequency glitches and digital percussion.',
    sounds: { kick: 'kick-clicky', snare: 'snare-glitch', hihat: 'hat-razor', clap: 'clap-digital' }
  }
];

export const DRUM_TRACKS = [
  { id: 'kick', name: 'Kick', color: 'bg-rose-500' },
  { id: 'snare', name: 'Snare', color: 'bg-blue-500' },
  { id: 'hihat', name: 'Hi-Hat', color: 'bg-amber-500' },
  { id: 'clap', name: 'Clap', color: 'bg-emerald-500' },
  { id: 'tom', name: 'High Tom', color: 'bg-purple-500' },
  { id: 'perc', name: 'Percussion', color: 'bg-cyan-500' },
  { id: 'shaker', name: 'Shaker', color: 'bg-orange-500' },
  { id: 'rim', name: 'Rimshot', color: 'bg-yellow-500' },
  { id: 'cowbell', name: 'Cowbell', color: 'bg-indigo-400' },
  { id: 'crash', name: 'Crash', color: 'bg-pink-500' }
];

export const RHYTHM_PATTERNS: RhythmPattern[] = [
  {
    id: 'house-four',
    name: 'House 4/4',
    genre: 'House',
    tracks: {
      kick: [0, 4, 8, 12],
      snare: [4, 12],
      hihat: [2, 6, 10, 14],
      clap: [4, 12]
    }
  },
  {
    id: 'trap-basic',
    name: 'Trap Standard',
    genre: 'Trap',
    tracks: {
      kick: [0, 11],
      snare: [4, 12],
      hihat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
    }
  },
  {
    id: 'techno-drive',
    name: 'Techno Driving',
    genre: 'Techno',
    tracks: {
      kick: [0, 4, 8, 12],
      hihat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      perc: [3, 7, 11, 15],
      rim: [6, 14]
    }
  },
  {
    id: 'boombap-classic',
    name: 'BoomBap Classic',
    genre: 'Hip Hop',
    tracks: {
      kick: [0, 2, 8],
      snare: [4, 12],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14]
    }
  }
];
