
import { NOTES, SYNTH_PATCHES } from '../constants';
import { SynthPatch, AudioEffectConfig, SynthRackLayer } from '../types';

class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private effectsChain: { [id: string]: any } = {};
  
  private trackNodes: Map<string, { gain: GainNode; panner: StereoPannerNode; vol: GainNode }> = new Map();
  private activeOscillators: Map<string, { oscNodes: OscillatorNode[]; gain: GainNode; filter: BiquadFilterNode }> = new Map();
  private currentPatch: SynthPatch = SYNTH_PATCHES[0];
  private rackLayers: SynthRackLayer[] = [];

  constructor() {}

  async init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 44100 });
    
    this.masterGain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;

    this.initEffectNodes();

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    this.masterGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
  }

  private initEffectNodes() {
    if (!this.ctx) return;

    const distortion = this.ctx.createWaveShaper();
    distortion.curve = this.makeDistortionCurve(400);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 20000;

    const delay = this.ctx.createDelay(2.0);
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.5;
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);

    const reverb = this.ctx.createConvolver();
    reverb.buffer = this.buildImpulseResponse(2.5, 2.0);

    const formantFilter = this.ctx.createBiquadFilter();
    formantFilter.type = 'bandpass';
    formantFilter.frequency.value = 800;
    formantFilter.Q.value = 10;

    this.effectsChain = {
      distortion: { node: distortion, active: false },
      filter: { node: filter, active: true },
      delay: { node: delay, feedback: delayFeedback, active: false },
      reverb: { node: reverb, active: false },
      formant: { node: formantFilter, active: false }
    };
  }

  private buildImpulseResponse(duration: number, decay: number) {
    if (!this.ctx) return null;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    for (let i = 0; i < 2; i++) {
      const channelData = impulse.getChannelData(i);
      for (let j = 0; j < length; j++) {
        channelData[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / length, decay);
      }
    }
    return impulse;
  }

  private makeDistortionCurve(amount: number) {
    const k = amount;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  updateEffect(config: AudioEffectConfig) {
    if (!this.ctx || !this.effectsChain[config.type]) return;
    const effect = this.effectsChain[config.type];
    effect.active = config.active;

    if (config.type === 'filter') {
      const f = Math.pow(2, (config.params.cutoff || 0.8) * 13 + 5);
      effect.node.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.05);
      effect.node.Q.setTargetAtTime((config.params.resonance || 0.1) * 20, this.ctx.currentTime, 0.05);
    } else if (config.type === 'formant') {
      const shift = config.params.shift || 0.5;
      effect.node.frequency.setTargetAtTime(300 + shift * 2000, this.ctx.currentTime, 0.05);
    } else if (config.type === 'delay') {
      effect.node.delayTime.setTargetAtTime(config.params.time || 0.375, this.ctx.currentTime, 0.05);
      effect.feedback.gain.setTargetAtTime(config.params.feedback || 0.4, this.ctx.currentTime, 0.05);
    } else if (config.type === 'distortion') {
      effect.node.curve = this.makeDistortionCurve((config.params.amount || 0.2) * 1000);
    }
  }

  private connectSource(source: AudioNode) {
    if (!this.ctx || !this.masterGain) return;
    let lastNode = source;
    const order: string[] = ['distortion', 'formant', 'filter', 'delay', 'reverb'];
    order.forEach(id => {
      const effect = this.effectsChain[id];
      if (effect && effect.active) {
        lastNode.connect(effect.node);
        lastNode = effect.node;
      }
    });
    lastNode.connect(this.masterGain);
  }

  private getTrackNodes(trackId: string) {
    if (!this.ctx || !this.masterGain) return null;
    if (!this.trackNodes.has(trackId)) {
      const vol = this.ctx.createGain();
      const panner = this.ctx.createStereoPanner();
      const gain = this.ctx.createGain();
      panner.connect(vol);
      vol.connect(gain);
      this.connectSource(gain);
      this.trackNodes.set(trackId, { gain, panner, vol });
    }
    return this.trackNodes.get(trackId)!;
  }

  setTrackPan(trackId: string, pan: number) {
    if (!this.ctx) return;
    const nodes = this.getTrackNodes(trackId);
    if (nodes) nodes.panner.pan.setTargetAtTime(pan, this.ctx.currentTime, 0.1);
  }

  setTrackVolume(trackId: string, volume: number) {
    if (!this.ctx) return;
    const nodes = this.getTrackNodes(trackId);
    if (nodes) nodes.vol.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
  }

  performFilterSweep(target: number, duration: number) {
    if (!this.ctx || !this.effectsChain.filter) return;
    const filterNode = this.effectsChain.filter.node as BiquadFilterNode;
    const f = Math.pow(2, target * 13 + 5);
    filterNode.frequency.exponentialRampToValueAtTime(f, this.ctx.currentTime + duration);
  }

  updateMasterFX(x: number, y: number) {
    if (!this.ctx) return;
    if (this.effectsChain.filter) {
      const f = Math.pow(2, x * 13 + 5);
      this.effectsChain.filter.node.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.05);
    }
    if (this.effectsChain.delay) {
      this.effectsChain.delay.feedback.gain.setTargetAtTime(y * 0.8, this.ctx.currentTime, 0.05);
    }
  }

  setRackLayers(layers: SynthRackLayer[]) {
    this.rackLayers = layers;
  }

  playVocalSnippet(base64: string) {
    if (!this.ctx) return;
    try {
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      
      this.decodeAudioData(bytes, this.ctx, 24000, 1).then(buffer => {
        if (!this.ctx) return;
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.value = 1.0;
        source.connect(gain);
        this.connectSource(gain);
        source.start();
      });
    } catch (e) { console.error("Audio Decode Error:", e); }
  }

  private async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  playDrum(trackId: string, velocity: number = 1.0) {
    if (!this.ctx) return;
    const nodes = this.getTrackNodes(trackId);
    if (!nodes) return;
    const buffer = this.createDrumBuffer(trackId);
    const source = this.ctx.createBufferSource();
    const velGain = this.ctx.createGain();
    velGain.gain.value = velocity;
    source.buffer = buffer;
    source.connect(velGain);
    velGain.connect(nodes.panner);
    source.start();
  }

  startNote(noteName: string, freq: number) {
    if (!this.ctx || !this.masterGain) return;
    this.stopNote(noteName);
    
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.currentPatch.cutoff, this.ctx.currentTime);
    filter.Q.setValueAtTime(this.currentPatch.resonance, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + this.currentPatch.attack);

    const activeLayers = this.rackLayers.filter(l => l.active);
    const oscNodes: OscillatorNode[] = [];

    if (activeLayers.length === 0) {
      const osc = this.ctx.createOscillator();
      osc.type = this.currentPatch.oscillatorType;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.connect(filter);
      oscNodes.push(osc);
    } else {
      activeLayers.forEach(layer => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const lGain = this.ctx.createGain();
        const lPanner = this.ctx.createStereoPanner();
        osc.type = layer.oscillatorType;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc.detune.setValueAtTime(layer.detune, this.ctx.currentTime);
        lGain.gain.value = layer.volume;
        lPanner.pan.value = layer.pan;
        osc.connect(lGain);
        lGain.connect(lPanner);
        lPanner.connect(filter);
        oscNodes.push(osc);
      });
    }

    filter.connect(gain);
    this.connectSource(gain);
    oscNodes.forEach(o => o.start());
    this.activeOscillators.set(noteName, { oscNodes, gain, filter });
  }

  stopNote(noteName: string) {
    const active = this.activeOscillators.get(noteName);
    if (active && this.ctx) {
      const { oscNodes, gain } = active;
      gain.gain.cancelScheduledValues(this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + this.currentPatch.release);
      setTimeout(() => { 
        try { oscNodes.forEach(o => { o.stop(); o.disconnect(); }); } catch (e) {}
      }, this.currentPatch.release * 1000 + 100);
      this.activeOscillators.delete(noteName);
    }
  }

  private createDrumBuffer(type: string): AudioBuffer {
    if (!this.ctx) throw new Error('Context not initialized');
    const sampleRate = this.ctx.sampleRate;
    const duration = 0.5;
    const buffer = this.ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const noise = (Math.random() * 2 - 1);
      
      if (type === 'kick') {
        data[i] = Math.sin(2 * Math.PI * 150 * Math.exp(-35 * t)) * Math.exp(-12 * t);
      } else if (type === 'snare') {
        data[i] = (noise * 0.5 + Math.sin(180 * t) * 0.1) * Math.exp(-22 * t);
      } else if (type === 'hihat') {
        data[i] = noise * Math.exp(-90 * t) * 0.2;
      } else if (type === 'clap') {
        data[i] = noise * Math.exp(-45 * t) * 0.15;
      } else if (type === 'shaker') {
        data[i] = noise * Math.exp(-120 * t) * 0.1 * (i % 200 > 100 ? 0 : 1);
      } else if (type === 'cowbell') {
        const freq1 = 800;
        const freq2 = 540;
        data[i] = (Math.sin(2 * Math.PI * freq1 * t) + Math.sin(2 * Math.PI * freq2 * t)) * Math.exp(-10 * t) * 0.2;
      } else if (type === 'tom') {
        data[i] = Math.sin(2 * Math.PI * 250 * Math.exp(-20 * t)) * Math.exp(-8 * t);
      } else if (type === 'rim') {
        data[i] = Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-50 * t) * 0.3;
      } else {
        data[i] = noise * Math.exp(-15 * t) * 0.1;
      }
    }
    return buffer;
  }

  setPatch(patch: SynthPatch) { this.currentPatch = patch; }
  getAnalyser() { return this.analyser; }
  setVolume(val: number) { if (this.masterGain && this.ctx) this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.05); }
}

export const audioService = new AudioService();
