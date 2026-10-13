/**
 * components/landing/LiquidThreeCanvas.jsx
 * Full-bleed interactive 3D liquid WebGL experience built with Three.js.
 *
 * Features:
 * - Dynamic 3D undulating liquid wave surface with fluid vertex displacement.
 * - Floating 3D liquid mercury/water spheres with buoyant wobble and specular reflections.
 * - Reactive 3D camera navigation that glides, tilts, and shifts as the user slides/scrolls.
 * - Interactive fluid disturbance tracking pointer movements.
 * - Automatically pauses or respects prefers-reduced-motion.
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function LiquidThreeCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return; // Skip WebGL canvas for users requesting reduced motion
    }

    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050811, 0.028);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 4.5, 9);
    camera.lookAt(0, 0, 0);

    // 2. Renderer with subtle antialias and alpha
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      container.appendChild(renderer.domElement);
    } catch (e) {
      console.warn('WebGL not supported or context lost:', e);
      return;
    }

    // 3. Dynamic Liquid Wave Mesh
    // High-resolution plane positioned at an angle to create liquid ocean/current perspective
    const planeWidth = 28;
    const planeHeight = 28;
    const segX = 72;
    const segY = 72;
    const planeGeo = new THREE.PlaneGeometry(planeWidth, planeHeight, segX, segY);
    planeGeo.rotateX(-Math.PI / 2.35);

    // Save initial vertex positions for procedural wave calculations
    const posAttr = planeGeo.attributes.position;
    const initialPositions = new Float32Array(posAttr.array);

    // Liquid Shader Material with specular sheen & chromatic depth
    const liquidMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x082f49),
      emissive: new THREE.Color(0x031826),
      roughness: 0.18,
      metalness: 0.35,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
      transmission: 0.35,
      ior: 1.33, // Index of refraction of water
      wireframe: false,
      transparent: true,
      opacity: 0.88,
    });

    const liquidPlane = new THREE.Mesh(planeGeo, liquidMaterial);
    liquidPlane.position.set(0, -2.2, 0);
    scene.add(liquidPlane);

    // 4. Floating 3D Liquid Orbs (Droplets / Bubbles with metallic liquid glass finish)
    const orbGroup = new THREE.Group();
    scene.add(orbGroup);

    const orbCount = 7;
    const orbs = [];
    const orbGeom = new THREE.SphereGeometry(1, 32, 32);

    const orbColors = [
      0x38bdf8, // Cyan
      0x0ea5e9, // Sky
      0x818cf8, // Indigo
      0xa78bfa, // Lavender
      0x2dd4bf, // Teal
      0x38bdf8,
      0xc084fc,
    ];

    for (let i = 0; i < orbCount; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: orbColors[i % orbColors.length],
        emissive: 0x051322,
        roughness: 0.1,
        metalness: 0.65,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.75,
      });

      const orb = new THREE.Mesh(orbGeom, mat);
      const scale = 0.18 + Math.random() * 0.28;
      orb.scale.set(scale, scale, scale);

      // Distribute in 3D space around the scene
      const x = (Math.random() - 0.5) * 14;
      const y = -1.5 + Math.random() * 4.5;
      const z = -4 + Math.random() * 8;

      orb.position.set(x, y, z);
      orb.userData = {
        baseX: x,
        baseY: y,
        baseZ: z,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.8,
        driftSpeed: 0.4 + Math.random() * 0.6,
      };

      orbGroup.add(orb);
      orbs.push(orb);
    }

    // 5. Bioluminescent Liquid Droplet Particles
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 20;
      particlePositions[i + 1] = (Math.random() - 0.5) * 8 + 1;
      particlePositions[i + 2] = (Math.random() - 0.5) * 16;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.055,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 6. Lights for Liquid Specular Highlights
    const ambientLight = new THREE.AmbientLight(0x0a192f, 2.5);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 3.2);
    dirLight1.position.set(6, 12, 8);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xc084fc, 2.2);
    dirLight2.position.set(-8, 6, -4);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x22d3ee, 4, 18);
    pointLight.position.set(0, 1.5, 3);
    scene.add(pointLight);

    // 7. Interactive Scroll & Mouse Tracking
    let targetScrollProgress = 0;
    let currentScrollProgress = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        targetScrollProgress = Math.min(1, Math.max(0, window.scrollY / totalScroll));
      }
    };

    const handleMouseMove = (e) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    handleScroll(); // initial sync

    // 8. Handle Window Resize
    const handleResize = () => {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // 9. Main Animation Loop
    let clock = new THREE.Clock();
    let animationFrameId;
    let isTabVisible = true;

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isTabVisible) return;

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Smooth lerp for scroll and mouse
      currentScrollProgress += (targetScrollProgress - currentScrollProgress) * 0.055;
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // 3D Camera Glide as user slides/scrolls:
      // Camera descends and shifts slightly along X/Y/Z for depth parallax
      camera.position.x = mouseX * 0.85;
      camera.position.y = 4.2 - currentScrollProgress * 2.8 + mouseY * 0.45;
      camera.position.z = 8.5 - currentScrollProgress * 1.5;
      camera.rotation.x = -0.32 + currentScrollProgress * 0.22 - mouseY * 0.06;
      camera.rotation.y = -mouseX * 0.08;

      // Point light moves with scroll & mouse to highlight liquid ripples
      pointLight.position.x = mouseX * 4;
      pointLight.position.y = 1.8 - currentScrollProgress * 2;
      pointLight.position.z = 3.5 - currentScrollProgress * 2;

      // Dynamic wave distortion of the liquid plane
      const positions = planeGeo.attributes.position.array;
      const count = positions.length / 3;
      const waveSpeed = 1.25 + currentScrollProgress * 1.5; // accelerates slightly on scroll
      const waveFreq = 0.48;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const x = initialPositions[i3];
        const y = initialPositions[i3 + 1];

        // Complex organic interference pattern (3 overlapping sine/cosine waves)
        const wave1 = Math.sin(x * waveFreq + time * waveSpeed) * 0.42;
        const wave2 = Math.cos(y * waveFreq * 0.8 + time * waveSpeed * 0.85) * 0.38;
        const wave3 = Math.sin((x + y) * 0.28 + time * waveSpeed * 1.1) * 0.25;

        // Interactive mouse wave disturbance
        const distToMouse = Math.hypot(x - mouseX * 6, y - mouseY * 6);
        const ripple = Math.sin(distToMouse * 2.2 - time * 3.5) * Math.exp(-distToMouse * 0.3) * 0.35;

        positions[i3 + 2] = initialPositions[i3 + 2] + wave1 + wave2 + wave3 + ripple;
      }
      planeGeo.attributes.position.needsUpdate = true;
      planeGeo.computeVertexNormals();

      // Animate floating 3D liquid orbs
      orbs.forEach((orb) => {
        const { baseX, baseY, baseZ, phase, speed, driftSpeed } = orb.userData;
        
        // Buoyant organic floating motion
        orb.position.y = baseY + Math.sin(time * speed + phase) * 0.65 - currentScrollProgress * 4.2;
        orb.position.x = baseX + Math.cos(time * driftSpeed + phase) * 0.45 + mouseX * 0.75;
        orb.position.z = baseZ + Math.sin(time * 0.5 + phase) * 0.5;

        // Subtle squash-and-stretch organic wobble
        const wobble = 1 + Math.sin(time * speed * 2 + phase) * 0.08;
        orb.scale.set(orb.scale.x, orb.scale.x * wobble, orb.scale.x / wobble);
        orb.rotation.y += delta * 0.3;
      });

      // Animate particles
      const pArr = particleGeo.attributes.position.array;
      for (let i = 1; i < particleCount * 3; i += 3) {
        pArr[i] += delta * 0.25;
        if (pArr[i] > 6) {
          pArr[i] = -3;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Color shift of lights based on scroll progress
      // Hero (Cyan) -> Capabilities (Purple/Cyan) -> Pricing (Bright Azure)
      if (currentScrollProgress < 0.5) {
        dirLight1.color.setHex(0x38bdf8);
        liquidMaterial.color.setHex(0x06283d);
      } else {
        dirLight1.color.setHex(0x818cf8);
        liquidMaterial.color.setHex(0x04192b);
      }

      renderer.render(scene, camera);
    };

    animate();

    // 10. Clean Cleanup on Unmount
    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (container && renderer?.domElement) {
        container.removeChild(renderer.domElement);
      }

      // Dispose Three.js objects
      planeGeo.dispose();
      liquidMaterial.dispose();
      orbGeom.dispose();
      orbs.forEach((o) => o.material.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        opacity: 0.9,
      }}
      aria-hidden="true"
    />
  );
}
