/**
 * components/landing/LightLiquidCanvas.jsx
 * Hyper-Realistic 3D Liquid Glass WebGL Experience built with Three.js.
 *
 * Real Liquid Glass Engineering:
 * - Dynamic Procedural Studio Environment Map providing true crystal reflections & refractions.
 * - Viscous Water Surface with MeshPhysicalMaterial (transmission 0.95, IOR 1.333, clearcoat 1.0).
 * - Animated Voronoi Caustic Light Lattice floor simulating sunlight refracting through water.
 * - Floating Liquid Glass Sculptures: 8 wobbling droplets, 3 molten glass toruses, 3 optical lenses.
 * - Scroll-Driven 3D Meniscus Glide: dynamic camera swoop, viscous wave acceleration, and depth parallax.
 * - Mouse-interactive fluid disturbance and specular spotlight tracking.
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function LightLiquidCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    // Honor accessibility preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const container = containerRef.current;
    if (!container) return;

    // -------------------------------------------------------------------------
    // 1. Scene, Camera & Air
    // -------------------------------------------------------------------------
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.024);

    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 4.6, 9.2);
    camera.lookAt(0, 0, 0);

    // -------------------------------------------------------------------------
    // 2. High-Performance WebGL Renderer
    // -------------------------------------------------------------------------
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
      renderer.toneMappingExposure = 1.35;
      container.appendChild(renderer.domElement);
    } catch (e) {
      console.warn('WebGL initialization failed:', e);
      return;
    }

    // -------------------------------------------------------------------------
    // 3. Procedural Studio Lighting Environment Map (Crucial for Real Glass!)
    // -------------------------------------------------------------------------
    const createStudioEnvironment = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Base daylight atmospheric gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
      skyGrad.addColorStop(0, '#ffffff');
      skyGrad.addColorStop(0.25, '#f0f9ff');
      skyGrad.addColorStop(0.5, '#e0f2fe');
      skyGrad.addColorStop(0.8, '#dbeafe');
      skyGrad.addColorStop(1, '#ffffff');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 1024, 512);

      // Studio Softbox 1: Overhead primary pure-white highlight
      const sb1 = ctx.createRadialGradient(512, 120, 10, 512, 120, 180);
      sb1.addColorStop(0, 'rgba(255, 255, 255, 1)');
      sb1.addColorStop(0.4, 'rgba(255, 255, 255, 0.9)');
      sb1.addColorStop(0.8, 'rgba(56, 189, 248, 0.4)');
      sb1.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sb1;
      ctx.fillRect(0, 0, 1024, 512);

      // Studio Softbox 2: Left electric cyan rim light
      const sb2 = ctx.createRadialGradient(180, 260, 5, 180, 260, 220);
      sb2.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      sb2.addColorStop(0.5, 'rgba(14, 165, 233, 0.35)');
      sb2.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sb2;
      ctx.fillRect(0, 0, 1024, 512);

      // Studio Softbox 3: Right soft lavender rim light
      const sb3 = ctx.createRadialGradient(840, 280, 5, 840, 280, 220);
      sb3.addColorStop(0, 'rgba(192, 132, 252, 0.7)');
      sb3.addColorStop(0.5, 'rgba(167, 139, 250, 0.25)');
      sb3.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sb3;
      ctx.fillRect(0, 0, 1024, 512);

      // Horizon prismatic glow strip
      const horizonGrad = ctx.createLinearGradient(0, 250, 1024, 250);
      horizonGrad.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
      horizonGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.6)');
      horizonGrad.addColorStop(1, 'rgba(168, 85, 247, 0.2)');
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, 230, 1024, 40);

      const texture = new THREE.CanvasTexture(canvas);
      texture.mapping = THREE.EquirectangularReflectionMapping;
      return texture;
    };

    const envMap = createStudioEnvironment();
    scene.environment = envMap;

    // -------------------------------------------------------------------------
    // 4. Animated Voronoi Water Caustic Floor Plane
    // -------------------------------------------------------------------------
    const causticVertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const causticFragmentShader = `
      uniform float uTime;
      uniform vec2 uResolution;
      varying vec2 vUv;

      // 2D Random
      vec2 hash2(vec2 p) {
        return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
      }

      // Procedural Voronoi Caustics
      float voronoi(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        float d = 1.0;
        for (int y = -1; y <= 1; y++) {
          for (int x = -1; x <= 1; x++) {
            vec2 neighbor = vec2(float(x), float(y));
            vec2 point = hash2(i + neighbor);
            point = 0.5 + 0.5 * sin(uTime * 0.95 + 6.2831 * point);
            vec2 diff = neighbor + point - f;
            d = min(d, length(diff));
          }
        }
        return d;
      }

      void main() {
        vec2 uv = vUv * 6.5;
        float c1 = voronoi(uv + vec2(uTime * 0.08, uTime * 0.06));
        float c2 = voronoi(uv * 1.4 - vec2(uTime * 0.05, -uTime * 0.07));
        
        // Invert and sharpen into caustic light ribbons
        float caustic = pow(1.0 - (c1 * 0.65 + c2 * 0.35), 4.5) * 2.8;

        // Chromatic dispersion (subtle rainbow refraction edges)
        vec3 color = vec3(
          caustic * 0.85,
          caustic * 0.95 + 0.03,
          caustic * 1.15 + 0.06
        );

        // Edge vignette fade
        float dist = distance(vUv, vec2(0.5));
        float alpha = smoothstep(0.55, 0.15, dist) * 0.55;

        gl_FragColor = vec4(color, alpha);
      }
    `;

    const causticMaterial = new THREE.ShaderMaterial({
      vertexShader: causticVertexShader,
      fragmentShader: causticFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });

    const causticPlane = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), causticMaterial);
    causticPlane.rotation.x = -Math.PI / 2;
    causticPlane.position.y = -3.2;
    scene.add(causticPlane);

    // -------------------------------------------------------------------------
    // 5. Viscous Translucent Water Surface (Refractive Liquid Glass)
    // -------------------------------------------------------------------------
    const planeWidth = 32;
    const planeHeight = 32;
    const segX = 96;
    const segY = 96;
    const planeGeo = new THREE.PlaneGeometry(planeWidth, planeHeight, segX, segY);
    planeGeo.rotateX(-Math.PI / 2.3);

    const posAttr = planeGeo.attributes.position;
    const initialPositions = new Float32Array(posAttr.array);

    const liquidMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xdbeafe), // Light crystal water tint
      emissive: new THREE.Color(0xf0fdf4),
      emissiveIntensity: 0.06,
      roughness: 0.03, // Mirror-smooth liquid
      metalness: 0.08,
      transmission: 0.94, // Real optical glass translucency
      ior: 1.333, // Pure water refraction index
      thickness: 1.8,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      attenuationColor: new THREE.Color(0x38bdf8),
      attenuationDistance: 2.8,
      transparent: true,
      opacity: 0.88,
    });

    const liquidPlane = new THREE.Mesh(planeGeo, liquidMaterial);
    liquidPlane.position.set(0, -1.8, 0);
    scene.add(liquidPlane);

    // -------------------------------------------------------------------------
    // 6. Floating Liquid Glass Sculptures (Droplets, Toruses, Lenses)
    // -------------------------------------------------------------------------
    const glassGroup = new THREE.Group();
    scene.add(glassGroup);

    const glassItems = [];

    // Helper: Shared physical glass material generator
    const createLiquidGlassMaterial = (tintColor) => {
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tintColor),
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.08,
        roughness: 0.02, // Ultra-glossy
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        transmission: 0.96, // Maximum crystal transparency
        ior: 1.48, // Optical glass
        thickness: 2.2,
        specularIntensity: 1.0,
        specularColor: new THREE.Color(0xffffff),
        attenuationColor: new THREE.Color(tintColor),
        attenuationDistance: 1.8,
        transparent: true,
        opacity: 0.85,
      });
    };

    // A. 8 Wobbling Organic Droplets
    const dropletGeom = new THREE.SphereGeometry(1, 32, 32);
    const dropletColors = [
      0x38bdf8, // Luminous sky cyan
      0x818cf8, // Soft indigo
      0xc084fc, // Lavender mist
      0x34d399, // Emerald mint
      0x0ea5e9, // Azure
      0xa5f3fc, // Crystal ice
      0xfbcfe8, // Rose pearl
      0xe0e7ff, // Opalescent silver
    ];

    for (let i = 0; i < 8; i++) {
      const mat = createLiquidGlassMaterial(dropletColors[i % dropletColors.length]);
      const mesh = new THREE.Mesh(dropletGeom, mat);

      const scale = 0.35 + Math.random() * 0.45;
      mesh.scale.set(scale, scale, scale);

      const x = (Math.random() - 0.5) * 16;
      const y = -0.8 + Math.random() * 4.4;
      const z = -4.5 + Math.random() * 8.5;
      mesh.position.set(x, y, z);

      mesh.userData = {
        type: 'droplet',
        baseX: x,
        baseY: y,
        baseZ: z,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.65,
        driftSpeed: 0.4 + Math.random() * 0.45,
        scaleX: scale,
        scaleY: scale,
        scaleZ: scale,
      };

      glassGroup.add(mesh);
      glassItems.push(mesh);
    }

    // B. 3 Molten Liquid Glass Toruses (Floating Rings that refract light)
    const torusGeom = new THREE.TorusGeometry(1.1, 0.24, 24, 48);
    const torusColors = [0x38bdf8, 0xc084fc, 0x34d399];

    for (let i = 0; i < 3; i++) {
      const mat = createLiquidGlassMaterial(torusColors[i]);
      const mesh = new THREE.Mesh(torusGeom, mat);

      const scale = 0.65 + Math.random() * 0.35;
      mesh.scale.set(scale, scale, scale);

      const x = (i - 1) * 6.2 + (Math.random() - 0.5) * 2;
      const y = 0.2 + i * 1.2;
      const z = -2 + Math.random() * 4;
      mesh.position.set(x, y, z);

      mesh.userData = {
        type: 'torus',
        baseX: x,
        baseY: y,
        baseZ: z,
        rotSpeedX: 0.25 + Math.random() * 0.25,
        rotSpeedY: 0.35 + Math.random() * 0.3,
        phase: Math.random() * Math.PI,
        speed: 0.55 + Math.random() * 0.4,
      };

      glassGroup.add(mesh);
      glassItems.push(mesh);
    }

    // C. 3 Convex Liquid Glass Lenses (Optical Refraction Discs)
    const lensGeom = new THREE.CylinderGeometry(1.2, 1.2, 0.22, 36);
    for (let i = 0; i < 3; i++) {
      const mat = createLiquidGlassMaterial(0xa5f3fc);
      const mesh = new THREE.Mesh(lensGeom, mat);

      const scale = 0.5 + Math.random() * 0.3;
      mesh.scale.set(scale, scale, scale);
      mesh.rotation.x = Math.PI / 3;

      const x = (i - 1) * -5.5 + (Math.random() - 0.5) * 2;
      const y = 1.0 + Math.random() * 2;
      const z = -3 + Math.random() * 5;
      mesh.position.set(x, y, z);

      mesh.userData = {
        type: 'lens',
        baseX: x,
        baseY: y,
        baseZ: z,
        rotSpeedZ: 0.2 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6,
      };

      glassGroup.add(mesh);
      glassItems.push(mesh);
    }

    // -------------------------------------------------------------------------
    // 7. Ambient Liquid Light Dust (Floating Caustic Particles)
    // -------------------------------------------------------------------------
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 26;
      particlePositions[i + 1] = (Math.random() - 0.5) * 8 + 1.5;
      particlePositions[i + 2] = (Math.random() - 0.5) * 18;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x0284c7,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      blending: THREE.NormalBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // -------------------------------------------------------------------------
    // 8. Pristine Daylight Lighting
    // -------------------------------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0xffffff, 3.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 4.2);
    keyLight.position.set(9, 16, 11);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc084fc, 2.6);
    fillLight.position.set(-9, 10, -7);
    scene.add(fillLight);

    const liquidFocusLight = new THREE.PointLight(0x0ea5e9, 6.0, 24);
    liquidFocusLight.position.set(0, 2.5, 4.5);
    scene.add(liquidFocusLight);

    // -------------------------------------------------------------------------
    // 9. Interactive Scroll, Tilt & Fluid Disturbance
    // -------------------------------------------------------------------------
    let targetScrollProgress = 0;
    let currentScrollProgress = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;

    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      scrollVelocity = Math.abs(scrollY - lastScrollY);
      lastScrollY = scrollY;

      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        targetScrollProgress = Math.min(1, Math.max(0, scrollY / totalScroll));
      }
    };

    const handleMouseMove = (e) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    handleScroll();

    // -------------------------------------------------------------------------
    // 10. Resize Management
    // -------------------------------------------------------------------------
    const handleResize = () => {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      causticMaterial.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // -------------------------------------------------------------------------
    // 11. Main 60fps Animation Loop
    // -------------------------------------------------------------------------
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

      // Smooth damping
      currentScrollProgress += (targetScrollProgress - currentScrollProgress) * 0.055;
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;
      scrollVelocity *= 0.92; // Decay scroll kick

      // Update Voronoi caustics shader time
      causticMaterial.uniforms.uTime.value = time + currentScrollProgress * 2.5;

      // 3D Meniscus Camera Swoop as user slides down
      camera.position.x = mouseX * 0.85;
      camera.position.y = 4.6 - currentScrollProgress * 2.8 + mouseY * 0.4;
      camera.position.z = 9.2 - currentScrollProgress * 1.8;
      camera.rotation.x = -0.34 + currentScrollProgress * 0.22 - mouseY * 0.05;
      camera.rotation.y = -mouseX * 0.07;

      // Point light moves with pointer, casting shifting refractive glints
      liquidFocusLight.position.x = mouseX * 6;
      liquidFocusLight.position.y = 2.5 - currentScrollProgress * 2.2;
      liquidFocusLight.position.z = 4.5 - currentScrollProgress * 2;

      // Multi-harmonic real-time wave displacement with pointer ripple
      const positions = planeGeo.attributes.position.array;
      const count = positions.length / 3;
      const waveSpeed = 1.45 + currentScrollProgress * 1.8 + Math.min(scrollVelocity * 0.02, 1.2);
      const waveFreq = 0.42;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const x = initialPositions[i3];
        const y = initialPositions[i3 + 1];

        const wave1 = Math.sin(x * waveFreq + time * waveSpeed) * 0.42;
        const wave2 = Math.cos(y * waveFreq * 0.88 + time * waveSpeed * 0.85) * 0.36;
        const wave3 = Math.sin((x + y) * 0.26 + time * waveSpeed * 1.1) * 0.24;

        // Pointer-induced fluid wake
        const distToMouse = Math.hypot(x - mouseX * 6.5, y - mouseY * 6.5);
        const ripple = Math.sin(distToMouse * 2.4 - time * 3.8) * Math.exp(-distToMouse * 0.28) * 0.38;

        positions[i3 + 2] = initialPositions[i3 + 2] + wave1 + wave2 + wave3 + ripple;
      }
      planeGeo.attributes.position.needsUpdate = true;
      planeGeo.computeVertexNormals();

      // Animate floating liquid glass sculptures
      glassItems.forEach((item) => {
        const u = item.userData;
        if (u.type === 'droplet') {
          item.position.y = u.baseY + Math.sin(time * u.speed + u.phase) * 0.65 - currentScrollProgress * 3.6;
          item.position.x = u.baseX + Math.cos(time * u.driftSpeed + u.phase) * 0.45 + mouseX * 0.7;
          item.position.z = u.baseZ + Math.sin(time * 0.45 + u.phase) * 0.4;

          // Viscous surface-tension wobble (squish & stretch)
          const wobble = 1 + Math.sin(time * u.speed * 2.2 + u.phase) * 0.08;
          item.scale.set(u.scaleX * wobble, u.scaleY / wobble, u.scaleZ * wobble);
          item.rotation.y += delta * 0.2;
        } else if (u.type === 'torus') {
          item.position.y = u.baseY + Math.sin(time * u.speed + u.phase) * 0.5 - currentScrollProgress * 3.2;
          item.position.x = u.baseX + Math.cos(time * 0.4 + u.phase) * 0.4 + mouseX * 0.5;
          item.rotation.x += delta * u.rotSpeedX;
          item.rotation.y += delta * u.rotSpeedY;
        } else if (u.type === 'lens') {
          item.position.y = u.baseY + Math.sin(time * u.speed + u.phase) * 0.4 - currentScrollProgress * 3.4;
          item.position.x = u.baseX + Math.sin(time * 0.35 + u.phase) * 0.4 + mouseX * 0.4;
          item.rotation.z += delta * u.rotSpeedZ;
          item.rotation.y += delta * 0.15;
        }
      });

      // Animate ambient caustic particle dust
      const pArr = particleGeo.attributes.position.array;
      for (let i = 1; i < particleCount * 3; i += 3) {
        pArr[i] += delta * 0.24;
        if (pArr[i] > 6.2) {
          pArr[i] = -2.6;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // -------------------------------------------------------------------------
    // 12. Cleanup
    // -------------------------------------------------------------------------
    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (container && renderer?.domElement) {
        container.removeChild(renderer.domElement);
      }

      planeGeo.dispose();
      liquidMaterial.dispose();
      causticPlane.geometry.dispose();
      causticMaterial.dispose();
      dropletGeom.dispose();
      torusGeom.dispose();
      lensGeom.dispose();
      glassItems.forEach((item) => item.material.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      envMap.dispose();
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
        opacity: 0.96,
      }}
      aria-hidden="true"
    />
  );
}
