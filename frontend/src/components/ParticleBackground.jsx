import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * ParticleBackground
 * Lightweight, high-performance ambient particle canvas and radial lighting.
 * Matches the immersive aesthetic of NeuroSleep AI while maintaining 60fps
 * with zero interference to clicks or scrolling (pointer-events-none).
 */
export default function ParticleBackground() {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let particles = [];
    let isTabVisible = !document.hidden;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
    };

    const initParticles = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      // Low density for performance and readability
      const count = width < 768 ? 32 : 55;
      particles = [];

      for (let i = 0; i < count; i++) {
        // Mostly crisp white stars, with some glowing cyan and emerald environmental specks
        const colorType = Math.random();
        let color = '248, 250, 252'; // white
        if (colorType > 0.8) color = '6, 182, 212'; // cyan
        else if (colorType > 0.65) color = '34, 197, 94'; // emerald green

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.2 + 0.6,
          baseAlpha: Math.random() * 0.45 + 0.15,
          alpha: 0.3,
          alphaSpeed: Math.random() * 0.008 + 0.003,
          alphaOffset: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.15,
          vy: -(Math.random() * 0.2 + 0.05), // subtle upward drift
          color,
          isGlowing: Math.random() > 0.85,
        });
      }
    };

    let tick = 0;
    const render = () => {
      if (!isTabVisible) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      // Only draw particles in dark mode
      if (isDark) {
        tick += 1;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Slow drift movement
          if (!prefersReducedMotion) {
            p.x += p.vx;
            p.y += p.vy;

            // Wrap around edges seamlessly
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            // Breathing / twinkling opacity
            p.alpha = p.baseAlpha + Math.sin(tick * p.alphaSpeed + p.alphaOffset) * 0.18;
          }

          const currentAlpha = Math.max(0.08, Math.min(0.85, p.alpha));

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${currentAlpha})`;

          if (p.isGlowing && !prefersReducedMotion) {
            ctx.shadowBlur = 6;
            ctx.shadowColor = `rgba(${p.color}, 0.6)`;
          } else {
            ctx.shadowBlur = 0;
          }

          ctx.fill();
        }
      }

      if (!prefersReducedMotion && isDark) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    resizeCanvas();
    initParticles();
    render();

    const handleResize = () => {
      resizeCanvas();
      initParticles();
      render();
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReducedMotion && isDark) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(animationFrameId);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isDark]);

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden transition-opacity duration-700 z-0 ${
        isDark ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* Ambient background light gradients (NeuroSleep style) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-cyan-500/10 via-emerald-500/5 to-transparent blur-3xl opacity-70" />
      <div className="absolute top-[20%] right-[-100px] w-[500px] h-[500px] bg-purple-600/8 rounded-full blur-[120px] opacity-60" />
      <div className="absolute top-[60%] left-[-100px] w-[600px] h-[600px] bg-emerald-500/6 rounded-full blur-[140px] opacity-50" />

      {/* Starfield Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}
