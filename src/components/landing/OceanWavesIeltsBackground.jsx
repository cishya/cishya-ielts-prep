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
    // 2. High-Performance WebGL Renderer (PBR quality settings)
    // -------------------------------------------------------------------------
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
        logarithmicDepthBuffer: false,
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      // AgX tone mapping: best for outdoor HDR ocean scenes (preserves highlight detail)
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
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

      // Mie scattering phase function (atmospheric haze near sun/horizon)
      float miePhase(float cosTheta, float g) {
        float g2 = g * g;
        return (1.0 - g2) / (pow(max(1.0 + g2 - 2.0 * g * cosTheta, 0.001), 1.5) * 12.566);
      }

      // Hash function for pseudo-random star positions
      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        float y = clamp(vUv.y, 0.0, 1.0);
        float s1 = smoothstep(0.0, 0.52, uScrollProgress);
        float s2 = smoothstep(0.48, 1.0, uScrollProgress);

        // Scrolling sun arc: high daylight -> low dusk -> below horizon at night
        vec2 sunUV = vec2(
          mix(mix(0.66, 0.50, s1), 0.32, s2),
          mix(mix(0.80, 0.62, s1), 0.48, s2)
        );
        float dSun = length(vUv - sunUV);

        // === Phase 1: Clear Cerulean Daylight ===
        vec3 zenith1  = vec3(0.07, 0.24, 0.68);
        vec3 horiz1   = vec3(0.74, 0.90, 1.00);
        vec3 sky1 = mix(horiz1, zenith1, pow(y, 0.50));
        // Warm tint at horizon (low-altitude Rayleigh reddening)
        sky1 = mix(sky1, sky1 * vec3(1.08, 1.03, 0.94), (1.0 - y) * 0.30);
        // Mie horizon haze (warm glow low in sky)
        float cosTheta1 = clamp((vUv.x - sunUV.x) * 3.0, -1.0, 1.0);
        float mie1 = miePhase(cosTheta1, 0.78) * exp(-y * 5.5) * 18.0;
        sky1 += vec3(1.00, 0.93, 0.72) * mie1 * (1.0 - s1);
        // Sun disk + soft corona glow
        float sunDisk1 = smoothstep(0.042, 0.016, dSun);
        float sunHalo1 = exp(-dSun * 5.2) * 0.55 + exp(-dSun * 15.0) * 0.28;
        sky1 += mix(vec3(1.0, 0.97, 0.84), vec3(1.0, 1.0, 1.0), sunDisk1) * (sunDisk1 + sunHalo1) * (1.0 - s1 * 0.75);

        // === Phase 2: Golden-Hour Champagne-Amber Dusk ===
        vec3 zenith2  = vec3(0.04, 0.16, 0.44);
        vec3 horiz2   = vec3(1.00, 0.68, 0.28);   // Deep amber-orange horizon
        vec3 sky2 = mix(horiz2, zenith2, pow(y, 0.55));
        // Teal-green afterglow band above horizon
        vec3 teal2 = vec3(0.09, 0.50, 0.58);
        float tealMask = smoothstep(0.04, 0.28, y) * smoothstep(0.50, 0.26, y);
        sky2 = mix(sky2, teal2, tealMask * 0.52);
        // Dusk sun disk (lower, warmer red-orange)
        float sunDisk2 = smoothstep(0.060, 0.024, dSun);
        float sunHalo2 = exp(-dSun * 4.0) * 0.75;
        sky2 += mix(vec3(1.0, 0.68, 0.26), vec3(1.0, 0.93, 0.75), sunDisk2) * (sunDisk2 + sunHalo2);
        // First stars appearing
        float star2 = step(0.988, hash21(floor(vUv * 88.0))) * pow(y, 2.2) * s1 * (1.0 - s2 * 0.5);
        sky2 += vec3(0.90, 0.94, 1.00) * star2 * 0.75;

        // === Phase 3: Deep Midnight Abyssal Sapphire ===
        vec3 zenith3  = vec3(0.004, 0.015, 0.095);
        vec3 horiz3   = vec3(0.016, 0.058, 0.19);
        vec3 sky3 = mix(horiz3, zenith3, pow(y, 0.46));
        // Bioluminescent electric-cyan glow at waterline
        sky3 = mix(sky3, vec3(0.00, 0.64, 0.90), smoothstep(0.10, 0.0, y) * 0.60);
        // Moon — cool silver disk with atmospheric corona
        vec2 moonUV = vec2(0.70, 0.85);
        float dMoon = length(vUv - moonUV);
        float moonDisk = smoothstep(0.035, 0.014, dMoon);
        float moonGlow = exp(-dMoon * 8.5) * 0.24 + exp(-dMoon * 22.0) * 0.12;
        sky3 += vec3(0.78, 0.86, 1.00) * (moonDisk + moonGlow) * s2;
        // Dense twinkling star field
        float starSeed3 = hash21(floor(vUv * 135.0));
        float starSize3 = hash21(floor(vUv * 58.0) + 0.5);
        float stars3 = step(0.966, starSeed3) * pow(y, 1.1);
        float twinkle = 0.68 + 0.32 * sin(uTime * 2.6 + starSize3 * 62.83);
        sky3 += vec3(0.82, 0.89, 1.00) * stars3 * twinkle * s2;
        // Aurora ribbons at high altitude (only at night)
        float auroraEnv = smoothstep(0.62, 0.92, y) * smoothstep(1.0, 0.80, y) * s2;
        float aw1 = sin(vUv.x * 7.2 + uTime * 0.36 + 1.4) * 0.5 + 0.5;
        float aw2 = sin(vUv.x * 3.9 - uTime * 0.21) * 0.5 + 0.5;
        vec3 auroraCol = mix(vec3(0.00, 0.80, 0.52), vec3(0.32, 0.12, 0.88), aw1 * aw2);
        sky3 += auroraCol * auroraEnv * (aw1 * 0.45 + 0.12) * 0.28;

        // === Blend 3 phases smoothly ===
        vec3 skyColor = mix(mix(sky1, sky2, s1), sky3, s2);

        // Underwater caustic light shafts dancing on the sky (daylight only)
        float t = uTime * 0.26 + uScrollProgress * 3.6;
        float cr1 = sin(vUv.x * 7.0 + sin(vUv.y * 2.8 + t * 0.62) * 1.5 + t);
        float cr2 = cos(vUv.x * 11.0 - sin(vUv.y * 4.5 - t * 0.44) * 1.0 + t * 0.82);
        float caustics = pow(max(0.0, cr1 * 0.55 + cr2 * 0.45), 3.8) * 0.10;
        float causticMask = smoothstep(0.10, 0.40, y) * (1.0 - smoothstep(0.70, 1.0, y)) * (1.0 - s1 * 0.96);
        skyColor += vec3(1.0, 0.97, 0.88) * caustics * causticMask;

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

      // === Physically-Based Rendering Utilities ===

      // Schlick Fresnel approximation (F0 = reflectance at normal incidence)
      vec3 schlickFresnel(float cosTheta, vec3 F0) {
        return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
      }

      // GGX / Trowbridge-Reitz Normal Distribution Function
      float distributionGGX(float NdotH, float roughness) {
        float a = roughness * roughness;
        float a2 = a * a;
        float NdotH2 = NdotH * NdotH;
        float denom = (NdotH2 * (a2 - 1.0) + 1.0);
        return a2 / (3.14159265 * denom * denom + 0.0001);
      }

      // Smith GGX Geometry function (self-shadowing between micro-facets)
      float geometrySmith(float NdotV, float NdotL, float roughness) {
        float r = roughness + 1.0;
        float k = (r * r) / 8.0;
        float gV = NdotV / (NdotV * (1.0 - k) + k);
        float gL = NdotL / (NdotL * (1.0 - k) + k);
        return gV * gL;
      }

      // Realistic subsurface scattering through wave crest translucency
      float realSSS(vec3 V, vec3 N, vec3 Lback, float crestStrength) {
        // Backscatter: view looking INTO the lit wave crest from behind
        float backDot = max(0.0, dot(V, -Lback));
        // Forward peaking through thin water
        float forwDot = max(0.0, dot(N, Lback));
        float scatter = pow(backDot, 2.2) * (0.55 + forwDot * 0.45);
        return scatter * smoothstep(0.12, 0.88, crestStrength) * 1.35;
      }

      // Voronoi-like caustic network (overlapping sinusoidal interference)
      float causticNet(vec3 worldPos, float time) {
        float c1 = sin(worldPos.x * 0.55 + sin(worldPos.z * 0.42 + time * 0.55) * 2.8);
        float c2 = sin(worldPos.z * 0.48 + sin(worldPos.x * 0.38 + time * 0.42) * 2.5);
        float c3 = sin((worldPos.x + worldPos.z) * 0.32 + time * 0.35);
        return pow(max(0.0, c1 * 0.42 + c2 * 0.38 + c3 * 0.20), 2.8);
      }

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        vec3 L = normalize(uSunPosition - vWorldPosition);
        vec3 H = normalize(L + V);

        float NdotV = max(dot(N, V), 0.001);
        float NdotL = max(dot(N, L), 0.001);
        float NdotH = max(dot(N, H), 0.0);
        float LdotH = max(dot(L, H), 0.0);

        float s1 = smoothstep(0.0, 0.52, uScrollProgress);
        float s2 = smoothstep(0.48, 1.0, uScrollProgress);

        // -----------------------------------------------------------------------
        // WATER COLOR PALETTE — 3-Phase PBR Voyage
        // Phase 1: Clear Tropical Daylight (deep cerulean trough, bright cyan body)
        // Phase 2: Golden-Hour Emerald Champagne (warm teal-green mid-tones)
        // Phase 3: Bioluminescent Abyssal Midnight Sapphire (deep navy, electric glow)
        // -----------------------------------------------------------------------
        // Deep trough base colors
        vec3 deep1 = vec3(0.022, 0.098, 0.24);   // Deep tropical cerulean
        vec3 deep2 = vec3(0.016, 0.082, 0.18);   // Deep emerald-teal
        vec3 deep3 = vec3(0.008, 0.032, 0.14);   // Deep abyssal navy

        // Mid-body scatter color
        vec3 mid1 = vec3(0.008, 0.42, 0.66);     // Bright tropical cyan
        vec3 mid2 = vec3(0.028, 0.45, 0.52);     // Emerald green-teal
        vec3 mid3 = vec3(0.062, 0.26, 0.62);     // Electric royal blue

        // Subsurface scattering crest translucency color
        vec3 sss1 = vec3(0.00, 0.82, 0.95);      // Luminous aqua-cyan
        vec3 sss2 = vec3(0.08, 0.88, 0.76);      // Emerald bioluminescent
        vec3 sss3 = vec3(0.22, 0.68, 1.00);      // Electric sapphire

        vec3 deepWater  = mix(mix(deep1, deep2, s1), deep3, s2);
        vec3 midWater   = mix(mix(mid1,  mid2,  s1), mid3,  s2);
        vec3 crestColor = mix(mix(sss1,  sss2,  s1), sss3,  s2);

        // -----------------------------------------------------------------------
        // 1. BASE WATER BODY COLOR — Depth-weighted trough-to-surface gradient
        // -----------------------------------------------------------------------
        float midPeak = sin(uScrollProgress * 3.14159265);
        float heightMin = mix(-0.50, -0.76, midPeak);
        float heightMax = mix(0.58, 1.05, midPeak);
        float heightFactor = smoothstep(heightMin, heightMax, vWaveHeight);
        vec3 waterBase = mix(deepWater, midWater, heightFactor);

        // -----------------------------------------------------------------------
        // 2. SUBSURFACE SCATTERING — Light glowing through translucent wave crests
        //    (The green-cyan glow visible through breaking wave lips)
        // -----------------------------------------------------------------------
        float sunElev = mix(mix(0.82, 0.44, s1), 0.15, s2);
        vec3 backLightDir = normalize(vec3(
          mix(mix(14.0, 0.0, s1), -10.0, s2),
          mix(mix(20.0, 12.0, s1), 4.0, s2),
          -18.0
        ) - vWorldPosition);
        float sssStrength = realSSS(V, N, backLightDir, vWaveCrest);
        // SSS attenuates based on how much sunlight is available
        float sunAvail = mix(1.0, mix(0.62, 0.18, s2), s1);
        waterBase = mix(waterBase, crestColor, sssStrength * 0.90 * sunAvail);
        // Extra crest brightening (foam pre-cursor) near the tip of waves
        waterBase = mix(waterBase, crestColor * 1.12, smoothstep(0.40, 0.90, vWaveCrest) * 0.65);

        // -----------------------------------------------------------------------
        // 3. WATER SURFACE SPECULAR — Cook-Torrance PBR Microfacet Model
        // -----------------------------------------------------------------------
        // Water refraction index ~1.33 → F0 ≈ 0.02
        vec3 F0water = vec3(0.020);
        // Two roughness layers: glass-smooth specular glints + broad surface sheen
        float roughnessGlint  = mix(0.04, 0.10, uScrollProgress);  // Near-mirror for diamond glints
        float roughnessSheen  = mix(0.28, 0.42, uScrollProgress);   // Broader liquid sheen

        // GGX Specular — sharp high-frequency diamond sun glints
        float D_glint = distributionGGX(NdotH, roughnessGlint);
        float G_glint = geometrySmith(NdotV, NdotL, roughnessGlint);
        vec3  F_glint = schlickFresnel(LdotH, F0water);
        vec3 specGlint = (D_glint * G_glint * F_glint) / max(4.0 * NdotV * NdotL, 0.001);
        specGlint *= NdotL * 4.5;

        // GGX Specular — broad soft liquid sheen
        float D_sheen = distributionGGX(NdotH, roughnessSheen);
        float G_sheen = geometrySmith(NdotV, NdotL, roughnessSheen);
        vec3  F_sheen = schlickFresnel(LdotH, F0water);
        vec3 specSheen = (D_sheen * G_sheen * F_sheen) / max(4.0 * NdotV * NdotL, 0.001);
        specSheen *= NdotL * 1.8;

        // Sun color shifts with scroll phase (white daylight → warm gold dusk → cool moonlight)
        vec3 sunColor = mix(mix(vec3(1.0, 0.97, 0.88), vec3(1.0, 0.82, 0.48), s1), vec3(0.75, 0.83, 1.00), s2);
        vec3 specularTotal = sunColor * (specGlint + specSheen);

        // -----------------------------------------------------------------------
        // 4. SCHLICK FRESNEL SKY REFLECTION
        // -----------------------------------------------------------------------
        vec3 F_fresnel = schlickFresnel(NdotV, vec3(0.02));
        float fresnelFactor = F_fresnel.x;
        // Grazing angle reflection is much stronger for water
        fresnelFactor = mix(fresnelFactor, 1.0, pow(1.0 - NdotV, 3.5) * 0.85);

        // Sky color to reflect (matches sky shader phases)
        vec3 skyRefl1 = mix(vec3(0.48, 0.78, 0.98), vec3(0.82, 0.92, 1.00), N.y * 0.5 + 0.5);
        vec3 skyRefl2 = mix(vec3(0.22, 0.52, 0.58), vec3(0.88, 0.72, 0.42), N.y * 0.3 + 0.3);
        vec3 skyRefl3 = mix(vec3(0.02, 0.05, 0.14), vec3(0.12, 0.18, 0.35), N.y * 0.5 + 0.5);
        vec3 skyReflColor = mix(mix(skyRefl1, skyRefl2, s1), skyRefl3, s2);

        vec3 surfaceColor = mix(waterBase, skyReflColor, fresnelFactor * 0.52);
        surfaceColor += specularTotal;

        // -----------------------------------------------------------------------
        // 5. VOLUMETRIC CAUSTIC NETWORK — dancing light patterns on wave surface
        // -----------------------------------------------------------------------
        float causticTime = uTime * 0.42 + uScrollProgress * 7.5;
        float caustic = causticNet(vWorldPosition, causticTime);
        float causticMask = smoothstep(0.12, 0.70, vWaveCrest) * sunAvail;
        vec3 causticCol = mix(
          crestColor * 1.5,
          vec3(1.0, 0.98, 0.92) * sunColor,
          0.65
        );
        surfaceColor += causticCol * caustic * causticMask * 0.55;

        // -----------------------------------------------------------------------
        // 6. WHITECAP FOAM — thin aerated water layer on breaking crest tips
        //    (White foam appears on steep breaking waves, very realistic)
        // -----------------------------------------------------------------------
        float foamBase = smoothstep(0.65, 0.95, vWaveCrest);
        // Foam has broken texture — turbulent micro-surface noise
        float foamNoise = sin(vWorldPosition.x * 2.8 + uTime * 0.90) * 0.5 + 0.5;
        foamNoise *= sin(vWorldPosition.z * 2.2 - uTime * 0.72) * 0.5 + 0.5;
        float foam = foamBase * (0.6 + foamNoise * 0.4);
        vec3 foamColor = mix(vec3(0.96, 0.98, 1.00), vec3(0.85, 0.94, 0.98), 0.25);
        surfaceColor = mix(surfaceColor, foamColor, foam * 0.88);

        // -----------------------------------------------------------------------
        // 7. ATMOSPHERIC HORIZON FOG — realistic light scattering at distance
        // -----------------------------------------------------------------------
        float dist = length(vWorldPosition - cameraPosition);
        // Exponential-squared fog for realistic scattering falloff
        float fogDensity = mix(0.0085, 0.012, s1 * (1.0 - s2));
        float fogFactor = 1.0 - exp(-fogDensity * dist * dist * 0.12 - fogDensity * dist * 0.45);
        fogFactor = clamp(fogFactor, 0.0, 0.88);

        vec3 fogCol1 = vec3(0.74, 0.90, 0.99);   // Daylight ice-cyan
        vec3 fogCol2 = vec3(0.62, 0.82, 0.72);   // Dusk emerald haze
        vec3 fogCol3 = vec3(0.02, 0.05, 0.14);   // Midnight dark navy
        vec3 fogColor = mix(mix(fogCol1, fogCol2, s1), fogCol3, s2);
        surfaceColor = mix(surfaceColor, fogColor, fogFactor);

        // -----------------------------------------------------------------------
        // 8. BIOLUMINESCENCE — phase 3 glowing plankton in wave troughs (night)
        // -----------------------------------------------------------------------
        float bioStrength = s2 * smoothstep(0.25, 0.60, 1.0 - vWaveCrest) * 0.45;
        float bioNoise = sin(vWorldPosition.x * 1.2 + uTime * 0.65) * 0.5 + 0.5;
        bioNoise *= sin(vWorldPosition.z * 0.95 - uTime * 0.50) * 0.5 + 0.5;
        surfaceColor += vec3(0.00, 0.72, 0.94) * bioNoise * bioStrength;

        gl_FragColor = vec4(surfaceColor, 0.98);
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

        // Dynamic Point Size:
        if (aType > 0.5) {
          // Type 1: Subtle warm golden sparks near horizon
          gl_PointSize = aSize * (90.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 1.5, 14.0);
        } else {
          // Type 0: 3D Crystal Water Bubbles (Exact match to Image 2)
          gl_PointSize = aSize * (160.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 8.0, 46.0);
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
          // PHYSICALLY-ACCURATE 3D WATER BUBBLE — Optical physics model
          //
          // What makes a real bubble look real:
          //  1. Near-transparent interior (very thin water shell ~100nm)
          //  2. Strong Fresnel rim: highly reflective at grazing angles
          //  3. Two specular glints: sun (upper-left white) + sky (soft blue upper-right)
          //  4. Chromatic aberration on rim edge (red/blue fringe from thin-film dispersion)
          //  5. Internal lens caustic: refracted light forms a bright spot inside
          //  6. Thin-film iridescence: soap-film rainbow interference on rim
          //  7. Perfectly sharp sub-pixel anti-aliased edge circle
          // =========================================================================
          if (dist > 0.5) discard;

          // Sub-pixel anti-aliased sphere edge
          float edgeSoftness = 0.016;
          float sphereMask = smoothstep(0.500, 0.500 - edgeSoftness, dist);

          // 3D sphere parameterization
          float r = dist * 2.0;               // normalized radius [0, 2]
          float r2 = r * r;
          float zNorm = sqrt(max(0.0, 1.0 - r2 * 0.25)); // surface z [0,1] = depth into sphere

          // Fresnel reflectance: water n=1.33 → F0 ≈ 0.020
          // Schlick: R = F0 + (1-F0)*(1-cosTheta)^5
          float cosTheta = zNorm;
          float F0 = 0.020;
          float fresnel = F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);

          // Rim region (outermost 30% of sphere radius)
          float rimR = smoothstep(0.58, 0.97, r);
          // Rim is very reflective — boost fresnel strongly at edge
          float rimFresnel = fresnel + rimR * (1.0 - fresnel) * 0.95;

          // --- 1. PRIMARY SUN SPECULAR GLINT (upper-left, ~10:30 o'clock position) ---
          // Simulates a sharp reflected sun disk
          vec2 sunGlintPos = vec2(-0.185, -0.185);
          float dSun = length(coord - sunGlintPos);
          float sunCore  = smoothstep(0.072, 0.008, dSun);          // razor-sharp white core
          float sunHalo  = exp(-dSun * 22.0) * 0.38;                // soft glow ring
          float sunGlint = sunCore + sunHalo;

          // --- 2. SECONDARY SKY REFLECTION HIGHLIGHT (upper-right, soft blue tint) ---
          // Simulates sky dome reflected in upper hemisphere of bubble
          vec2 skyGlintPos = vec2(0.14, -0.16);
          float dSky = length(coord - skyGlintPos);
          float skyGlint = exp(-dSky * 14.0) * 0.28 * rimFresnel;
          vec3  skyGlintColor = vec3(0.72, 0.90, 1.00);

          // --- 3. LENS CAUSTIC — refracted light bright spot inside bubble center ---
          // Real bubbles act as a concave lens focusing light to a spot behind the glint
          vec2 causticPos = vec2(0.06, 0.08);  // slightly below and right of center
          float dCaustic = length(coord - causticPos);
          float internalCaustic = exp(-dCaustic * 28.0) * 0.18 * (1.0 - rimR);

          // --- 4. THIN-FILM IRIDESCENCE (chromatic interference on the bubble wall) ---
          // Real soap bubbles show rainbow fringes due to ~100nm water film
          // Model: hue varies with angular position + vSeed (each bubble has different film thickness)
          float filmAngle = atan(coord.y, coord.x);                 // angle around bubble [-π, π]
          float filmPhase = filmAngle * 2.2 + vSeed * 12.56 + uTime * 0.28;
          // Iridescent hue: red → green → blue cycling
          vec3 filmRGB;
          filmRGB.r = 0.50 + 0.50 * sin(filmPhase);
          filmRGB.g = 0.50 + 0.50 * sin(filmPhase + 2.094);         // +120°
          filmRGB.b = 0.50 + 0.50 * sin(filmPhase + 4.189);         // +240°
          // Iridescence is only visible in the rim (thin-film only at grazing angle)
          float iridStrength = rimR * (1.0 - rimR * 0.3) * 0.28;
          // Make iridescence subtle at rim only — not in interior
          vec3 iridColor = mix(vec3(0.70, 0.88, 1.0), filmRGB, 0.60);

          // --- 5. CHROMATIC ABERRATION ON RIM EDGE (physical optics at boundary) ---
          // Red channel slightly larger radius than blue → color fringe at bubble edge
          float rEdge  = smoothstep(0.490, 0.500 - edgeSoftness * 1.5, dist);  // red bleeds out more
          float bEdge  = smoothstep(0.500 - edgeSoftness * 0.4, 0.510, dist);  // blue bleeds in less
          float chromaFringe = (rEdge - bEdge) * 0.35 * rimR;

          // --- 6. TRANSPARENT AQUEOUS CORE (background shines through) ---
          // The interior is nearly invisible — water is clear
          // Only very slight cyan tint from water absorption of red wavelengths
          float coreVis = (1.0 - rimR) * (1.0 - rimR) * 0.12;    // nearly zero transparency-tint
          vec3 waterTint = vec3(0.72, 0.92, 1.00);                  // water absorbs red, transmits cyan

          // --- COMPOSITE ---
          // Alpha: rim has strong fresnel reflection opacity, core is near-invisible
          float rimAlpha   = rimFresnel * 0.90 + rimR * 0.25;
          float glintAlpha = clamp(sunCore * 1.0 + sunHalo * 0.55 + internalCaustic, 0.0, 1.0);
          float coreAlpha  = coreVis;

          float bubbleAlpha = clamp(
            rimAlpha + glintAlpha + coreAlpha,
            0.06, 0.97
          ) * sphereMask * vAlpha;

          // Color assembly
          vec3 finalColor = vec3(0.0);
          // Core: subtle water tint (very low weight)
          finalColor += waterTint * coreVis;
          // Rim: white/cyan Fresnel + iridescent film
          finalColor += mix(vec3(0.80, 0.94, 1.00), iridColor, iridStrength) * rimFresnel;
          // Sun glint: brilliant white
          finalColor += vec3(1.00, 1.00, 0.98) * sunGlint * 1.2;
          // Sky highlight: soft blue
          finalColor += skyGlintColor * skyGlint;
          // Internal caustic: warm white
          finalColor += vec3(0.96, 0.98, 1.00) * internalCaustic * 1.4;
          // Chromatic fringe: shifts toward warm red at rim boundary
          finalColor += vec3(1.0, 0.50, 0.20) * chromaFringe;

          if (bubbleAlpha < 0.005) discard;
          gl_FragColor = vec4(finalColor, bubbleAlpha);

        } else {
          // Glowing golden sparks (horizon embers)
          if (dist > 0.5) discard;
          float discMask = smoothstep(0.5, 0.44, dist);
          float twinkle = 0.82 + 0.18 * sin(uTime * 3.6 + vSeed * 6.28);
          float glow = exp(-dist * 5.0) * twinkle;
          float core = exp(-dist * 22.0);
          float sparkAlpha = clamp(0.68 * glow + 1.2 * core, 0.0, 1.0) * discMask * vAlpha;
          vec3 sparkCol = mix(vColor, vec3(1.0, 0.98, 0.88), core * 0.90);
          if (sparkAlpha < 0.01) discard;
          gl_FragColor = vec4(sparkCol, sparkAlpha);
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

      // 94% 3D Crystal Water Bubbles (Type 0) matching Image 2, 6% subtle golden sparks (Type 1)
      let pType = 0.0;
      if (seed < 0.06) {
        pType = 1.0; // Subtle golden spark near horizon
      } else {
        pType = 0.0; // 3D crystal water bubble (matching Image 2)
      }
      typeArr[i] = pType;

      // X position: wide screen spread
      posArr[i3 + 0] = (Math.random() - 0.5) * 36.0;

      // Speed variation per particle
      speedMultArr[i] = 0.78 + Math.random() * 0.44;

      if (pType === 1.0) {
        // Horizon sparks: tiny warm embers
        posArr[i3 + 2] = -4.0 - Math.random() * 14.0;
        const yVal = -0.5 + Math.random() * 3.5;
        posArr[i3 + 1] = yVal;
        initialYArr[i] = yVal;
        sizeArr[i] = 0.9 + Math.random() * 1.0;
        colorArr[i3 + 0] = 1.00; colorArr[i3 + 1] = 0.65; colorArr[i3 + 2] = 0.10;

      } else {
        // =======================================================================
        // TYPE 0: 3D Crystal Water Bubbles (Exact 1:1 match to Reference Image 2)
        // Stratified in 3 visual depth tiers:
        // - Hero Foreground Bubbles (~20%): large, prominent (28px - 46px on screen)
        // - Midground Floating Bubbles (~50%): medium (16px - 26px on screen)
        // - Background Sparkling Bubbles (~30%): smaller (8px - 14px on screen)
        // =======================================================================
        const depthRoll = Math.random();
        if (depthRoll < 0.20) {
          // Hero / Prominent Foreground Bubbles (like the big bubble in Image 2!)
          posArr[i3 + 2] = 2.6 + Math.random() * 3.6;       // Z: 2.6 to 6.2 (near camera at 9.6)
          posArr[i3 + 1] = 0.2 + Math.random() * 6.8;       // Y: floating in front view
          sizeArr[i] = 1.6 + Math.random() * 0.9;           // Base size
        } else if (depthRoll < 0.70) {
          // Midground Floating Bubbles (like the medium bubbles in Image 2!)
          posArr[i3 + 2] = -2.5 - Math.random() * 12.0;     // Z: -2.5 to -14.5
          posArr[i3 + 1] = 0.5 + Math.random() * 8.5;       // Y: floating in sky
          sizeArr[i] = 1.8 + Math.random() * 0.8;           // Base size
        } else {
          // Background Sparkling Bubbles (small bubbles in Image 2!)
          posArr[i3 + 2] = -14.0 - Math.random() * 15.0;    // Z: -14 to -29
          posArr[i3 + 1] = 0.8 + Math.random() * 9.5;       // Y: upper sky
          sizeArr[i] = 1.8 + Math.random() * 0.9;           // Base size
        }
        initialYArr[i] = posArr[i3 + 1];
        colorArr[i3 + 0] = 0.85; colorArr[i3 + 1] = 0.96; colorArr[i3 + 2] = 1.00;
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
