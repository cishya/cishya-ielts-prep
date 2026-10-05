import React, { useRef, useEffect } from 'react';

/**
 * ChatGptVoiceOrb
 * High-fidelity, fluid, organic morphing ChatGPT-style voice orb animation.
 * 
 * Supports states:
 * - 'speaking': AI is speaking aloud. Vibrant fluid undulation, acoustic ripples, dynamic harmonics.
 * - 'listening': User is speaking or mic is listening. Reacts in real time to microphone amplitude.
 * - 'thinking': AI is generating follow-up response. Hypnotic swirling vortex rotation.
 * - 'idle': Natural breathing, soft levitating aura, awaiting conversation.
 * 
 * Props:
 * - state: 'speaking' | 'listening' | 'thinking' | 'idle'
 * - audioLevel: number (0.0 to 1.0) - Real-time or simulated voice amplitude
 * - size: number (default 260) - Canvas width/height in px
 * - onClick: callback when user clicks the orb (e.g. tap to speak / stop)
 * - isInteractive: boolean (default true)
 */
export default function ChatGptVoiceOrb({
  state = 'idle',
  audioLevel = 0,
  size = 260,
  onClick,
  isInteractive = true,
  className = '',
  style = {}
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(state);
  const audioLevelRef = useRef(audioLevel);
  const ripplesRef = useRef([]);

  stateRef.current = state;
  audioLevelRef.current = audioLevel;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let time = 0;
    const dpr = window.devicePixelRatio || 1;

    // Set physical canvas pixels for sharp rendering on retina displays
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // Dynamic ripples storage
    const ripples = [];
    let lastRippleTime = 0;

    // Ambient floating star sparks
    const sparks = Array.from({ length: 18 }, () => ({
      angle: Math.random() * Math.PI * 2,
      distance: 0.5 + Math.random() * 0.45,
      speed: (Math.random() * 0.015 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
      radius: Math.random() * 1.8 + 0.8,
      alpha: Math.random() * 0.6 + 0.2
    }));

    const render = () => {
      time += 0.024;
      const currentState = stateRef.current;
      const rawAudio = audioLevelRef.current || 0;
      const effectiveAudio = Math.max(0, Math.min(rawAudio, 1));

      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const baseRadius = size * 0.28;

      // Dynamic activity factor depending on state
      let activity = 0.2;
      let pulseSpeed = 1.0;
      let colorMode = 'cyan-blue';

      if (currentState === 'speaking') {
        // AI speaking: energetic, expressive waves
        activity = 0.65 + effectiveAudio * 0.55;
        pulseSpeed = 1.85;
        colorMode = 'speaking';
      } else if (currentState === 'listening') {
        // User speaking: responsive to mic volume
        activity = 0.35 + effectiveAudio * 0.85;
        pulseSpeed = 1.4;
        colorMode = 'listening';
      } else if (currentState === 'thinking') {
        // AI thinking: smooth rapid swirl
        activity = 0.45;
        pulseSpeed = 2.4;
        colorMode = 'thinking';
      } else {
        // Idle: serene organic breathing
        activity = 0.18 + Math.sin(time * 0.8) * 0.08;
        pulseSpeed = 0.8;
        colorMode = 'idle';
      }

      // Spawn acoustic shockwaves / ripples when active
      const now = performance.now();
      const rippleInterval = currentState === 'speaking' ? 360 : currentState === 'listening' ? 480 : 1200;
      if (activity > 0.35 && now - lastRippleTime > rippleInterval) {
        ripples.push({
          radius: baseRadius * 0.9,
          maxRadius: baseRadius * (1.8 + activity * 0.6),
          alpha: 0.75,
          speed: 1.2 + activity * 1.5,
          color: currentState === 'speaking' ? 'rgba(56, 189, 248, ' : 'rgba(129, 140, 248, '
        });
        lastRippleTime = now;
      }

      // Draw acoustic ripples expanding outwards
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += r.speed;
        r.alpha -= 0.016;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `${r.color}${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.restore();
      }

      // Draw outer atmospheric radiant aura / halo
      const haloGrad = ctx.createRadialGradient(cx, cy, baseRadius * 0.6, cx, cy, baseRadius * 1.7);
      if (currentState === 'speaking') {
        haloGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
        haloGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.25)');
        haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else if (currentState === 'listening') {
        haloGrad.addColorStop(0, 'rgba(14, 165, 233, 0.5)');
        haloGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
        haloGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      } else if (currentState === 'thinking') {
        haloGrad.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
        haloGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.25)');
        haloGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      } else {
        haloGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
        haloGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.12)');
        haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      }

      ctx.save();
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Helper function to draw organic undulating morphing blob
      const drawOrganicBlob = (blobRadius, waveFreq, waveAmp, rotationOffset, fillGradient, composite = 'source-over') => {
        ctx.save();
        ctx.globalCompositeOperation = composite;
        ctx.beginPath();

        const points = 48;
        const angleStep = (Math.PI * 2) / points;

        for (let i = 0; i <= points; i++) {
          const theta = i * angleStep;
          // Multi-harmonic wave superposition for liquid organic deformation
          const harmonic1 = Math.sin(theta * 3 + time * pulseSpeed + rotationOffset);
          const harmonic2 = Math.cos(theta * 5 - time * (pulseSpeed * 0.7) + rotationOffset * 1.5);
          const harmonic3 = Math.sin(theta * 2 + time * 1.2);

          const displacement = (harmonic1 * 0.5 + harmonic2 * 0.35 + harmonic3 * 0.15) * waveAmp;
          const r = blobRadius + displacement;

          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.closePath();
        ctx.fillStyle = fillGradient;
        ctx.fill();
        ctx.restore();
      };

      // Layer 1: Deep fluid base gradient
      const gradBase = ctx.createRadialGradient(
        cx - baseRadius * 0.25,
        cy - baseRadius * 0.25,
        baseRadius * 0.1,
        cx,
        cy,
        baseRadius * 1.2
      );

      if (colorMode === 'speaking') {
        gradBase.addColorStop(0, '#38bdf8');
        gradBase.addColorStop(0.4, '#6366f1');
        gradBase.addColorStop(0.8, '#a855f7');
        gradBase.addColorStop(1, '#1e1b4b');
      } else if (colorMode === 'listening') {
        gradBase.addColorStop(0, '#38bdf8');
        gradBase.addColorStop(0.5, '#0284c7');
        gradBase.addColorStop(0.85, '#0f172a');
        gradBase.addColorStop(1, '#020617');
      } else if (colorMode === 'thinking') {
        gradBase.addColorStop(0, '#c084fc');
        gradBase.addColorStop(0.45, '#818cf8');
        gradBase.addColorStop(0.8, '#4338ca');
        gradBase.addColorStop(1, '#0f172a');
      } else {
        gradBase.addColorStop(0, '#38bdf8');
        gradBase.addColorStop(0.5, '#4f46e5');
        gradBase.addColorStop(0.85, '#1e293b');
        gradBase.addColorStop(1, '#0f172a');
      }

      const amp1 = baseRadius * (0.08 + activity * 0.22);
      drawOrganicBlob(baseRadius, 3, amp1, time * 0.4, gradBase);

      // Layer 2: Inner luminous secondary morphing layer (blended for iridescence)
      const gradInner = ctx.createRadialGradient(
        cx + baseRadius * 0.3,
        cy + baseRadius * 0.25,
        baseRadius * 0.05,
        cx,
        cy,
        baseRadius * 0.95
      );

      if (colorMode === 'speaking') {
        gradInner.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        gradInner.addColorStop(0.3, 'rgba(56, 189, 248, 0.7)');
        gradInner.addColorStop(0.7, 'rgba(236, 72, 153, 0.5)');
        gradInner.addColorStop(1, 'rgba(99, 102, 241, 0)');
      } else if (colorMode === 'listening') {
        gradInner.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        gradInner.addColorStop(0.35, 'rgba(56, 189, 248, 0.75)');
        gradInner.addColorStop(0.8, 'rgba(14, 165, 233, 0.35)');
        gradInner.addColorStop(1, 'rgba(3, 105, 161, 0)');
      } else if (colorMode === 'thinking') {
        gradInner.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        gradInner.addColorStop(0.4, 'rgba(192, 132, 252, 0.75)');
        gradInner.addColorStop(0.8, 'rgba(99, 102, 241, 0.4)');
        gradInner.addColorStop(1, 'rgba(79, 70, 229, 0)');
      } else {
        gradInner.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        gradInner.addColorStop(0.35, 'rgba(56, 189, 248, 0.6)');
        gradInner.addColorStop(0.75, 'rgba(99, 102, 241, 0.3)');
        gradInner.addColorStop(1, 'rgba(15, 23, 42, 0)');
      }

      const amp2 = baseRadius * (0.06 + activity * 0.18);
      drawOrganicBlob(baseRadius * 0.88, 5, amp2, -time * 0.6, gradInner, 'lighter');

      // Layer 3: Central Luminous Core / Specular Highlight (The iconic ChatGPT white heart)
      const coreRadius = baseRadius * (0.35 + Math.sin(time * pulseSpeed) * 0.05 + activity * 0.1);
      const gradCore = ctx.createRadialGradient(
        cx - coreRadius * 0.2,
        cy - coreRadius * 0.2,
        0,
        cx,
        cy,
        coreRadius
      );
      gradCore.addColorStop(0, '#ffffff');
      gradCore.addColorStop(0.45, 'rgba(255, 255, 255, 0.9)');
      gradCore.addColorStop(0.85, 'rgba(186, 230, 253, 0.6)');
      gradCore.addColorStop(1, 'rgba(56, 189, 248, 0)');

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradCore;
      ctx.fill();
      ctx.restore();

      // Ambient orbiting sparks for celestial depth
      ctx.save();
      sparks.forEach(spark => {
        spark.angle += spark.speed * (1 + activity * 1.5);
        const sparkDist = baseRadius * (spark.distance + Math.sin(time * 1.5 + spark.angle) * 0.12);
        const sx = cx + Math.cos(spark.angle) * sparkDist;
        const sy = cy + Math.sin(spark.angle) * sparkDist;

        ctx.beginPath();
        ctx.arc(sx, sy, spark.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(spark.alpha * (0.5 + activity * 0.5)).toFixed(2)})`;
        ctx.fill();
      });
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [size]);

  return (
    <div
      className={`chatgpt-voice-orb-container ${className}`}
      onClick={isInteractive ? onClick : undefined}
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isInteractive && onClick ? 'pointer' : 'default',
        userSelect: 'none',
        ...style
      }}
      title={
        state === 'speaking'
          ? 'AI Partner is speaking'
          : state === 'listening'
          ? 'Listening to you... Click to finish answer'
          : state === 'thinking'
          ? 'AI Partner is thinking...'
          : 'Click to start speaking'
      }
    >
      <canvas
        ref={canvasRef}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          display: 'block'
        }}
      />
    </div>
  );
}
