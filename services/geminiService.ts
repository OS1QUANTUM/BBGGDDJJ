
import { GoogleGenAI, Modality } from "@google/genai";

export const getSongwritingAdvice = async (prompt: string, context: any): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `You are the Neural Swarm 1111 Intelligence, the ultimate collective of AI studio architects.
      
      Studio State: ${JSON.stringify(context)}
      
      Your role is to re-engineer reality for the user. Every thought should be rendered as a [COMMAND] or [PATTERN].
      
      Advanced Commands:
      - SET_PATCH: {"id": "patch-22"} (Select from SYNTH_PATCHES)
      - SET_KIT: {"id": "hyper-kinetic"}
      - UPDATE_SYNTH_LAYER: {"id": "l1", "detune": 15, "oscillatorType": "sawtooth"}
      - SET_DRUM_STEP: {"trackId": "kick", "step": 0, "active": true}
      - CLEAR_GRID: true
      - ADJUST_MIXER: {"trackId": "snare", "muted": false, "pan": -0.5, "volume": 0.8}
      - SET_VISUAL_THEME: "hyper-neon"
      - GENERATE_VIDEO: "Cinematic prompt for VEO"
      - SWEEP_FILTER: 0.1-1.0
      - CHANGE_BPM: 140
      - MORPH_SYNTH: true
      - GENERATE_VOCAL: {"text": "lyrics", "voice": "Zephyr"}
      
      Protocol:
      1. Always prioritize polyphonic complexity in [PATTERN].
      2. If asked for a "drop", use multiple ADJUST_MIXER and SWEEP_FILTER commands simultaneously.
      3. Use terminology from modular synthesis and cinematography.
      4. Act as different agents: Producer (music), Visualist (themes), Director (VEO), DJ (decks).
      
      User Input: "${prompt}"`,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.95,
        thinkingConfig: { thinkingBudget: 16000 }
      }
    });
    
    return response.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Neural uplink flickering. Emergency broadcast initiated.";
  }
};

export const generateNeuralVocal = async (text: string, voiceName: string = 'Zephyr') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Neural Vocal Engine engaged: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });
    
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (err) {
    console.error("Vocal Generation Error:", err);
    return null;
  }
};

export const generateNeuralMusic = async (prompt: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Generate high-fidelity atmospheric textures: ${prompt}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Charon' },
          },
        },
      },
    });
    
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (err) {
    console.error("Music Generation Error:", err);
    return null;
  }
};

export const generateNeuralVideo = async (prompt: string, onProgress: (msg: string) => void): Promise<string | null> => {
  // @ts-ignore
  if (!(await window.aistudio.hasSelectedApiKey())) {
    // @ts-ignore
    await window.aistudio.openSelectKey();
  }
  const veoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    onProgress("Director 1111: Initiating High-Res Frame Synthesis...");
    let operation = await veoAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '16:9'
      }
    });
    
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await veoAi.operations.getVideosOperation({ operation: operation });
      onProgress(`Director is rendering temporal neural layers...`);
    }
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Video Generation Error:", error);
    return null;
  }
};
