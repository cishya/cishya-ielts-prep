import React, { useRef, useEffect } from 'react';

/**
 * ChatGptVoiceOrb (3D Undulating Particle Audio Wave Visualizer)
 * 
 * Hyper-realistic 3D perspective particle mesh audio visualizer inspired by
 * biological neural acoustic sound ribbons and liquid cymatic sound fields.
 * 
 * Enhancements:
 * - Gradual, organic chromatic evolution (drifting HSL iridescence across space and time)
 * - Ultra-smooth state blending with inertia physics (no abrupt color or motion snaps)
 * - Dual-stage acoustic ballistics (fast attack + silky exponential decay)
 * - Realistic vocal mechanics:
 *     * 'speaking': Syllabic cadence, outward traveling solitons, vocal formant ripples, incandescent peak bloom.
 *     * 'listening': Membrane cymatics, real-time mic sensitivity, high-frequency timbral shimmer.
 *     * 'thinking': Hypnotic phase sweeps and celestial violet-indigo waves.
 *     * 'idle': Serene breathing ocean wave with slow aurora hue shifts.
 */
export default function ChatGptVoiceOrb({
  state = 'idle',
  audioLevel = 0,
  size = 260,
  width,
  height,
  onClick,
  isInteractive = true,
  className = '',
  style = {}
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const stateRef = useRef(state);
  const audioLevelRef = useRef(audioLevel);

  stateRef.current = state;
  audioLevelRef.current = audioLevel;

  // Determine target dimensions
  const finalWidth = width || (size > 320 ? size : Math.max(size * 2.2, 540));
  const finalHeight = height || (size > 320 ? Math.round(size * 0.45) : Math.max(Math.round(size * 0.88), 230));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId;
    let time = 0;
    let smoothedAudio = 0;
    let audioVelocity = 0;

    // Grid resolution: 82 columns x 30 depth rows = 2,460 particles
    const COLS = 82;
    const ROWS = 30;

    // Smooth state blending weights to ensure 100% seamless transitions between states
    const blend = {
      speaking: stateRef.current === 'speaking' ? 1 : 0,
      listening: stateRef.current === 'listening' ? 1 : 0,
      thinking: stateRef.current === 'thinking' ? 1 : 0,
      idle: stateRef.current === 'idle' ? 1 : 0,
      baseHue: 186
    };

    // Ambient floating luminous bokeh motes
    const bokehMotes = Array.from({ length: 28 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 1.5,
      z: Math.random() * 320 + 80,
      radius: Math.random() * 1.7 + 0.5,
      speedY: (Math.random() * 0.0025 + 0.0008) * (Math.random() > 0.5 ? 1 : -1),
      speedX: (Math.random() * 0.0018 + 0.0006) * (Math.random() > 0.5 ? 1 : -1),
      phase: Math.random() * Math.PI * 2,
      baseAlpha: Math.random() * 0.4 + 0.18
    }));

    const render = () => {
      const currentState = stateRef.current;
      const targetAudio = Math.max(0, Math.min(audioLevelRef.current || 0, 1));

      // 1. DUAL-STAGE AUDIO BALLISTICS (Fast attack for responsiveness, silky decay for realism)
      if (targetAudio > smoothedAudio) {
        smoothedAudio += (targetAudio - smoothedAudio) * 0.32; // snappy organic attack
      } else {
        smoothedAudio += (targetAudio - smoothedAudio) * 0.075; // silky exponential decay
      }
      smoothedAudio = Math.max(0, Math.min(1, smoothedAudio));

      // 2. SMOOTH STATE BLEND INTERPOLATION (Eliminates abrupt state snaps)
      const targetSpeaking = currentState === 'speaking' ? 1 : 0;
      const targetListening = currentState === 'listening' ? 1 : 0;
      const targetThinking = currentState === 'thinking' ? 1 : 0;
      const targetIdle = currentState === 'idle' ? 1 : 0;

      blend.speaking += (targetSpeaking - blend.speaking) * 0.06;
      blend.listening += (targetListening - blend.listening) * 0.06;
      blend.thinking += (targetThinking - blend.thinking) * 0.06;
      blend.idle += (targetIdle - blend.idle) * 0.06;

      // 3. GRADUAL CHROMATIC DRIFT (Continuous, organic hue evolution over time)
      // Base natural cycle drifts gently across cyan -> oceanic teal -> sapphire blue -> aquamarine
      const naturalHueDrift = 186 + Math.sin(time * 0.12) * 18 + Math.cos(time * 0.07) * 8;
      
      // Target state hues:
      // Speaking: electric neon cyan-azure (194 deg) with vibrant acoustic flares
      // Listening: responsive aquamarine-emerald (166 deg)
      // Thinking: celestial amethyst-indigo (245 deg)
      // Idle: serene northern-lights teal-cyan
      const targetHue =
        blend.speaking * 194 +
        blend.listening * 166 +
        blend.thinking * 248 +
        blend.idle * naturalHueDrift;

      blend.baseHue += (targetHue - blend.baseHue) * 0.05;

      // Dynamic speed and kinematics
      const waveSpeed =
        0.85 * blend.idle +
        (1.55 + smoothedAudio * 0.75) * blend.speaking +
        (1.3 + smoothedAudio * 0.9) * blend.listening +
        2.2 * blend.thinking;

      time += 0.016 * waveSpeed;

      // Canvas DPI and geometry setup
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || finalWidth;
      const h = canvas.clientHeight || finalHeight;

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // 4. 3D PERSPECTIVE CAMERA PARAMETERS (Pure transparent canvas - no background fill)
      const fov = 360;
      const pitchAngle = 0.20; // ~11.5 deg tilt for deep landscape perspective
      const cosPitch = Math.cos(pitchAngle);
      const sinPitch = Math.sin(pitchAngle);
      const camYOffset = -h * 0.055;
      const zCameraBase = 220;
      const maxAmplitudePx = h * 0.40;

      // Amplitude dynamic scale
      const amplitudeFactor =
        0.26 * blend.idle +
        (0.40 + smoothedAudio * 0.52) * blend.speaking +
        (0.28 + smoothedAudio * 0.68) * blend.listening +
        0.34 * blend.thinking;

      // 6. RENDER 3D PARTICLE MESH (Back-to-front depth sorting for painter's algorithm)
      for (let r = ROWS - 1; r >= 0; r--) {
        const v = r / (ROWS - 1); // 0 (foreground) to 1 (background)
        const zWorld = 65 + v * 385; // 65 to 450 depth

        const depthAlphaFactor = 1.0 - v * 0.56;
        const depthPointScale = 1.0 - v * 0.52;

        const rowPoints = [];

        for (let c = 0; c < COLS; c++) {
          const u = (c / (COLS - 1)) * 2 - 1; // -1 to +1

          // Envelope that anchors ends to the horizon and widens the center
          const envelope = Math.cos(u * Math.PI * 0.47) * (1 - 0.18 * Math.abs(u));

          // Base Multi-Octave Harmonic Waves
          const wave1 = Math.sin(u * 5.2 - time * 1.45 + v * 2.85);
          const wave2 = Math.cos(u * 9.6 + time * 1.75 - v * 3.35) * 0.42;
          const wave3 = Math.sin(u * 3.2 - time * 0.75) * Math.sin(v * 4.2 + time * 1.05) * 0.48;

          // Reference Image Landmark Features (Prominent peaks and deep hanging ravines)
          // Left Mountain Peak (around u = -0.36)
          const leftPeakDist = (u + 0.36 + Math.sin(time * 0.42) * 0.05) / 0.21;
          const leftPeak = Math.exp(-leftPeakDist * leftPeakDist) * (0.96 + Math.sin(time * 1.15) * 0.20);

          // Deep Hanging Ravine / Valley next to left peak (around u = -0.12)
          const leftValleyDist = (u + 0.12 + Math.cos(time * 0.48) * 0.05) / 0.17;
          const leftValley = -Math.exp(-leftValleyDist * leftValleyDist) * (1.08 + Math.cos(time * 1.28) * 0.22);

          // Right Mountain Peak (around u = +0.44)
          const rightPeakDist = (u - 0.44 + Math.sin(time * 0.55) * 0.05) / 0.23;
          const rightPeak = Math.exp(-rightPeakDist * rightPeakDist) * (0.82 + Math.sin(time * 1.35 + 1.2) * 0.18);

          // Hanging dip on far right (around u = +0.70)
          const rightValleyDist = (u - 0.70) / 0.18;
          const rightValley = -Math.exp(-rightValleyDist * rightValleyDist) * 0.58;

          const localFeatures = (leftPeak + leftValley + rightPeak + rightValley) * Math.cos(v * Math.PI * 1.6 - time * 0.85);

          // ADVANCED VOCAL DYNAMICS:
          // A. Syllabic Cadence Modulation (Natural human speech phrasing ~3.6 Hz)
          const syllabicCadence = Math.sin(time * 3.6) * 0.25 + Math.cos(time * 7.2) * 0.12;

          // B. Outward Traveling Solitons (Acoustic shockwaves rippling outwards from voice origin)
          const outwardSoliton = Math.sin(Math.abs(u) * 8.5 - time * 4.8 + v * 3.0) * (0.35 + smoothedAudio * 0.65);

          // C. Formant Vocal Resonance Ripples (High-frequency vowel formant overtones)
          const vocalFormant = smoothedAudio * (
            Math.sin(u * 18.0 - time * 7.5 + v * 5.0) * 0.32 +
            Math.cos(u * 28.0 + time * 10.0) * 0.20 +
            Math.sin(u * 36.0 - time * 14.0) * 0.12
          );

          // Blend all wave kinematics with state weights
          const dynamicAcousticWave =
            blend.speaking * (outwardSoliton * 0.6 + vocalFormant * 1.2 + syllabicCadence * smoothedAudio * 0.5) +
            blend.listening * (vocalFormant * 1.4 + Math.sin(u * 22.0 - time * 9.0) * smoothedAudio * 0.4) +
            blend.thinking * (Math.sin(u * 7.0 - time * 3.5 + v * 4.0) * 0.4) +
            blend.idle * (Math.sin(u * 2.8 - time * 0.6) * 0.15);

          const totalWave = (wave1 + wave2 + wave3 + localFeatures + dynamicAcousticWave) * envelope;
          const yWorld = -totalWave * maxAmplitudePx * amplitudeFactor;

          // 3D coordinates
          const xWorld = u * (w * 0.55);

          // Camera pitch projection
          const yRot = (yWorld - camYOffset) * cosPitch - zWorld * sinPitch;
          const zRot = (yWorld - camYOffset) * sinPitch + zWorld * cosPitch + zCameraBase;

          const projScale = fov / Math.max(zRot, 20);
          const sx = cx + xWorld * projScale;
          const sy = cy + yRot * projScale + (h * 0.02);

          rowPoints.push({
            sx,
            sy,
            projScale,
            u,
            v,
            elevation: totalWave,
            yWorld
          });
        }

        // 7. DRAW SMOOTH HORIZONTAL STRAND SPLINES (Adds silky interconnected ribbon feel)
        if (rowPoints.length > 1) {
          ctx.beginPath();
          ctx.moveTo(rowPoints[0].sx, rowPoints[0].sy);
          for (let i = 1; i < rowPoints.length; i++) {
            ctx.lineTo(rowPoints[i].sx, rowPoints[i].sy);
          }
          const lineAlpha = (0.06 + (1 - v) * 0.08 + smoothedAudio * 0.05) * depthAlphaFactor;
          const lineHue = (blend.baseHue + v * 12).toFixed(1);
          ctx.strokeStyle = `hsla(${lineHue}, 85%, 60%, ${lineAlpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.65, 1.15 * depthPointScale);
          ctx.stroke();
        }

        // 8. DRAW GLOWING PARTICLES ALONG ROW
        for (let i = 0; i < rowPoints.length; i++) {
          const pt = rowPoints[i];
          const elev = pt.elevation; // positive = crest, negative = valley

          // Edge falloff so ribbon ends vanish seamlessly
          const edgeFade = Math.sin(Math.min(1, Math.max(0, (1 - Math.abs(pt.u)) * 3.6)) * Math.PI * 0.5);

          // Particle radius scaling
          const baseRadius = 2.1 * depthPointScale;
          const peakBonus = elev > 0 ? elev * (0.8 + smoothedAudio * 0.45) : 0;
          const dotRadius = Math.max(0.7, (baseRadius + peakBonus) * (pt.projScale * 0.95));

          // Opacity calculation with depth of field
          let alpha = (0.44 + (1 - v) * 0.54 + (elev > 0 ? elev * 0.38 : 0) + smoothedAudio * 0.15) * edgeFade * depthAlphaFactor;
          alpha = Math.max(0, Math.min(1, alpha));

          if (alpha <= 0.02) continue;

          // DYNAMIC GRADUAL HSL COLOR PER PARTICLE:
          // Continuous spatial & temporal color shift
          // - Higher crests shift towards luminous white-cyan / celestial ice
          // - Hanging ravines shift deeper (+14 deg) into rich oceanic abyss teal
          // - Spatial wave along u shifts hue subtly (iridescent chromatic dispersion)
          const spatialHueShift = Math.sin(pt.u * 3.2 + time * 0.5) * 8;
          const depthHueShift = v * 14;
          const valleyHueShift = elev < -0.2 ? -elev * 12 : 0;
          
          let particleHue = blend.baseHue + spatialHueShift + depthHueShift + valleyHueShift;
          let particleSat = 88;
          let particleLight = 62;

          if (elev > 0.68) {
            // High crest: Incandescent white-cyan core
            particleLight = Math.min(96, 75 + elev * 22 + smoothedAudio * 10);
            particleSat = Math.max(30, 90 - elev * 50);
          } else if (elev > 0.22) {
            // Upper wave: Radiant electric neon cyan
            particleLight = 68 + elev * 12;
            particleSat = 92;
          } else if (elev < -0.3) {
            // Hanging valley: Deep oceanic teal/sapphire
            particleLight = Math.max(38, 48 + elev * 10);
            particleSat = 82;
            particleHue += 10;
          } else {
            // Horizon midline: Pure vibrant cyan
            particleLight = 58;
            particleSat = 88;
          }

          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${particleHue.toFixed(1)}, ${particleSat}%, ${particleLight}%, ${alpha.toFixed(3)})`;
          ctx.fill();

          // Luminous specular bloom on prominent crests (boosted when AI/user speaks)
          if (elev > 0.52 && v < 0.65 && alpha > 0.45) {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.beginPath();
            const bloomRadius = dotRadius * (2.2 + smoothedAudio * 1.2);
            ctx.arc(pt.sx, pt.sy, bloomRadius, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${particleHue.toFixed(1)}, 95%, 72%, ${(alpha * (0.28 + smoothedAudio * 0.25)).toFixed(3)})`;
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // 9. DRIFTING AMBIENT CINEMATIC BOKEH MOTES
      ctx.save();
      bokehMotes.forEach(mote => {
        mote.x += mote.speedX;
        mote.y += mote.speedY;
        if (mote.x > 1) mote.x = -1;
        if (mote.x < -1) mote.x = 1;
        if (mote.y > 0.75) mote.y = -0.75;
        if (mote.y < -0.75) mote.y = 0.75;

        const moteScale = fov / (mote.z + zCameraBase);
        const mx = cx + mote.x * (w * 0.5) * moteScale;
        const my = cy + mote.y * (h * 0.45) * moteScale;
        const moteAlpha = mote.baseAlpha * (0.55 + Math.sin(time * 1.4 + mote.phase) * 0.45) * (1 + smoothedAudio * 0.5);

        ctx.beginPath();
        ctx.arc(mx, my, mote.radius * moteScale * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${blend.baseHue.toFixed(1)}, 85%, 68%, ${Math.min(1, moteAlpha).toFixed(3)})`;
        ctx.fill();
      });
      ctx.restore();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [finalWidth, finalHeight]);

  return (
    <div
      ref={containerRef}
      className={`chatgpt-voice-orb-container ${className}`}
      onClick={isInteractive ? onClick : undefined}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: `${finalWidth}px`,
        height: `${finalHeight}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isInteractive && onClick ? 'pointer' : 'default',
        userSelect: 'none',
        borderRadius: '16px',
        overflow: 'hidden',
        background: 'transparent',
        ...style
      }}
      title={
        state === 'speaking'
          ? 'Cishya AI is speaking · Click to interrupt'
          : state === 'listening'
          ? 'Listening to you... Click to finish answer'
          : state === 'thinking'
          ? 'Cishya AI is thinking...'
          : 'Click to start speaking'
      }
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block'
        }}
      />
    </div>
  );
}
