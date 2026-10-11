/**
 * components/landing/OceanWavesIeltsBackground.jsx
 * High-Definition Continuous Ocean Waves with Anti-Gravity Upward-Drifting Particles.
 *
 * Meticulously Crafted to Match the Exact Reference Visual (media_1791651206379_f7301487.jpg):
 * 1. Volumetric Liquid Glass Ocean Base:
 *    • Close-up, intimate camera vantage looking right across the liquid surface.
 *    • Smooth, rolling liquid folds like molten crystal water and thick silk.
 *    • Color Palette: Rich deep sapphire/teal troughs (#0c2b48 -> #164268), electric cyan/turquoise
 *      subsurface scattering glow (#00e5ff -> #0096c7), and brilliant, silky white liquid specular ribbons (#ffffff).
 *    • Dual specular reflections: broad liquid sheen + sharp crystalline glints.
 * 2. Signature Cinematic Bokeh Discs (Foreground, Horizon & Atmosphere):
 *    • Large, soft, glowing white and pale-cyan bokeh discs (28px to 68px) with smooth Gaussian falloff,
 *      matching the iconic photographic depth-of-field orbs visible across the water and sky in the reference image.
 * 3. Primary Particles: 3D Crystal Water Droplets / Polished Glass Beads:
 *    • Miniature glass spheres with crisp, razor-sharp glowing white rims (#ffffff) and dual specular glints.
 *    • Translucent aqueous cores showing the bright cyan background through them.
 *    • Crystal clear in the mid-ground focal plane.
 * 4. Secondary Particles: Glowing Golden & Orange Sparks:
 *    • Tiny fiery embers (#ff6b00, #ffaa00, #ffe066) with intense white pinpoint cores and warm bloom auras,
 *      rising alongside the droplets in the central stream.
 * 5. Strong Optical Depth of Field (DoF):
 *    • Mid-ground focal plane at ~15.5 units (100% crystal clear).
 *    • Foreground elements (<11 units) and deep background elements (>22 units) heavily blurred into soft bokeh discs.
 * 6. Anti-Gravity Physics & Decoupled Smooth Scroll:
 *    • Continuous, weightless upward drift (zero downward gravity).
 *    • Decoupled time integration with Lerp ease dampener (0.046) and capped wave velocity (0.38).
 *    • Evaporation boundary prevents any clumping at the top of the screen.
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function OceanWavesIeltsBackground() {
  const rootRef = useRef(null);
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [hasVideoFile, setHasVideoFile] = useState(false);

  // Check if a local video loop is provided
  useEffect(() => {
    const testVideo = document.createElement('video');
    testVideo.src = '/videos/ocean-waves-loop.mp4';
    testVideo.oncanplay = () => setHasVideoFile(true);
    testVideo.onerror = () => setHasVideoFile(false);
  }, []);

  useEffect(() => {
    // Accessibility check
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const container = containerRef.current;
    if (!container) return;

    // -------------------------------------------------------------------------
    // 1. Scene, Camera & Far Coastal Fog
    //    Intimate, shallow camera vantage right above the liquid surface matching the reference image.
    // -------------------------------------------------------------------------
    const scene = new THREE.Scene();
    
    // Soft, luminous pale ice-cyan horizon fog
    const initialFog = new THREE.Color(0xd6f0fd);
    scene.fog = new THREE.FogExp2(initialFog, 0.010);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      160
    );
    // Intimate shallow camera angle: close to the water surface looking across the rolling swells
    camera.position.set(0, 3.2, 9.6);
    camera.lookAt(0, 0.35, -5.0);

    // -------------------------------------------------------------------------
    // 2. High-Performance WebGL Renderer
    // -------------------------------------------------------------------------
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.38;
      renderer.setClearColor(initialFog, 1.0);
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('WebGL initialization failed for OceanWaves background:', err);
      return;
    }

    // -------------------------------------------------------------------------
    // 3. Ethereal Sky & Atmospheric Caustic Backdrop Shader
    //    Clean, luminous, airy pale ice-blue to soft white gradient matching the reference image.
    // -------------------------------------------------------------------------
    const skyBackdropVertexShader = `
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      void main() {
        vUv = uv;
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const skyBackdropFragmentShader = `
      uniform float uTime;
      uniform float uScrollProgress;
      varying vec2 vUv;
      varying vec3 vWorldPosition;

      void main() {
        // Vertical sky gradient tiers matching reference image:
        // Top: Glowing, clean pale cyan-white (#ebf8fe)
        // Mid-high: Luminous soft ethereal sky cyan (#b5e8fc)
        // Mid-low: Radiant horizon turquoise mist (#62cff8)
        // Base: Deep transitional azure (#083b68)
        vec3 skyTop1 = vec3(0.93, 0.98, 1.0);
        vec3 skyMid1 = vec3(0.68, 0.90, 0.99);
        vec3 skyLow1 = vec3(0.32, 0.76, 0.96);
        vec3 skyDeep1 = vec3(0.04, 0.28, 0.52);

        // Scroll Phase 2: Coastal Emerald Dusk
        vec3 skyTop2 = vec3(0.78, 0.94, 0.94);
        vec3 skyMid2 = vec3(0.28, 0.68, 0.72);
        vec3 skyLow2 = vec3(0.08, 0.45, 0.52);
        vec3 skyDeep2 = vec3(0.02, 0.18, 0.28);

        // Scroll Phase 3: Midnight Sapphire Twilight
        vec3 skyTop3 = vec3(0.38, 0.56, 0.82);
        vec3 skyMid3 = vec3(0.14, 0.30, 0.62);
        vec3 skyLow3 = vec3(0.05, 0.16, 0.42);
        vec3 skyDeep3 = vec3(0.01, 0.08, 0.20);

        float s1 = smoothstep(0.0, 0.52, uScrollProgress);
        float s2 = smoothstep(0.48, 1.0, uScrollProgress);

        vec3 skyTop  = mix(mix(skyTop1, skyTop2, s1), skyTop3, s2);
        vec3 skyMid  = mix(mix(skyMid1, skyMid2, s1), skyMid3, s2);
        vec3 skyLow  = mix(mix(skyLow1, skyLow2, s1), skyLow3, s2);
        vec3 skyDeep = mix(mix(skyDeep1, skyDeep2, s1), skyDeep3, s2);

        // Smooth vertical blend
        float y = clamp(vUv.y, 0.0, 1.0);
        vec3 skyColor = mix(skyDeep, skyLow, smoothstep(0.0, 0.36, y));
        skyColor = mix(skyColor, skyMid, smoothstep(0.32, 0.70, y));
        skyColor = mix(skyColor, skyTop, smoothstep(0.66, 1.0, y));

        // Subtle, elegant horizontal/diagonal caustic light bands (dancing sunlight)
        float t = uTime * 0.35 + uScrollProgress * 5.0;
        float ray1 = sin(vUv.x * 10.0 + sin(vUv.y * 4.5 + t * 0.8) * 2.0 + t);
        float ray2 = cos(vUv.x * 16.0 - sin(vUv.y * 6.5 - t * 0.6) * 1.5 + t * 1.1);
        float ray3 = sin(vUv.x * 6.0 + vUv.y * 3.0 + t * 0.45);
        float caustics = pow(abs(ray1 * 0.45 + ray2 * 0.35 + ray3 * 0.20), 3.2);

        float causticMask = smoothstep(0.18, 0.52, y) * (1.0 - smoothstep(0.86, 1.0, y));
        vec3 causticColor = mix(vec3(0.88, 0.97, 1.0), vec3(1.0, 1.0, 1.0), 0.6);
        skyColor += causticColor * (caustics * causticMask * 0.25);

        gl_FragColor = vec4(skyColor, 1.0);
      }
    `;

    const skyBackdropGeo = new THREE.PlaneGeometry(160, 110);
    const skyBackdropUniforms = {
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
    };
    const skyBackdropMat = new THREE.ShaderMaterial({
      vertexShader: skyBackdropVertexShader,
      fragmentShader: skyBackdropFragmentShader,
      uniforms: skyBackdropUniforms,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
    });
    const skyBackdropMesh = new THREE.Mesh(skyBackdropGeo, skyBackdropMat);
    skyBackdropMesh.position.set(0, 12.0, -48.0);
    scene.add(skyBackdropMesh);

    // -------------------------------------------------------------------------
    // 4. Volumetric Liquid Glass Ocean Shaders (Molten Crystal Water & Silk Ribbons)
    // -------------------------------------------------------------------------
    const oceanVertexShader = `
      uniform float uTime;
      uniform float uScrollProgress;
      uniform float uScrollVelocity;
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying float vWaveHeight;
      varying float vWaveCrest;

      // Volumetric Gerstner Wave Generator for Molten Liquid Swell Physics
      vec3 gerstnerWave(vec2 dir, float steepness, float wavelength, vec3 p, float time) {
        float k = 2.0 * 3.14159265 / wavelength;
        float c = sqrt(9.8 / k);
        vec2 d = normalize(dir);
        float f = k * (dot(d, p.xz) - c * time);
        float a = steepness / k;

        return vec3(
          d.x * (a * cos(f)),
          a * sin(f),
          d.y * (a * cos(f))
        );
      }

      void main() {
        vUv = uv;
        vec3 p = position;

        // Synchronous scroll-coupled dynamic wave time:
        // Swells roll forward in direct 1:1 sync when scrolling down, and reverse when scrolling up
        float scrollPhase = uScrollProgress * 14.5;
        float dynamicTime = uTime * 0.65 + scrollPhase;

        // Constant, organic wave propagation vectors (avoids spatial grid twisting on scroll)
        const vec2 dir1 = vec2(0.68, 0.73);
        const vec2 dir2 = vec2(-0.54, 0.84);
        const vec2 dir3 = vec2(0.42, 0.91);
        const vec2 dir4 = vec2(-0.32, -0.95);

        // Dynamic swell amplitude reacting synchronously to scroll progress and velocity
        float midPeak = sin(uScrollProgress * 3.14159265);
        float scrollAmpBoost = clamp(uScrollVelocity * 0.65, 0.0, 0.35);
        float swellAmp = (0.34 + midPeak * 0.14) * (1.0 + scrollAmpBoost);
        float chopMod = (0.90 - uScrollProgress * 0.20) * (1.0 + scrollAmpBoost * 0.4);

        // Primary Broad Diagonal Liquid Rolling Swell
        vec3 w1 = gerstnerWave(dir1, 0.28 * swellAmp, 14.5, p, dynamicTime * 0.85);

        // Secondary Undulating Liquid Fold
        vec3 w2 = gerstnerWave(dir2, 0.20 * swellAmp, 8.8, p, dynamicTime * 1.08);

        // Tertiary Smooth Fluid Undertow
        vec3 w3 = gerstnerWave(dir3, 0.08 * chopMod, 4.8, p, dynamicTime * 1.40);

        // Capillary Fluid Surface Ripples
        vec3 w4 = gerstnerWave(dir4, 0.03 * chopMod, 2.0, p, dynamicTime * 1.85);

        vec3 displaced = p + w1 + w2 + w3 + w4;

        // Finite differences for voluptuous, smooth surface normals
        float delta = 0.16;
        vec3 px = p + vec3(delta, 0.0, 0.0);
        vec3 pz = p + vec3(0.0, 0.0, delta);
        vec3 dispX = px + gerstnerWave(dir1, 0.28 * swellAmp, 14.5, px, dynamicTime * 0.85)
                        + gerstnerWave(dir2, 0.20 * swellAmp, 8.8, px, dynamicTime * 1.08);
        vec3 dispZ = pz + gerstnerWave(dir1, 0.28 * swellAmp, 14.5, pz, dynamicTime * 0.85)
                        + gerstnerWave(dir2, 0.20 * swellAmp, 8.8, pz, dynamicTime * 1.08);

        vec3 tangentX = normalize(dispX - displaced);
        vec3 tangentZ = normalize(dispZ - displaced);
        vNormal = normalize(cross(tangentZ, tangentX));

        vWaveHeight = displaced.y;
        vWaveCrest = (w1.y + w2.y) / (0.52 * swellAmp + 0.01);
        vWorldPosition = (modelMatrix * vec4(displaced, 1.0)).xyz;

        gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
      }
    `;

    const oceanFragmentShader = `
      uniform float uTime;
      uniform float uScrollProgress;
      uniform float uScrollVelocity;
      uniform vec3 uSunPosition;
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying float vWaveHeight;
      varying float vWaveCrest;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        vec3 L = normalize(uSunPosition - vWorldPosition);

        // Dynamic Fresnel reflectance
        float fresnelPower = mix(2.8, 3.8, uScrollProgress);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), fresnelPower);

        // Exact Color Palette matching reference image (media_1791651206379_f7301487.jpg):
        // Deep Sapphire/Navy troughs (#0c2b48 -> #164268)
        // Electric Cyan/Turquoise subsurface scattering glow (#00e5ff -> #0096c7)
        // Brilliant, silky white liquid highlights along crests (#ffffff)
        vec3 deepTeal1   = vec3(0.045, 0.17, 0.28); // Deep oceanic sapphire/teal
        vec3 brightCyan1 = vec3(0.01, 0.55, 0.74);  // Clear tropical cyan mid-tone
        vec3 crestSSS1   = vec3(0.00, 0.90, 1.00);  // Luminous electric turquoise translucency

        // Scroll Phase 2: Emerald Abyss
        vec3 deepTeal2   = vec3(0.02, 0.14, 0.20);
        vec3 brightCyan2 = vec3(0.03, 0.58, 0.60);
        vec3 crestSSS2   = vec3(0.12, 0.92, 0.85);

        // Scroll Phase 3: Midnight Sapphire
        vec3 deepTeal3   = vec3(0.015, 0.06, 0.18);
        vec3 brightCyan3 = vec3(0.09, 0.35, 0.78);
        vec3 crestSSS3   = vec3(0.28, 0.78, 0.98);

        float s1 = smoothstep(0.0, 0.52, uScrollProgress);
        float s2 = smoothstep(0.48, 1.0, uScrollProgress);

        vec3 deepWater  = mix(mix(deepTeal1, deepTeal2, s1), deepTeal3, s2);
        vec3 midWater   = mix(mix(brightCyan1, brightCyan2, s1), brightCyan3, s2);
        vec3 crestWater = mix(mix(crestSSS1, crestSSS2, s1), crestSSS3, s2);

        // Volumetric height mapping
        float midPeak = sin(uScrollProgress * 3.14159265);
        float heightMin = mix(-0.48, -0.72, midPeak);
        float heightMax = mix(0.55, 1.0, midPeak);
        float heightFactor = smoothstep(heightMin, heightMax, vWaveHeight);

        // Subsurface Scattering Term (Light glowing through the thin liquid crest)
        vec3 lightBack = normalize(vec3(0.0, 4.0, -16.0) - vWorldPosition);
        float sss = pow(max(0.0, dot(V, -lightBack)), 2.8) * smoothstep(0.15, 0.85, vWaveCrest);

        vec3 waterBase = mix(deepWater, midWater, heightFactor);
        waterBase = mix(waterBase, crestWater, sss * 0.85 + smoothstep(0.30, 0.85, vWaveCrest) * 0.70);

        // Silky, brilliant white liquid caustic ribbons along the crests
        float crestCaustic = smoothstep(0.30, 0.90, vWaveCrest);
        float ribbon = pow(crestCaustic, 2.2);

        // Fluid caustic ripple dancing on the wave crests, synchronized with scroll
        float causticNoise = sin(vWorldPosition.x * 0.45 + sin(vWorldPosition.z * 0.35 + (uTime * 0.45 + uScrollProgress * 8.0)) * 2.2);
        float fluidShimmer = pow(max(0.0, causticNoise), 3.0) * smoothstep(0.15, 0.75, vWaveCrest) * 0.45;

        vec3 silkyWhite = mix(crestWater, vec3(0.98, 1.0, 1.0), 0.92);
        vec3 surfaceColor = mix(waterBase, silkyWhite, clamp(ribbon * 0.85 + fluidShimmer, 0.0, 1.0));

        // Dual Specular Highlights: Broad liquid sheen + sharp crystalline sun glints
        vec3 H = normalize(L + V);
        float broadSheen = pow(max(dot(N, H), 0.0), 38.0) * 0.90;
        float sharpGlint = pow(max(dot(N, H), 0.0), 160.0) * 2.8;
        vec3 specularGlint = vec3(0.98, 1.0, 1.0) * (broadSheen + sharpGlint);

        // Sky reflection
        vec3 skyTop = mix(
          vec3(0.85, 0.95, 1.0),
          mix(vec3(0.55, 0.84, 0.88), vec3(0.68, 0.80, 0.98), s2),
          s1
        );
        vec3 skyReflection = mix(skyTop, vec3(0.97, 1.0, 1.0), N.y * 0.5 + 0.5);
        vec3 finalColor = mix(surfaceColor, skyReflection, fresnel * 0.46) + specularGlint;

        // Far horizon distance fade
        float dist = length(vWorldPosition - cameraPosition);
        float fogFactor = clamp((dist - 14.0) / 60.0, 0.0, 0.85);
        vec3 fogHorizon = mix(
          vec3(0.78, 0.92, 0.99),
          mix(vec3(0.72, 0.90, 0.92), vec3(0.78, 0.85, 0.98), s2),
          s1
        );
        finalColor = mix(finalColor, fogHorizon, fogFactor);

        gl_FragColor = vec4(finalColor, 0.98);
      }
    `;

    // -------------------------------------------------------------------------
    // 5. Ocean Surface Mesh (Expansive Vertex Grid)
    // -------------------------------------------------------------------------
    const oceanGeo = new THREE.PlaneGeometry(140, 140, 240, 240);
    oceanGeo.rotateX(-Math.PI * 0.46);

    const oceanUniforms = {
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
      uSunPosition: { value: new THREE.Vector3(14.0, 24.0, -10.0) },
    };

    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: oceanVertexShader,
      fragmentShader: oceanFragmentShader,
      uniforms: oceanUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: true,
    });

    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    // Positioned right in front of the camera for that intimate, low-angle liquid view
    oceanMesh.position.set(0, -1.2, -5.5);
    scene.add(oceanMesh);

    // -------------------------------------------------------------------------
    // 6. High-Visibility 3D Refractive Droplets & Bokeh Particle System
    //    Rendered explicitly in front of the wave mesh, behind UI DOM layer.
    // -------------------------------------------------------------------------
    const particleVertexShader = `
      uniform float uTime;
      uniform float uParticleYOffset;
      uniform float uScrollProgress;
      uniform float uVelocity;

      attribute float aType; // 0 = 3D Refractive Crystal Droplet, 1 = Fiery Orange Spark, 2 = Large Atmospheric Bokeh Disc
      attribute float aSize;
      attribute float aSpeedMult;
      attribute float aSeed;
      attribute vec3 aColor;
      attribute float aInitialY;

      varying float vType;
      varying float vSeed;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vNearBokeh;
      varying float vDefocus;

      void main() {
        vType = aType;
        vSeed = aSeed;
        vColor = aColor;

        vec3 pos = position;

        // Custom Scroll-Physics Y Movement:
        // uParticleYOffset accumulates velocity smoothly (downward when idle, upward when scrolling down)
        float totalHeight = 15.5;
        float minY = -2.0;
        float driftedY = aInitialY + uParticleYOffset * aSpeedMult;
        float wrappedY = mod(driftedY - minY, totalHeight);
        if (wrappedY < 0.0) wrappedY += totalHeight;
        pos.y = wrappedY + minY;

        // Subtle organic fluid sway
        float wobbleFreq = 0.22 + aSeed * 0.18;
        pos.x += sin(uTime * wobbleFreq + aSeed * 6.28) * 0.18;
        pos.z += cos(uTime * wobbleFreq * 0.85 + aSeed * 6.28) * 0.12;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Distance from camera in view space
        float viewDist = max(-mvPosition.z, 0.1);

        // Heavy Depth of Field (Bokeh) for particles very close to camera (foreground bokeh):
        // Camera Z=9.6. Particles with Z > 6.0 (viewDist < 3.8) get heavy foreground bokeh.
        float nearBokeh = clamp((3.8 - viewDist) / 2.2, 0.0, 1.0);
        vNearBokeh = nearBokeh;

        // Optical defocus based on focal plane in mid-sky (~7.5 view units from camera):
        float focalPlane = 7.5;
        float focalDepth = 4.5;
        float defocus = abs(viewDist - focalPlane) / focalDepth;
        vDefocus = clamp(defocus, 0.0, 2.8);

        // Dynamic Point Size — 4 types each with specific size logic:
        if (aType > 2.5) {
          // Type 3: Tiny micro-dot specks — very small, range 1.0–4.5px
          gl_PointSize = aSize * (72.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 1.0, 4.5);
        } else if (aType > 1.5) {
          // Type 2: Atmospheric bokeh discs
          gl_PointSize = aSize * (130.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 16.0, 62.0);
        } else if (aType > 0.5) {
          // Type 1: Fiery Orange Sparks
          gl_PointSize = aSize * (100.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 1.5, 16.0);
        } else {
          // Type 0: Perfectly Round 3D Crystal Bubbles / Spherical Water Droplets
          // Scaled down to be delicate, refined, and smaller as requested
          float dropletBokeh = 1.0 + pow(nearBokeh, 1.2) * 2.2;
          gl_PointSize = aSize * dropletBokeh * (90.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 2.0, 32.0);
        }

        // Boundary fade: smoothly dissolve particles in the top and bottom 6% of vertical space
        // so they never abruptly pop into or out of view when wrapping
        float normY = (pos.y - minY) / totalHeight;
        float edgeFade = smoothstep(0.0, 0.06, normY) * (1.0 - smoothstep(0.94, 1.0, normY));
        vAlpha = edgeFade;
      }
    `;

    const particleFragmentShader = `
      varying float vType;
      varying float vSeed;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vNearBokeh;
      varying float vDefocus;
      uniform float uTime;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float dist = length(coord);

        if (vType < 0.5) {
          // =========================================================================
          // TYPE 0: Perfectly Round 3D Crystal Bubbles / Spherical Water Droplets
          // Photorealistic liquid glass optics:
          // 1. Crystal transparent core allowing the waves/sky to shine through
          // 2. Razor-sharp, high-definition 3D Fresnel spherical perimeter ring
          // 3. Faint thin-film chromatic iridescence along glancing curvature
          // 4. Pinpoint diamond specular sunlight glint + inner film secondary glint
          // 5. Opposite internal caustic focus lens + ocean bounce reflection
          // =========================================================================
          float dist = length(coord);
          if (dist > 0.5) discard;

          // Razor-sharp sub-pixel anti-aliased edge mask (crystal-clear spherical outline)
          float edgeSoftness = mix(0.016, 0.14, vNearBokeh);
          float sphereMask = smoothstep(0.50, 0.50 - edgeSoftness, dist);

          // Normalized sphere radius [0, 1] and 3D spherical surface depth
          float r = dist * 2.0;
          float zNorm = sqrt(max(0.0, 1.0 - r * r));
          vec3 normal = normalize(vec3(coord * 2.0, zNorm));

          // 1. High-Definition 3D Fresnel Meniscus Rim
          // Sharply concentrates at glancing angles (r -> 1.0), defining the sphere with crisp clarity
          float fresnel = pow(1.0 - zNorm, 2.8);
          float rimConcentration = smoothstep(0.68, 0.98, r) * fresnel;

          // 2. Thin-Film Pearlescent / Iridescent Sheen along the rim
          float fAngle = acos(clamp(zNorm, 0.0, 1.0));
          vec3 iridColor = vec3(
            0.50 + 0.50 * cos(fAngle * 4.4 + 0.3),
            0.50 + 0.50 * cos(fAngle * 4.4 + 2.2),
            0.50 + 0.50 * cos(fAngle * 4.4 + 4.1)
          );
          vec3 iceCyanRim = vec3(0.50, 0.92, 1.0);
          vec3 pureWhite = vec3(1.0, 1.0, 1.0);
          vec3 rimColor = mix(iceCyanRim, pureWhite, fresnel * 0.72);
          rimColor = mix(rimColor, iridColor, fresnel * 0.28);

          // 3. Ultra-Clear Aqueous Core (Light and transparent, not milky)
          vec3 coreColor = mix(vec3(0.65, 0.90, 0.99), vec3(0.92, 0.98, 1.0), zNorm * 0.5 + 0.3);

          // 4. Dual Specular Sunlight Glints (Brilliant pinpoint reflections)
          vec3 sunDir = normalize(vec3(-0.42, -0.62, 0.66));
          vec3 viewDir = vec3(0.0, 0.0, 1.0);
          vec3 halfSun = normalize(sunDir + viewDir);

          // Primary diamond pinpoint glint (razor-sharp, pure white)
          float specSunSharp = pow(max(0.0, dot(normal, halfSun)), 96.0) * 3.6 * (1.0 - vNearBokeh * 0.7);
          // Secondary soft sunlight glow around the glint
          float specSunSoft = pow(max(0.0, dot(normal, halfSun)), 22.0) * 0.45 * (1.0 - vNearBokeh * 0.7);
          // Inner wall bubble reflection (slightly offset dual reflection)
          vec3 innerHalf = normalize(sunDir + viewDir * 1.08 + vec3(0.035, 0.035, 0.0));
          float specInner = pow(max(0.0, dot(normal, innerHalf)), 130.0) * 1.6 * (1.0 - vNearBokeh * 0.7);

          // 5. Internal Caustic Lens Hotspot on bottom-right inside wall (opposite sun)
          vec3 causticDir = normalize(vec3(0.38, 0.58, 0.52));
          float causticFocus = pow(max(0.0, dot(normal, causticDir)), 16.0) * 0.65 * (1.0 - r * 0.35);

          // 6. Upward Ocean Bounce Sheen on bottom curve
          vec3 bounceDir = normalize(vec3(0.18, 0.82, 0.50));
          float specBounce = pow(max(0.0, dot(normal, bounceDir)), 26.0) * 0.60 * (1.0 - vNearBokeh * 0.7);

          // 7. Photorealistic Optical Alpha Composition
          // Center is mostly transparent (0.16) so the ocean/sky shows through clearly!
          // Outer rim is crisp and bright (up to 0.88), creating a razor-sharp 3D bubble outline!
          // Glints add 100% white specular opacity.
          float coreAlpha = mix(0.15, 0.28, zNorm);
          float rimAlpha = pow(fresnel, 1.6) * 0.72 + rimConcentration * 0.45;
          float glintAlpha = clamp((specSunSharp + specInner) * 0.85 + specSunSoft * 0.5 + specBounce * 0.4, 0.0, 0.85);

          float sphereAlpha = clamp(
            coreAlpha + rimAlpha + glintAlpha,
            0.15,
            0.98
          ) * sphereMask * vAlpha;

          vec3 finalColor = coreColor * coreAlpha
                          + rimColor * (fresnel * 1.15 + rimConcentration * 0.8)
                          + pureWhite * (specSunSharp + specInner)
                          + iceCyanRim * specSunSoft
                          + vec3(0.35, 0.85, 1.0) * causticFocus
                          + vec3(0.65, 0.94, 1.0) * specBounce;

          // Cinematic Depth-of-Field Bokeh for particles close to camera
          if (vNearBokeh > 0.02) {
            float bokehOrb = pow(smoothstep(0.50, 0.02, dist), 1.25);
            vec3 bokehDiscColor = mix(vec3(0.78, 0.95, 1.0), vec3(1.0, 1.0, 1.0), 0.55);
            finalColor = mix(finalColor, bokehDiscColor, vNearBokeh * 0.85);
            sphereAlpha = mix(sphereAlpha, 0.55 * bokehOrb * vAlpha, vNearBokeh * 0.80);
          }

          if (sphereAlpha < 0.008) discard;
          gl_FragColor = vec4(finalColor, sphereAlpha);

        } else {
          // Circular edge mask for other particle types
          if (dist > 0.5) discard;
          float bokehSoftness = mix(0.03, 0.46, vNearBokeh);
          float discMask = smoothstep(0.5, 0.5 - bokehSoftness, dist);

          if (vType < 1.5) {
            // =========================================================================
            // TYPE 1: Glowing Golden & Orange Sparks (Bioluminescent Embers)
            // Hot white-gold cores + warm radiating bloom auras (#ff6b00 / #ffaa00)
            // =========================================================================
            float twinkle = 0.85 + 0.15 * sin(uTime * 3.8 + vSeed * 6.28);
            float glow = exp(-dist * 5.2) * twinkle;
            float core = exp(-dist * 24.0);

            float sparkAlpha = clamp(0.70 * glow + 1.3 * core, 0.0, 1.0) * discMask * vAlpha;
            vec3 sparkCol = mix(vColor, vec3(1.0, 0.98, 0.90), core * 0.92);

            if (sparkAlpha < 0.01) discard;
            gl_FragColor = vec4(sparkCol, sparkAlpha);

          } else if (vType < 2.5) {
            // =========================================================================
            // TYPE 2: Large Cinematic Bokeh Discs
            // Soft, glowing white & pale-cyan out-of-focus discs with Gaussian falloff
            // =========================================================================
            float bokeh = smoothstep(0.5, 0.02, dist);
            float bokehAlpha = clamp(pow(bokeh, 1.35) * 0.72, 0.0, 1.0) * vAlpha;
            vec3 bokehCol = mix(vec3(0.82, 0.96, 1.0), vec3(1.0, 1.0, 1.0), 0.58);

            if (bokehAlpha < 0.01) discard;
            gl_FragColor = vec4(bokehCol, bokehAlpha);

          } else {
            // =========================================================================
            // TYPE 3: Tiny Micro-Dot Specks (Upper Sky Particles)
            // =========================================================================
            float twinkle = 0.75 + 0.25 * sin(uTime * 2.8 + vSeed * 9.42);
            float dot = exp(-dist * 14.0) * twinkle;
            float dotAlpha = clamp(dot * 0.88, 0.0, 1.0) * vAlpha;
            vec3 dotCol = mix(vec3(0.60, 0.88, 0.97), vec3(1.0, 1.0, 1.0), dot * 0.65);

            if (dotAlpha < 0.008) discard;
            gl_FragColor = vec4(dotCol, dotAlpha);
          }
        }
      }
    `;

    // Initialize 290 Particles matching the exact visual from the reference image:
    // 4 Types: Crystal Droplets (sky) | Orange Sparks (horizon) | Large Bokeh Discs (foreground+sky) | Tiny Micro-Dots (upper sky)
    const particleCount = 290;
    const particleGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array(particleCount * 3);
    const initialYArr = new Float32Array(particleCount);
    const typeArr = new Float32Array(particleCount);
    const sizeArr = new Float32Array(particleCount);
    const speedMultArr = new Float32Array(particleCount);
    const seedArr = new Float32Array(particleCount);
    const colorArr = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const seed = Math.random();
      seedArr[i] = seed;

      // Particle type mix matching the reference image:
      // ~38% Type 0: 3D crystal water droplets (scattered throughout sky)
      // ~12% Type 1: Glowing orange/golden embers (just above wave crests at horizon)
      // ~32% Type 2: Large cinematic bokeh discs (foreground + scattered in sky)
      // ~18% Type 3: Tiny micro-dot specks (upper sky, very small and numerous)
      let pType = 0.0;
      if (seed < 0.18) {
        pType = 3.0; // Tiny micro-dot speck
      } else if (seed < 0.50) {
        pType = 2.0; // Large bokeh disc
      } else if (seed < 0.62) {
        pType = 1.0; // Orange/golden spark
      } else {
        pType = 0.0; // 3D crystal droplet
      }
      typeArr[i] = pType;

      // X position: wide screen spread
      posArr[i3 + 0] = (Math.random() - 0.5) * 36.0;

      // Speed variation per particle
      speedMultArr[i] = 0.78 + Math.random() * 0.44;

      if (pType === 2.0) {
        // -----------------------------------------------------------------------
        // TYPE 2: Large Cinematic Bokeh Discs
        // Reference image shows: soft oval orbs scattered in foreground AND in the sky area.
        // -----------------------------------------------------------------------
        const isForegrnd = Math.random() < 0.45;
        if (isForegrnd) {
          // Foreground bokeh — close to camera, soft
          posArr[i3 + 2] = 6.5 + Math.random() * 2.2;         // Z: 6.5–8.7
          posArr[i3 + 1] = -1.0 + Math.random() * 7.5;        // Y: -1 to 6.5
        } else {
          // Mid-ground sky bokeh — spread out across sky depth
          posArr[i3 + 2] = -8.0 - Math.random() * 18.0;       // Z: -8 to -26
          posArr[i3 + 1] = 0.8 + Math.random() * 7.5;         // Y: 0.8 to 8.3
        }
        initialYArr[i] = posArr[i3 + 1];
        sizeArr[i] = 3.0 + Math.random() * 3.6;               // Soft bokeh: 3.0–6.6px base
        colorArr[i3 + 0] = 0.88; colorArr[i3 + 1] = 0.96; colorArr[i3 + 2] = 1.00; // Pale ice-cyan white

      } else if (pType === 1.0) {
        // -----------------------------------------------------------------------
        // TYPE 1: Orange/Golden Bioluminescent Sparks
        // Reference image: a few tiny warm orange/amber dots right at the horizon above wave crests
        // -----------------------------------------------------------------------
        posArr[i3 + 2] = -4.0 - Math.random() * 14.0;         // Z: -4 to -18 (near horizon)
        const yVal = -0.5 + Math.random() * 3.5;               // Y: -0.5 to 3.0 (just above horizon)
        posArr[i3 + 1] = yVal;
        initialYArr[i] = yVal;
        sizeArr[i] = 0.9 + Math.random() * 1.1;               // Very small: 0.9–2.0px
        const sparkRoll = Math.random();
        if (sparkRoll < 0.45) {
          colorArr[i3 + 0] = 1.00; colorArr[i3 + 1] = 0.42; colorArr[i3 + 2] = 0.05; // Fiery orange (#ff6b00)
        } else if (sparkRoll < 0.80) {
          colorArr[i3 + 0] = 1.00; colorArr[i3 + 1] = 0.70; colorArr[i3 + 2] = 0.08; // Golden amber (#ffaa00)
        } else {
          colorArr[i3 + 0] = 1.00; colorArr[i3 + 1] = 0.88; colorArr[i3 + 2] = 0.25; // Yellow (#ffe066)
        }

      } else if (pType === 0.0) {
        // -----------------------------------------------------------------------
        // TYPE 0: 3D Crystal Water Droplets / Polished Glass Beads
        // Refined, delicate, and smaller as requested
        // -----------------------------------------------------------------------
        const isClose = Math.random() < 0.22;
        if (isClose) {
          // Close-to-camera droplets
          posArr[i3 + 2] = 3.5 + Math.random() * 3.0;         // Z: 3.5–6.5
          posArr[i3 + 1] = 1.0 + Math.random() * 5.5;         // Y: 1–6.5
          sizeArr[i] = 1.9 + Math.random() * 1.5;             // 1.9–3.4px base (delicate, smaller)
        } else {
          // Mid-to-far sky droplets — crisp, sparkling across visible sky
          posArr[i3 + 2] = -3.5 - Math.random() * 22.0;       // Z: -3.5 to -25.5
          posArr[i3 + 1] = 0.5 + Math.random() * 9.5;         // Y: 0.5 to 10
          sizeArr[i] = 1.1 + Math.random() * 1.3;             // 1.1–2.4px base (delicate, smaller)
        }
        initialYArr[i] = posArr[i3 + 1];
        colorArr[i3 + 0] = 0.84; colorArr[i3 + 1] = 0.96; colorArr[i3 + 2] = 1.00; // Pale aqua-white

      } else {
        // -----------------------------------------------------------------------
        // TYPE 3: Tiny Micro-Dot Specks
        // Reference image: very small, numerous dots scattered in upper sky — appear as tiny sparkling
        // rain-drops or fine mist catching the light
        // -----------------------------------------------------------------------
        posArr[i3 + 2] = -10.0 - Math.random() * 22.0;        // Z: -10 to -32 (far sky)
        const yVal = 2.5 + Math.random() * 9.5;                // Y: 2.5 to 12 (upper sky area)
        posArr[i3 + 1] = yVal;
        initialYArr[i] = yVal;
        sizeArr[i] = 0.7 + Math.random() * 1.1;               // Tiny: 0.7–1.8px base
        colorArr[i3 + 0] = 0.72; colorArr[i3 + 1] = 0.90; colorArr[i3 + 2] = 0.98; // Soft cyan-white
      }
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    particleGeo.setAttribute('aInitialY', new THREE.BufferAttribute(initialYArr, 1));
    particleGeo.setAttribute('aType', new THREE.BufferAttribute(typeArr, 1));
    particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1));
    particleGeo.setAttribute('aSpeedMult', new THREE.BufferAttribute(speedMultArr, 1));
    particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));
    particleGeo.setAttribute('aColor', new THREE.BufferAttribute(colorArr, 3));

    const particleUniforms = {
      uTime: { value: 0 },
      uParticleYOffset: { value: 0 },
      uVelocity: { value: -0.55 },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
    };

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false, // In front of wave mesh, guaranteed visible without clipping
      blending: THREE.NormalBlending,
    });

    const particleSystem = new THREE.Points(particleGeo, particleMat);
    particleSystem.renderOrder = 10; // Explicitly in front of wave mesh
    scene.add(particleSystem);

    // -------------------------------------------------------------------------
    // 7. Subtle Floating Mist Planes (Low-Altitude Atmospheric Depth)
    // -------------------------------------------------------------------------
    const createMistTexture = () => {
      const cv = document.createElement('canvas');
      cv.width = 128;
      cv.height = 128;
      const ctx = cv.getContext('2d');
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
      grad.addColorStop(0.35, 'rgba(240, 248, 255, 0.35)');
      grad.addColorStop(0.7, 'rgba(224, 242, 254, 0.1)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv);
    };

    const mistTexture = createMistTexture();
    const mistGroup = new THREE.Group();
    scene.add(mistGroup);

    const mistCount = 20;
    const mistPlanes = [];
    const mistGeo = new THREE.PlaneGeometry(8, 4.5);

    for (let i = 0; i < mistCount; i++) {
      const mistMat = new THREE.MeshBasicMaterial({
        map: mistTexture,
        transparent: true,
        opacity: 0.06 + Math.random() * 0.08,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const mistMesh = new THREE.Mesh(mistGeo, mistMat);
      
      mistMesh.position.set(
        (Math.random() - 0.5) * 44,
        -1.0 + Math.random() * 1.6,
        -22 + Math.random() * 26
      );
      mistMesh.rotation.z = Math.random() * Math.PI;
      mistMesh.scale.setScalar(1.2 + Math.random() * 1.6);

      mistPlanes.push({
        mesh: mistMesh,
        speedX: 0.22 + Math.random() * 0.38,
        baseY: mistMesh.position.y,
        floatFreq: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
      mistGroup.add(mistMesh);
    }

    // Natural Coastal & Bioluminescent Lighting
    const oceanSpotlight = new THREE.PointLight(0x00e5ff, 3.8, 42);
    oceanSpotlight.position.set(6.0, 4.5, -4.0);
    scene.add(oceanSpotlight);

    // Warm amber rim light reflecting the golden sparks
    const sparkRimLight = new THREE.PointLight(0xff7700, 2.0, 26);
    sparkRimLight.position.set(-6.0, -0.5, 1.5);
    scene.add(sparkRimLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 3.2);
    sunLight.position.set(14.0, 24.0, -10.0);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0xd8f3fe, 1.8);
    scene.add(ambientLight);

    // -------------------------------------------------------------------------
    // 8. Custom Scroll-Physics & Continuous Tracking Engine
    // -------------------------------------------------------------------------
    let targetScroll = 0;
    let smoothScroll = 0;
    let prevSmoothScroll = 0;
    let smoothVelocity = 0;
    let accumulatedWaveTime = 0;
    let currentLookAtY = 0.35;
    let mouseX = 0;
    let mouseY = 0;

    // Linear Interpolation (Lerp) helper function
    const lerp = (start, end, factor) => start + (end - start) * factor;
    const easeDampener = 0.082;

    // -------------------------------------------------------------------------
    // Custom Particle Y-Axis Scroll-Physics State:
    // - Default/Idle State: Constant downward velocity (-0.55). Falls slowly like gentle rain.
    // - Scroll Down State: Invert velocity (+). Immediately float upward, scaling with scroll speed.
    // - Scroll Up State: Accelerate downward velocity (-). Falls from top to bottom faster.
    // - Momentum & Easing: Lerp smoothly decelerates upward float back to downward falling.
    // -------------------------------------------------------------------------
    const DEFAULT_DOWNWARD_VELOCITY = -0.55;
    let currentParticleVelocity = DEFAULT_DOWNWARD_VELOCITY;
    let targetParticleVelocity = DEFAULT_DOWNWARD_VELOCITY;
    let accumulatedParticleY = 0;

    // Scroll delta tracking across scroll & wheel events
    let lastScrollY = typeof window !== 'undefined' ? (window.pageYOffset || window.scrollY || 0) : 0;
    let scrollDeltaAccumulator = 0;
    let wheelDeltaAccumulator = 0;

    const getScrollProgress = () => {
      const scrollY = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const scrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        document.documentElement.offsetHeight,
        document.body.offsetHeight
      );
      const clientHeight = window.innerHeight || document.documentElement.clientHeight || 800;
      const maxScroll = Math.max(scrollHeight - clientHeight, 1);
      return Math.min(Math.max(scrollY / maxScroll, 0), 1);
    };

    const handleScroll = () => {
      targetScroll = getScrollProgress();
      const curY = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || 0;
      const dY = curY - lastScrollY;
      lastScrollY = curY;
      scrollDeltaAccumulator += dY;
    };

    const handleWheel = (e) => {
      handleScroll();
      wheelDeltaAccumulator += e.deltaY;
    };

    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.8;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchmove', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Handle Window Resize
    const handleResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      handleScroll();
    };
    window.addEventListener('resize', handleResize);

    // Initial scroll sync
    handleScroll();

    // -------------------------------------------------------------------------
    // 9. Continuous Loop Animation Clock with Custom Particle Scroll-Physics
    // -------------------------------------------------------------------------
    let animationFrameId;
    let clock = new THREE.Clock();
    let isTabVisible = true;

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isTabVisible || prefersReducedMotion) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsedTime = clock.getElapsedTime();

      // Synchronously track scroll with responsive liquid dampener (0.082)
      const rawScroll = getScrollProgress();
      targetScroll = rawScroll;
      smoothScroll = lerp(smoothScroll, targetScroll, easeDampener);

      // Bind smoothed scroll value to 3D engine's wave distortion & atmosphere
      oceanUniforms.uScrollProgress.value = smoothScroll;
      particleUniforms.uScrollProgress.value = smoothScroll;
      skyBackdropUniforms.uScrollProgress.value = smoothScroll;

      // Calculate instantaneous scroll change rate from smoothed scroll progress
      const scrollDeltaRate = Math.abs(smoothScroll - prevSmoothScroll) / Math.max(delta, 0.001);
      prevSmoothScroll = smoothScroll;

      // Responsive velocity surge for ocean waves reacting directly to scroll speed
      smoothVelocity = lerp(smoothVelocity, Math.min(scrollDeltaRate * 0.85, 1.2), 0.12);
      oceanUniforms.uScrollVelocity.value = smoothVelocity;
      particleUniforms.uScrollVelocity.value = smoothVelocity;

      // -----------------------------------------------------------------------
      // CUSTOM SCROLL-PHYSICS LOGIC FOR PARTICLE Y-AXIS VELOCITY:
      // -----------------------------------------------------------------------
      const frameDelta = scrollDeltaAccumulator + (wheelDeltaAccumulator * 0.45);
      scrollDeltaAccumulator = 0;
      wheelDeltaAccumulator *= 0.82; // Easing decay of mouse wheel momentum

      const scrollSpeedRate = frameDelta / Math.max(delta, 0.001);

      if (frameDelta > 1.2 || scrollSpeedRate > 15.0) {
        // Scroll Down State:
        // Invert the velocity -> immediately transition to floating UPWARD (+),
        // scaling in speed based on how fast the user is scrolling down.
        const scrollDownMag = Math.abs(scrollSpeedRate);
        targetParticleVelocity = +(0.60 + Math.min(scrollDownMag * 0.0035, 4.5));
      } else if (frameDelta < -1.2 || scrollSpeedRate < -15.0) {
        // Scroll Up State:
        // Accelerate the downward velocity -> fall from top to bottom at a faster rate.
        const scrollUpMag = Math.abs(scrollSpeedRate);
        targetParticleVelocity = DEFAULT_DOWNWARD_VELOCITY - Math.min(scrollUpMag * 0.0038, 4.5);
      } else {
        // Default / Idle State:
        // Constant downward velocity -> fall slowly from top to bottom like gentle rain.
        targetParticleVelocity = DEFAULT_DOWNWARD_VELOCITY;
      }

      // Momentum & Easing (Lerp):
      // When scrolling down, upward velocity ramps up responsively (factor 0.092).
      // When the user stops scrolling down, upward momentum smoothly decelerates
      // and transitions back to the default downward falling state (factor 0.048).
      const velEase = (targetParticleVelocity > currentParticleVelocity) ? 0.092 : 0.048;
      currentParticleVelocity = lerp(currentParticleVelocity, targetParticleVelocity, velEase);

      // Accumulate continuous Y displacement & feed to particle system
      accumulatedParticleY += currentParticleVelocity * delta;
      particleUniforms.uParticleYOffset.value = accumulatedParticleY;
      particleUniforms.uVelocity.value = currentParticleVelocity;
      particleUniforms.uTime.value = elapsedTime;

      // Continuous Wave Clock: calm organic swelling with smooth time progression
      const baseWaveRate = 0.52;
      accumulatedWaveTime += delta * (baseWaveRate + smoothVelocity * 0.18);
      oceanUniforms.uTime.value = accumulatedWaveTime;
      skyBackdropUniforms.uTime.value = accumulatedWaveTime;

      // 3. Solar Arc Movement across the sky as you scroll down
      const midFactor = Math.sin(smoothScroll * Math.PI);
      const sunX = 14.0 - smoothScroll * 28.0;
      const sunY = 24.0 - smoothScroll * 8.0 - midFactor * 4.0;
      const sunZ = -10.0 - smoothScroll * 6.0;
      oceanUniforms.uSunPosition.value.set(sunX, sunY, sunZ);
      sunLight.position.set(sunX, sunY, sunZ);
      sunLight.intensity = 3.2 - smoothScroll * 0.8;

      // 4. Dynamic Horizon Fog & Sky Color Lerping
      const s1 = THREE.MathUtils.smoothstep(smoothScroll, 0.0, 0.52);
      const s2 = THREE.MathUtils.smoothstep(smoothScroll, 0.48, 1.0);

      const fogColor1 = new THREE.Color(0xd6f0fd); // Top: Luminous ice-cyan mist
      const fogColor2 = new THREE.Color(0x0f3b4c); // Middle: Deep emerald ocean mist
      const fogColor3 = new THREE.Color(0x0a1936); // Bottom: Midnight sapphire twilight

      const currentFog = fogColor1.clone().lerp(fogColor2, s1).lerp(fogColor3, s2);
      scene.fog.color.copy(currentFog);
      renderer.setClearColor(currentFog, 0.98);

      // 5. Ambient Spotlight Hue Shift (Cyan -> Emerald Green -> Crystalline Sapphire)
      if (smoothScroll < 0.5) {
        oceanSpotlight.color.setHex(0x00e5ff).lerp(new THREE.Color(0x10b981), smoothScroll * 2.0);
      } else {
        oceanSpotlight.color.setHex(0x10b981).lerp(new THREE.Color(0x38bdf8), (smoothScroll - 0.5) * 2.0);
      }

      // 6. Mist particle horizontal drift loop
      mistPlanes.forEach((p) => {
        p.mesh.position.x += p.speedX * 0.012;
        p.mesh.position.y = p.baseY + Math.sin(elapsedTime * 0.45 * p.floatFreq + p.phase) * 0.18;
        if (p.mesh.position.x > 26) {
          p.mesh.position.x = -26;
        }
      });

      // 7. Intimate Camera Choreography matching the reference perspective
      const camY = 3.2 - smoothScroll * 1.3 - midFactor * 0.8;
      const camZ = 9.6 - smoothScroll * 1.4 - midFactor * 1.0;
      const targetLookY = 0.35 + midFactor * 0.42;

      const dampCam = 1.0 - Math.exp(-6.5 * delta);
      camera.position.y += (camY - mouseY * 0.18 - camera.position.y) * dampCam;
      camera.position.z += (camZ - camera.position.z) * dampCam;
      camera.position.x += (mouseX * 0.25 - camera.position.x) * dampCam;

      currentLookAtY += (targetLookY - currentLookAtY) * dampCam;
      camera.lookAt(0, currentLookAtY, -5.0);

      // 8. Update CSS custom property on container for ambient glow reflection
      if (rootRef.current) {
        rootRef.current.style.setProperty('--ocean-scroll', smoothScroll.toFixed(3));
      }

      renderer.render(scene, camera);
    };

    animate();

    // -------------------------------------------------------------------------
    // 10. Thorough Cleanup on Unmount
    // -------------------------------------------------------------------------
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (renderer) {
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }

      skyBackdropGeo.dispose();
      skyBackdropMat.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      mistGeo.dispose();
      mistTexture.dispose();
    };
  }, []);

  return (
    <div ref={rootRef} className="ocean-bg-root" aria-hidden="true">
      {/* 1. Optional HTML5 Video Loop (Auto-detects local MP4 file if available) */}
      <video
        ref={videoRef}
        className="ocean-bg-video-element"
        autoPlay
        loop
        muted
        playsInline
        style={{ display: hasVideoFile ? 'block' : 'none' }}
      >
        <source src="/videos/ocean-waves-loop.mp4" type="video/mp4" />
      </video>

      {/* 2. WebGL Real-Time Procedural Ocean Waves, Caustic Sky & Mist 3D Canvas */}
      <div ref={containerRef} className="ocean-canvas-container" />

      {/* 3. Multi-Layer Rolling Sea Fog Banks (Continuous CSS Loop) */}
      <div className="ocean-fog-layer ocean-fog-layer-1" />
      <div className="ocean-fog-layer ocean-fog-layer-2" />
      <div className="ocean-fog-layer ocean-fog-layer-3" />

      {/* 4. Deep Ocean Horizon God-Ray Beam with Dynamic Scroll Flare */}
      <div className="ocean-horizon-light-beam" />
    </div>
  );
}
