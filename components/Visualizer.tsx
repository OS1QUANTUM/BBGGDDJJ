
import React, { useEffect, useRef } from 'react';
import { audioService } from '../services/audioService';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  friction: number;
}

interface VisualizerProps {
  theme?: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ theme = 'default' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const createParticle = (freqIndex: number, magnitude: number) => {
      let hue = (freqIndex / 512) * 360 + 200;
      let friction = 0.98;
      
      switch(theme) {
        case 'hyper-neon': hue = (hue + 120) % 360; break;
        case 'void': hue = 0; break;
        case 'cyber-grid': hue = 140; break; 
        case 'solar': hue = 40; break; 
        case 'glitch': hue = Math.random() > 0.5 ? 300 : 180; break;
        case 'cinematic': hue = 220; friction = 0.95; break;
      }
      
      const magFactor = magnitude / 255;
      
      return {
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * (magnitude / 4),
        vy: (Math.random() - 0.5) * (magnitude / 4),
        size: Math.random() * 5 + (magnitude / 25),
        color: `hsla(${hue}, 80%, 60%, ${magFactor})`,
        life: 1.0,
        friction
      };
    };

    const render = () => {
      const analyser = audioService.getAnalyser();
      if (!analyser) {
        requestAnimationFrame(render);
        return;
      }

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataArray);

      // Advanced composite clearing
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = theme === 'hyper-neon' ? 'rgba(10, 0, 25, 0.15)' : 'rgba(2, 6, 23, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Spectral Flow Simulation
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < dataArray.length; i += 8) {
        if (dataArray[i] > 180) {
          particles.current.push(createParticle(i, dataArray[i]));
        }
      }

      particles.current = particles.current.filter(p => {
        p.vx *= p.friction;
        p.vy *= p.friction;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.015;
        
        ctx.beginPath();
        const drawX = p.x;
        const drawY = p.y;
        const rad = p.size * p.life;
        
        if (theme === 'cyber-grid') {
          ctx.rect(drawX - rad/2, drawY - rad/2, rad, rad);
        } else {
          ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
        }
        
        ctx.fillStyle = p.color;
        ctx.fill();
        
        return p.life > 0 && p.x > -50 && p.x < canvas.width + 50 && p.y > -50 && p.y < canvas.height + 50;
      });

      // 1111 Spectral Waveform
      ctx.beginPath();
      ctx.lineWidth = 3;
      switch(theme) {
        case 'hyper-neon': ctx.strokeStyle = 'rgba(255, 0, 255, 0.8)'; break;
        case 'cyber-grid': ctx.strokeStyle = 'rgba(16, 185, 129, 0.9)'; break;
        case 'solar': ctx.strokeStyle = 'rgba(245, 158, 11, 0.9)'; break;
        case 'cinematic': ctx.strokeStyle = 'rgba(99, 102, 241, 0.8)'; break;
        default: ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      }
      
      const step = Math.ceil(dataArray.length / canvas.width);
      const amp = canvas.height / 4;
      for(let i = 0; i < canvas.width; i++) {
        const val = dataArray[i * step] / 255.0;
        const y = canvas.height / 2 + (val - 0.5) * amp;
        if(i === 0) ctx.moveTo(i, y);
        else ctx.lineTo(i, y);
      }
      ctx.stroke();

      // Limit particle count for performance
      if (particles.current.length > 800) particles.current.splice(0, particles.current.length - 800);

      requestAnimationFrame(render);
    };

    const handleResize = () => {
      if (canvas) {
        canvas.width = canvas.parentElement?.clientWidth || 1200;
        canvas.height = canvas.parentElement?.clientHeight || 200;
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    render();
    
    return () => window.removeEventListener('resize', handleResize);
  }, [theme]);

  return (
    <div className="w-full h-64 bg-slate-950 rounded-3xl border border-slate-800/80 overflow-hidden relative shadow-2xl">
      <div className="absolute top-4 left-6 text-[10px] font-mono text-indigo-400/80 uppercase tracking-[1em] font-bold z-10 flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
        Neural Spectral Render: {theme}
      </div>
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export default Visualizer;
