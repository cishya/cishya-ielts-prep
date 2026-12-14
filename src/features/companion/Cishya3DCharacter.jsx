/**
 * src/features/companion/Cishya3DCharacter.jsx
 * 
 * High-fidelity 3D companion character for Cishya IELTS Platform.
 * Powered by Mascot-Walk-Rounded-Arms-Sleepy-V4 with MascotController:
 * 
 * Behaviours & Locomotion:
 * - Idle: Natural breathing, small eye glances, and complete blinks.
 * - Walk_InPlace: Feet-only walking while body stays fixed.
 * - Jump: One-shot energetic jump returning to the previous animation clip.
 * - Sleepy: Drooping lids, small yawn, and 5 animated 3D rising Zzz letters.
 * - Excited: Bright grin, celebratory arm gestures and joyful presence.
 * - Sipping_Coffee: Coffee mug sip with relaxed posture.
 * - Quirky_Grumpy: Heavy lids, angled brows, and folded arms.
 * - Happy_Coffee: Contented warm grin and relaxed nod.
 * - Curious: Attentive listening posture, searching gaze, hand-to-chin gesture.
 * - Playful: One-eye wink, cheeky smirk, and friendly wave.
 * - Shy: Bashful lowered gaze and gentle head tilt.
 * 
 * Camera & Framing:
 * - Full-body framing ensuring feet, legs, belly, arms, and head crest are 100% visible.
 * - Soft contact grounding shadow anchoring the rounded feet.
 * - Respects motion preferences and handles safe teardown on unmount.
 */

import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { MascotController, BEHAVIOURS, ALL_CLIPS } from './MascotController';

// Radial contact shadow texture
function createGroundContactShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 63);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.35, 'rgba(15, 23, 42, 0.18)');
  grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.05)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Resolves user/system state string to the authentic MascotController animation clip.
 */
function resolveMascotClip(state) {
  if (!state) return 'Idle';
  const s = String(state).trim();

  // Exact match
  if (ALL_CLIPS.includes(s)) return s;

  const lower = s.toLowerCase();
  switch (lower) {
    case 'walk':
    case 'walking':
    case 'walk_inplace':
    case 'dragging':
      return 'Walk_InPlace';
    case 'jump':
    case 'jumping':
    case 'clicked':
      return 'Jump';
    case 'sleepy':
    case 'sleep':
    case 'asleep':
      return 'Sleepy';
    case 'sipping':
    case 'sipping_coffee':
    case 'sip':
    case 'coffee':
      return 'Sipping_Coffee';
    case 'happy':
    case 'happy_coffee':
      return 'Happy_Coffee';
    case 'excited':
    case 'celebrate':
    case 'speaking':
      return 'Excited';
    case 'grumpy':
    case 'quirky_grumpy':
    case 'quirky':
      return 'Quirky_Grumpy';
    case 'curious':
    case 'hover':
    case 'listening':
    case 'thinking':
      return 'Curious';
    case 'playful':
    case 'wink':
    case 'wave':
      return 'Playful';
    case 'shy':
      return 'Shy';
    case 'idle':
    default:
      return 'Idle';
  }
}

export default function Cishya3DCharacter({
  width = 140,
  height = 140,
  state = 'idle',
  isDragging = false,
  isMotionPaused = false,
  onClick,
  pointerCoords = { x: 0, y: 0 }
}) {
  const mountRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const mascotRef = useRef(null);
  const stateRef = useRef({ state, isDragging, isMotionPaused, pointerCoords });
  const [hasLoaded, setHasLoaded] = useState(false);

  // Update state ref synchronously and switch animation clip smoothly
  useEffect(() => {
    stateRef.current.state = state;
    stateRef.current.isDragging = isDragging;
    stateRef.current.isMotionPaused = isMotionPaused;

    const mascot = mascotRef.current;
    if (mascot) {
      const targetClip = isDragging ? 'Walk_InPlace' : resolveMascotClip(state);
      try {
        if (targetClip === 'Jump') {
          mascot.jump();
        } else if (targetClip === 'Walk_InPlace') {
          mascot.walk();
        } else if (targetClip === 'Idle') {
          mascot.idle();
        } else {
          mascot.play(targetClip, { fade: 0.28 });
        }
      } catch (err) {
        console.warn('[Cishya3DCharacter] Animation trigger notice:', err);
      }
    }
  }, [state, isDragging, isMotionPaused]);

  // Keep pointerCoords updated for smooth render loop tracking without triggering animation effects
  useEffect(() => {
    stateRef.current.pointerCoords = pointerCoords;
  }, [pointerCoords]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;

    // 1. Three.js Scene Setup
    const scene = new THREE.Scene();

    // 2. Camera: Framed with generous clearance so full legs, feet, and crest are visible
    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(32, aspect, 0.05, 50);
    // Adjust camera distance for narrow aspect ratios so feet & crest are never clipped
    const baseDistance = aspect < 1 ? 2.5 / aspect : 2.45;
    camera.position.set(0, 0.55, baseDistance);
    camera.lookAt(0, 0.49, 0);

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // 4. Studio PBR Lighting matching preview & authoring specifications
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8ca391, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3e7, 2.2);
    keyLight.position.set(-2, 4, 3);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc6e5ed, 1.3);
    rimLight.position.set(2, 2, -2);
    scene.add(rimLight);

    // Dynamic aura point light for interactive speaking / listening / curious states
    const auraLight = new THREE.PointLight(0x38bdf8, 1.2, 4);
    auraLight.position.set(0, 0.9, 0.8);
    scene.add(auraLight);

    // 5. Ground Contact Shadow anchoring the feet at Y = 0.003
    const shadowTex = createGroundContactShadow();
    const shadowGeo = new THREE.PlaneGeometry(1.15, 0.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, 0.003, 0);
    scene.add(shadowMesh);

    // 6. Placement Root Group
    const mascotGroup = new THREE.Group();
    mascotGroup.position.set(0, 0, 0);
    scene.add(mascotGroup);

    // 7. Load Version 4 Mascot using MascotController
    const initialClip = isDragging ? 'Walk_InPlace' : resolveMascotClip(state);
    MascotController.load('/companion/mascot.glb', {
      scene: mascotGroup,
      initial: initialClip
    })
      .then((controller) => {
        if (isDisposed) {
          controller.dispose();
          return;
        }
        mascotRef.current = controller;
        setHasLoaded(true);

        // Apply initial state if it changed while loading
        const currentRef = stateRef.current;
        const currentTarget = currentRef.isDragging ? 'Walk_InPlace' : resolveMascotClip(currentRef.state);
        if (currentTarget && currentTarget !== initialClip) {
          controller.play(currentTarget, { fade: 0 });
        }
      })
      .catch((err) => {
        console.error('[Cishya3DCharacter] Failed to load mascot:', err);
      });

    // 8. Render & Animation Loop
    const clock = new THREE.Clock();
    let currentYaw = 0;
    let targetYaw = 0;
    let currentPitch = 0;
    let targetPitch = 0;
    let cycleTimer = 0;
    let currentCycleIndex = 0;

    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const current = stateRef.current;
      const isMotionOff = current.isMotionPaused;
      const mascot = mascotRef.current;

      // Update mascot animations and auto-blinks
      if (mascot) {
        mascot.paused = isMotionOff;
        mascot.update(delta);

        // Every 15 seconds, cycle to the next expressive animation
        if (!isMotionOff && !current.isDragging && current.state !== 'clicked' && current.state !== 'jump') {
          cycleTimer += delta;
          if (cycleTimer >= 15.0) {
            cycleTimer = 0;
            currentCycleIndex = (currentCycleIndex + 1) % ALL_CLIPS.length;
            const nextClip = ALL_CLIPS[currentCycleIndex];
            try {
              if (nextClip === 'Jump') {
                mascot.jump();
              } else if (nextClip === 'Walk_InPlace') {
                mascot.walk();
              } else if (nextClip === 'Idle') {
                mascot.idle();
              } else {
                mascot.play(nextClip, { fade: 0.28 });
              }
            } catch (err) {
              console.warn('[Cishya3DCharacter] 15s cycle notice:', err);
            }
          }
        } else if (current.isDragging || current.state === 'clicked' || current.state === 'jump') {
          cycleTimer = 0;
        }
      }

      // Smooth interactive gaze tracking towards pointer
      if (mountRef.current && !isMotionOff) {
        const rect = mountRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = (current.pointerCoords.x - centerX) / (window.innerWidth || 1);
        const dy = (current.pointerCoords.y - centerY) / (window.innerHeight || 1);

        targetYaw = Math.max(-0.35, Math.min(0.35, dx * 1.4));
        targetPitch = Math.max(-0.18, Math.min(0.18, -dy * 0.9));
      } else {
        targetYaw = 0;
        targetPitch = 0;
      }

      const lerpFactor = isMotionOff ? 0.3 : 0.08;
      currentYaw += (targetYaw - currentYaw) * lerpFactor;
      currentPitch += (targetPitch - currentPitch) * lerpFactor;

      // Soft placement tilt aligned with user interaction
      mascotGroup.rotation.y = currentYaw;
      mascotGroup.rotation.x = currentPitch;

      // Dynamic Aura Pulse for Speaking / Listening
      if (!isMotionOff) {
        const s = resolveMascotClip(current.state);
        if (current.state === 'speaking') {
          auraLight.intensity = 2.0 + Math.sin(elapsed * 8) * 0.6;
          auraLight.color.setHex(0xa855f7); // soft purple
        } else if (current.state === 'listening' || s === 'Curious') {
          auraLight.intensity = 1.6 + Math.sin(elapsed * 3) * 0.4;
          auraLight.color.setHex(0x38bdf8); // sky cyan
        } else {
          auraLight.intensity = 0.8;
          auraLight.color.setHex(0x38bdf8);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // 9. Teardown & Clean Lifecycle
    return () => {
      isDisposed = true;
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);

      if (mascotRef.current) {
        mascotRef.current.dispose();
        mascotRef.current = null;
      }

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      renderer.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
    };
  }, [width, height]);

  return (
    <div
      ref={mountRef}
      onClick={onClick}
      style={{
        width,
        height,
        position: 'relative',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  );
}
