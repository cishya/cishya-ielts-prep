/**
 * components/landing/CinematicIeltsBackground.jsx
 * Full-screen cinematic background featuring:
 * - Huge 3D glowing "IELTS" monolith with volumetric god rays and breathing cyan aura.
 * - Silhouetted man walking continuously towards the monolith in an infinite loop.
 * - Wet ground with realistic reflections and footstep water ripples.
 * - Billowing, rolling volumetric fog animations covering the screen in an infinite loop.
 * - Scroll-reactive 3D parallax depth as the user slides down the homepage.
 */

import React, { useEffect, useRef } from 'react';

export default function CinematicIeltsBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Base asset path for background plate
    const basePath = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
    const bgImageUrl = `${basePath.endsWith('/') ? basePath : basePath + '/'}assets/ielts-journey-bg.png`;

    // Load base cinematic image plate
    const bgImage = new Image();
    let bgLoaded = false;
    bgImage.src = bgImageUrl;
    bgImage.onload = () => {
      bgLoaded = true;
    };

    // Pre-render a soft radial cloud texture for high-performance fog drawing
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 256;
    cloudCanvas.height = 256;
    const cCtx = cloudCanvas.getContext('2d');
    const cloudGrad = cCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    cloudGrad.addColorStop(0, 'rgba(165, 215, 240, 0.45)');
    cloudGrad.addColorStop(0.35, 'rgba(100, 160, 200, 0.25)');
    cloudGrad.addColorStop(0.7, 'rgba(40, 80, 120, 0.1)');
    cloudGrad.addColorStop(1, 'rgba(10, 20, 40, 0)');
    cCtx.fillStyle = cloudGrad;
    cCtx.fillRect(0, 0, 256, 256);

    // Fog Particle Systems (3 distinct depth layers for volumetric covering)
    const fogLayers = {
      // 1. Horizon mist surrounding the base of "IELTS"
      horizon: Array.from({ length: 16 }, (_, i) => ({
        xRatio: (i / 16) + (Math.random() - 0.5) * 0.1,
        yRatio: 0.46 + Math.random() * 0.1,
        radius: 120 + Math.random() * 100,
        speedX: 0.006 + Math.random() * 0.008,
        opacity: 0.28 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        scaleY: 0.5 + Math.random() * 0.3,
      })),
      // 2. Midground ground fog rolling over reflective wet floor
      ground: Array.from({ length: 22 }, (_, i) => ({
        xRatio: (i / 22) + (Math.random() - 0.5) * 0.1,
        yRatio: 0.62 + Math.random() * 0.26,
        radius: 180 + Math.random() * 160,
        speedX: 0.012 + Math.random() * 0.016,
        opacity: 0.35 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        scaleY: 0.35 + Math.random() * 0.25,
      })),
      // 3. Foreground billowing clouds sweeping across the screen
      foreground: Array.from({ length: 14 }, (_, i) => ({
        xRatio: (i / 14) + (Math.random() - 0.5) * 0.15,
        yRatio: 0.68 + Math.random() * 0.32,
        radius: 260 + Math.random() * 240,
        speedX: -0.018 - Math.random() * 0.02,
        opacity: 0.42 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        scaleY: 0.45 + Math.random() * 0.3,
      })),
    };

    // Twinkling stars in upper cosmos
    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.45,
      size: 0.8 + Math.random() * 1.5,
      alpha: 0.2 + Math.random() * 0.7,
      speed: 0.5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
    }));

    // Footstep water ripples on wet floor
    const ripples = [];
    let lastStepFoot = 0; // 0 = left, 1 = right

    // Dynamic Volumetric God Rays from "IELTS"
    const godRays = Array.from({ length: 10 }, (_, i) => ({
      angle: (-Math.PI / 2) + ((i - 4.5) * 0.18),
      width: 0.08 + Math.random() * 0.06,
      intensity: 0.2 + Math.random() * 0.4,
      speed: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    }));

    // Scroll and Mouse Tracking for 3D parallax
    let scrollProgress = 0;
    let targetScrollProgress = 0;
    let mouseX = 0;
    let mouseY = 0;

    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        targetScrollProgress = Math.min(1, Math.max(0, window.scrollY / totalScroll));
      }
    };

    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    handleScroll();

    // Canvas Resize Handling
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    window.addEventListener('resize', resize);
    resize();

    // Human Walk Gait Kinematic Renderer (Realistic silhouette seen from behind)
    const drawWalkingMan = (manX, manY, scale, time, isReflection = false) => {
      ctx.save();
      ctx.translate(manX, manY);

      if (isReflection) {
        // Wet ground reflection: inverted, compressed vertically, slightly wavy
        ctx.scale(scale, -scale * 0.65);
        ctx.filter = 'blur(2.5px)';
        ctx.globalAlpha = 0.28;
      } else {
        ctx.scale(scale, scale);
      }

      // Gait cycle kinematics (Frequency = 4.2 rad/s approx 1.5s per cycle)
      const walkSpeed = 4.2;
      const phase = time * walkSpeed;

      // Vertical body bob: lowest when legs are spread, highest during mid-stance
      const bob = -Math.abs(Math.sin(phase)) * 4.5;
      const torsoSway = Math.sin(phase) * 0.05;

      // Leg phases (180 deg out of phase)
      const leftLegPhase = phase;
      const rightLegPhase = phase + Math.PI;

      const leftThighAngle = Math.sin(leftLegPhase) * 0.42;
      const rightThighAngle = Math.sin(rightLegPhase) * 0.42;

      // Knee flexion during swing forward
      const leftKneeAngle = Math.max(0, -Math.cos(leftLegPhase)) * 0.55;
      const rightKneeAngle = Math.max(0, -Math.cos(rightLegPhase)) * 0.55;

      // Arm swing (opposes leg swing)
      const leftArmAngle = -Math.sin(leftLegPhase) * 0.38;
      const rightArmAngle = -Math.sin(rightLegPhase) * 0.38;

      // 1. Shadow / Ground Contact if not reflection
      if (!isReflection) {
        ctx.beginPath();
        ctx.ellipse(0, 72, 22, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fill();
      }

      // 2. Draw Legs
      const drawLeg = (thighAngle, kneeAngle, isLeft) => {
        ctx.save();
        ctx.translate(isLeft ? -7 : 7, 18 + bob);
        ctx.rotate(thighAngle);

        // Thigh
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 0);
        ctx.lineTo(3.5, 26);
        ctx.lineTo(-3.5, 26);
        ctx.closePath();
        ctx.fillStyle = '#060a12';
        ctx.fill();

        // Shin & Foot
        ctx.translate(0, 25);
        ctx.rotate(kneeAngle);
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(3, 0);
        ctx.lineTo(2.5, 26);
        ctx.lineTo(6, 29); // shoe tip
        ctx.lineTo(-2.5, 29);
        ctx.closePath();
        ctx.fillStyle = '#05080f';
        ctx.fill();

        // Foot highlight from wet reflections
        if (!isReflection) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.restore();
      };

      // Draw both legs
      drawLeg(leftThighAngle, leftKneeAngle, true);
      drawLeg(rightThighAngle, rightKneeAngle, false);

      // 3. Torso & Jacket
      ctx.save();
      ctx.translate(0, bob);
      ctx.rotate(torsoSway);

      // Main Torso
      ctx.beginPath();
      ctx.moveTo(-13, -18); // left shoulder
      ctx.lineTo(13, -18);  // right shoulder
      ctx.lineTo(10, 16);   // right hip
      ctx.lineTo(-10, 16);  // left hip
      ctx.closePath();
      ctx.fillStyle = '#070b14';
      ctx.fill();

      // Jacket hem flare
      ctx.beginPath();
      ctx.moveTo(-11, 10);
      ctx.lineTo(11, 10);
      ctx.lineTo(13, 20);
      ctx.lineTo(-13, 20);
      ctx.closePath();
      ctx.fillStyle = '#060912';
      ctx.fill();

      // 4. Arms
      const drawArm = (armAngle, isLeft) => {
        ctx.save();
        ctx.translate(isLeft ? -13 : 13, -16);
        ctx.rotate(armAngle);

        ctx.beginPath();
        ctx.moveTo(-3.5, 0);
        ctx.lineTo(3.5, 0);
        ctx.lineTo(2.5, 22);
        ctx.lineTo(-2.5, 22);
        ctx.closePath();
        ctx.fillStyle = '#070b14';
        ctx.fill();

        // Forearm & Hand
        ctx.translate(0, 21);
        ctx.rotate(Math.max(0, armAngle * 0.4));
        ctx.beginPath();
        ctx.moveTo(-2.5, 0);
        ctx.lineTo(2.5, 0);
        ctx.lineTo(2, 16);
        ctx.lineTo(-2, 16);
        ctx.closePath();
        ctx.fillStyle = '#05080f';
        ctx.fill();

        // Arm outer rim highlight from glowing IELTS monolith
        if (!isReflection) {
          ctx.beginPath();
          ctx.moveTo(isLeft ? -3.5 : 3.5, 0);
          ctx.lineTo(isLeft ? -2.5 : 2.5, 36);
          ctx.strokeStyle = 'rgba(165, 243, 252, 0.4)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.restore();
      };

      drawArm(leftArmAngle, true);
      drawArm(rightArmAngle, false);

      // 5. Head & Neck
      ctx.beginPath();
      ctx.ellipse(0, -28, 7.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#060a12';
      ctx.fill();

      // Cyan Specular Rim Light on Head & Shoulders from the front-facing "IELTS" monolith
      if (!isReflection) {
        ctx.beginPath();
        // Top of head arc
        ctx.arc(0, -28, 7.5, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 8;
        ctx.stroke();

        // Left & right shoulder rim lights
        ctx.beginPath();
        ctx.moveTo(-13, -18);
        ctx.lineTo(-5, -20);
        ctx.moveTo(5, -20);
        ctx.lineTo(13, -18);
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
      ctx.restore();
    };

    // Main 60fps Animation Loop
    let animId;
    let startTime = performance.now();
    let isVisible = true;

    const handleVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const render = (now) => {
      animId = requestAnimationFrame(render);
      if (!isVisible) return;

      const time = (now - startTime) * 0.001;

      // Smooth scroll lerp for 3D parallax
      scrollProgress += (targetScrollProgress - scrollProgress) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Base Plate (High-Resolution IELTS Monolith Background)
      if (bgLoaded && bgImage.complete) {
        ctx.save();

        // Subtle 3D parallax zoom and tilt as user slides/scrolls
        const parallaxScale = 1.0 + scrollProgress * 0.12;
        const parallaxOffsetY = -scrollProgress * 40 + mouseY * 12;
        const parallaxOffsetX = mouseX * 15;

        // Cover aspect ratio
        const imgAspect = bgImage.width / bgImage.height;
        const screenAspect = width / height;
        let drawW, drawH;

        if (screenAspect > imgAspect) {
          drawW = width * parallaxScale;
          drawH = (width / imgAspect) * parallaxScale;
        } else {
          drawH = height * parallaxScale;
          drawW = (height * imgAspect) * parallaxScale;
        }

        const drawX = (width - drawW) / 2 + parallaxOffsetX;
        const drawY = (height - drawH) / 2 + parallaxOffsetY;

        ctx.drawImage(bgImage, drawX, drawY, drawW, drawH);
        ctx.restore();
      } else {
        // Fallback atmospheric deep gradient if image is still loading
        const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, '#030712');
        bgGrad.addColorStop(0.5, '#071224');
        bgGrad.addColorStop(1, '#02050c');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Twinkling Stars in Cosmos Sky
      ctx.save();
      stars.forEach((star) => {
        const starBrightness = star.alpha * (0.6 + 0.4 * Math.sin(time * star.speed + star.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${starBrightness})`;
        ctx.beginPath();
        ctx.arc(star.x * width, star.y * height * 0.5, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 3. Volumetric God Rays Radiating from the Glowing "IELTS" Monolith
      const ieltsCenterX = width * 0.5 + mouseX * 8;
      const ieltsCenterY = height * 0.34 - scrollProgress * 25 + mouseY * 6;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      godRays.forEach((ray, i) => {
        const currentAngle = ray.angle + Math.sin(time * 0.5 + ray.phase) * 0.05;
        const pulse = 0.5 + 0.5 * Math.sin(time * ray.speed + ray.phase);
        const rayLength = height * 0.95;

        const rayX1 = ieltsCenterX + Math.cos(currentAngle - ray.width) * rayLength;
        const rayY1 = ieltsCenterY + Math.sin(currentAngle - ray.width) * rayLength;
        const rayX2 = ieltsCenterX + Math.cos(currentAngle + ray.width) * rayLength;
        const rayY2 = ieltsCenterY + Math.sin(currentAngle + ray.width) * rayLength;

        const rayGrad = ctx.createRadialGradient(
          ieltsCenterX, ieltsCenterY, 30,
          ieltsCenterX, ieltsCenterY, rayLength
        );
        rayGrad.addColorStop(0, `rgba(56, 189, 248, ${ray.intensity * pulse * 0.45})`);
        rayGrad.addColorStop(0.3, `rgba(14, 165, 233, ${ray.intensity * pulse * 0.25})`);
        rayGrad.addColorStop(0.7, `rgba(34, 211, 238, ${ray.intensity * pulse * 0.1})`);
        rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(ieltsCenterX, ieltsCenterY);
        ctx.lineTo(rayX1, rayY1);
        ctx.lineTo(rayX2, rayY2);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // 4. Breathing Cyan Ethereal Glow Aura on "IELTS" Letters
      ctx.save();
      const glowPulse = 0.8 + 0.2 * Math.sin(time * 1.5);
      const glowGrad = ctx.createRadialGradient(
        ieltsCenterX, ieltsCenterY, 40,
        ieltsCenterX, ieltsCenterY, width * 0.38
      );
      glowGrad.addColorStop(0, `rgba(165, 243, 252, ${0.45 * glowPulse})`);
      glowGrad.addColorStop(0.2, `rgba(56, 189, 248, ${0.35 * glowPulse})`);
      glowGrad.addColorStop(0.5, `rgba(14, 165, 233, ${0.15 * glowPulse})`);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(ieltsCenterX, ieltsCenterY, width * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5. Horizon Mist Layer (Rolling around the base of the letters)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      fogLayers.horizon.forEach((p) => {
        const x = ((p.xRatio + time * p.speedX) % 1.2 - 0.1) * width;
        const y = p.yRatio * height + Math.sin(time * 0.6 + p.phase) * 14;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, p.scaleY);
        ctx.globalAlpha = p.opacity * (0.8 + 0.2 * Math.sin(time + p.phase));
        ctx.drawImage(cloudCanvas, -p.radius, -p.radius, p.radius * 2, p.radius * 2);
        ctx.restore();
      });
      ctx.restore();

      // 6. Walking Man Silhouette in Continuous Loop
      // Horizon line is around height * 0.62; man is walking on ground towards center
      const manBaseX = width * 0.5 + mouseX * 5;
      const manBaseY = height * 0.68 + scrollProgress * 30; // subtly steps deeper on scroll
      const manScale = 0.88 + scrollProgress * 0.08;

      // Draw wet ground reflection first
      drawWalkingMan(manBaseX, manBaseY + 68 * manScale, manScale, time, true);

      // Footstep Ripple Triggering
      const walkGaitPhase = time * 4.2;
      const currentFoot = Math.sin(walkGaitPhase) > 0 ? 1 : 0;
      if (currentFoot !== lastStepFoot) {
        lastStepFoot = currentFoot;
        ripples.push({
          x: manBaseX + (currentFoot === 1 ? 8 : -8) * manScale,
          y: manBaseY + 70 * manScale,
          radius: 4,
          maxRadius: 28 * manScale,
          alpha: 0.5,
        });
      }

      // Draw and update Footstep Water Ripples on wet floor
      ctx.save();
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 0.65;
        rip.alpha -= 0.012;

        if (rip.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.ellipse(rip.x, rip.y, rip.radius, rip.radius * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${rip.alpha * 0.6})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();

      // Draw Actual Walking Man Silhouette
      drawWalkingMan(manBaseX, manBaseY, manScale, time, false);

      // 7. Midground Ground Fog (Swirling around the floor and walker's legs)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      fogLayers.ground.forEach((p) => {
        const x = ((p.xRatio + time * p.speedX) % 1.25 - 0.12) * width;
        const y = p.yRatio * height + Math.sin(time * 0.5 + p.phase) * 16;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, p.scaleY);
        ctx.globalAlpha = p.opacity * (0.85 + 0.15 * Math.sin(time * 0.8 + p.phase));
        ctx.drawImage(cloudCanvas, -p.radius, -p.radius, p.radius * 2, p.radius * 2);
        ctx.restore();
      });
      ctx.restore();

      // 8. Foreground Billowing Volumetric Fog (Covering parts of the screen in loop)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      fogLayers.foreground.forEach((p) => {
        // Drifts gently leftward
        let x = (p.xRatio + time * p.speedX) % 1.35;
        if (x < -0.2) x += 1.35;
        const screenX = x * width;
        const screenY = p.yRatio * height + Math.cos(time * 0.45 + p.phase) * 22;

        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.scale(1, p.scaleY);
        ctx.globalAlpha = p.opacity * (0.8 + 0.2 * Math.cos(time * 0.6 + p.phase));
        ctx.drawImage(cloudCanvas, -p.radius, -p.radius, p.radius * 2, p.radius * 2);
        ctx.restore();
      });
      ctx.restore();

      // 9. Subtle Cinematic Dark Vignette Scrim (Ensures UI text & controls remain 100% legible)
      ctx.save();
      const vignette = ctx.createRadialGradient(
        width * 0.5, height * 0.5, Math.min(width, height) * 0.35,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.75
      );
      vignette.addColorStop(0, 'rgba(4, 8, 19, 0)');
      vignette.addColorStop(0.65, 'rgba(4, 8, 19, 0.42)');
      vignette.addColorStop(1, 'rgba(3, 6, 15, 0.82)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // Bottom fade out into deep footer black
      const bottomGrad = ctx.createLinearGradient(0, height * 0.75, 0, height);
      bottomGrad.addColorStop(0, 'rgba(3, 6, 15, 0)');
      bottomGrad.addColorStop(1, 'rgba(3, 6, 15, 0.65)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, height * 0.75, width, height * 0.25);
      ctx.restore();
    };

    animId = requestAnimationFrame(render);

    // Clean unmount
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
}
