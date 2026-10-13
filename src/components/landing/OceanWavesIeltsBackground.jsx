/**
 * components/landing/OceanWavesIeltsBackground.jsx
 * High-Definition Continuous Ocean Waves with Anti-Gravity Upward-Drifting Particles.
 *
 * Liquid Glass Jewel Ocean Visuals:
 * 1. Volumetric Liquid Glass Ocean Base:
 *    • Natural, organic Gerstner wave swells with physical trochoidal displacement.
 *    • Jewel Liquid Glass Palette: Deep crystalline sapphire-indigo troughs (#081a32),
 *      luminous translucent emerald-teal crystal body (#0c6278), electric turquoise-cyan
 *      subsurface scattering at crests (#2de0d4), and brilliant diamond-white specular glints.
 *    • ZERO yellow / gold / sand tones across the water, crests, and horizon.
 *    • ZERO sun disc, sun glare, or blinding solar flares — soft, serene celestial daylight atmosphere.
 * 2. Seamless Atmospheric Horizon:
 *    • Ocean plane dissolves smoothly into soft pearl-cyan atmospheric mist without any hard line or yellow bar.
 * 3. Primary Particles: 3D Refractive Crystal Water Bubbles & Soft Ethereal Bokeh Orbs:
 *    • Pure translucent aqueous spheres with crisp Fresnel rims and micro-caustics.
 *    • Floating weightlessly upward in anti-gravity motion.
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
    // 1. Scene, Camera & Far Atmospheric Fog
    //    Cinematic vantage looking across rolling ocean swells toward horizon.
    // -------------------------------------------------------------------------
    const scene = new THREE.Scene();
    
    // Clean, serene, cool sky-pearl mist — zero grey, zero yellow
    const initialFog = new THREE.Color(0xa0d4f0);
    scene.fog = new THREE.FogExp2(initialFog, 0.0016);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      220
    );
    // Expansive liquid glass perspective looking naturally across the rolling surface toward horizon
    camera.position.set(0, 2.0, 9.2);
    camera.lookAt(0, 0.1, -30.0);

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
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(initialFog, 1.0);
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('WebGL initialization failed for OceanWaves background:', err);
      return;
    }

    // -------------------------------------------------------------------------
    // 3. Ethereal Sky & Atmospheric Backdrop Shader (Clean Celestial Atmosphere, NO SUN)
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
      uniform float uScrollVelocity;
      uniform float uCloudAnimX;
      uniform float uCirrusAnimX;
      uniform vec2 uMoonUV;
      uniform float uMoonIntensity;
      uniform float uMoonRadius;
      varying vec2 vUv;
      varying vec3 vWorldPosition;

      // Fast, high-quality pseudo-random hash
      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      // Smooth 2D value noise with quintic Hermite interpolation (C2 continuous for organic derivatives)
      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

        float a = hash21(i + vec2(0.0, 0.0));
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));

        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      const mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);

      // 5-Octave Fractal Brownian Motion for intricate billow micro-details
      float fbm(vec2 p) {
        float f = 0.0;
        f += 0.5000 * noise2D(p); p = rot * p * 2.02;
        f += 0.2500 * noise2D(p); p = rot * p * 2.03;
        f += 0.1250 * noise2D(p); p = rot * p * 2.01;
        f += 0.0625 * noise2D(p); p = rot * p * 2.04;
        f += 0.03125 * noise2D(p);
        return f;
      }

      // Dual domain-warped cloud billow generator (organic cauliflower lobes and turbulence)
      float getCloudShape(vec2 p) {
        vec2 q = vec2(fbm(p + vec2(0.0, 0.0)), fbm(p + vec2(5.2, 1.3)));
        vec2 r = vec2(fbm(p + 1.35 * q + vec2(1.7, 9.2)), fbm(p + 1.35 * q + vec2(8.3, 2.8)));
        return fbm(p + 0.55 * r);
      }

      void main() {
        float y = clamp(vUv.y, 0.0, 1.0);
        float s1 = smoothstep(0.0, 0.48, uScrollProgress);
        float s2 = smoothstep(0.42, 0.90, uScrollProgress);

        // Normalized elevation across visible sky above ocean waterline (~0.44 to 1.0)
        float skyElevation = clamp((y - 0.42) / 0.58, 0.0, 1.0);

        // =======================================================================
        // 1. CELESTIAL TWILIGHT PALETTE (RICH, SLIGHTLY DARKER CELESTIAL TONES, ZERO MUD)
        //    Phase 1: Pure Celestial Azure & Pearl Cyan Daylight
        //    Phase 2: Rich Tropical Emerald & Seafoam Mint Twilight
        //    Phase 3: Deep Celestial Sapphire-Emerald Twilight (Dramatic backdrop for realistic Moon)
        // =======================================================================

        // --- Phase 1: Pure Celestial Crystal Daylight ---
        vec3 zenith1 = vec3(0.06, 0.26, 0.60);  // Rich celestial sapphire
        vec3 midSky1 = vec3(0.18, 0.52, 0.82);  // Brilliant sky azure
        vec3 horiz1  = vec3(0.58, 0.82, 0.92);  // Clean pearl-cyan light mist
        vec3 sky1 = mix(horiz1, mix(midSky1, zenith1, pow(skyElevation, 1.15)), pow(skyElevation, 0.68));

        // --- Phase 2: Rich Emerald-Teal Atmosphere ---
        vec3 zenith2 = vec3(0.05, 0.24, 0.30);  // Rich jewel teal-emerald twilight
        vec3 midSky2 = vec3(0.14, 0.44, 0.45);  // Deep seafoam
        vec3 horiz2  = vec3(0.42, 0.72, 0.70);  // Fresh seafoam pearl mist
        vec3 sky2 = mix(horiz2, mix(midSky2, zenith2, pow(skyElevation, 1.15)), pow(skyElevation, 0.65));

        // --- Phase 3: Deep Celestial Sapphire-Emerald Twilight (Moonlit Sky) ---
        vec3 zenith3 = vec3(0.03, 0.14, 0.22);  // Rich, deep celestial sapphire-emerald (not black, ~18% brightness)
        vec3 midSky3 = vec3(0.08, 0.30, 0.36);  // Deep jewel teal-emerald
        vec3 horiz3  = vec3(0.25, 0.52, 0.52);  // Serene seafoam-slate mist
        vec3 sky3 = mix(horiz3, mix(midSky3, zenith3, pow(skyElevation, 1.15)), pow(skyElevation, 0.62));

        // Base atmospheric sky blend across scroll
        vec3 skyColor = mix(mix(sky1, sky2, s1), sky3, s2);

        // Radiant Celestial Emerald & Turquoise Aurora borealis ribbons
        float auroraEnv = smoothstep(0.35, 0.92, skyElevation) * smoothstep(1.0, 0.68, skyElevation) * s2;
        float aw1 = sin(vUv.x * 6.5 + uTime * 0.32 + 1.2) * 0.5 + 0.5;
        float aw2 = sin(vUv.x * 3.8 - uTime * 0.18) * 0.5 + 0.5;
        vec3 auroraCol = mix(vec3(0.18, 0.96, 0.65), vec3(0.20, 0.88, 0.96), aw1 * aw2); // Vibrant emerald-mint & cyan
        skyColor += auroraCol * auroraEnv * (aw1 * 0.42 + 0.18) * 0.45;

        // =======================================================================
        // 2. INFINITE CONTINUOUS VOLUMETRIC CLOUDS
        //    - Idle / No scroll: continuously drifts LEFT across the sky infinitely
        //    - Scroll DOWN: continuously flows RIGHT across the sky infinitely
        //    - Scroll UP: continuously surges LEFT across the sky infinitely
        //    - Never stops, never resets, never jerks between wheel ticks!
        // =======================================================================
        // In sampled space p.x = vUv.x * Scale + uCloudAnimX:
        // Increasing uCloudAnimX moves features LEFT (vUv.x decreases).
        // Decreasing uCloudAnimX moves features RIGHT (vUv.x increases).

        // Vertical parallax offset from scroll
        float animY = skyElevation * 2.15 - (uScrollProgress * 0.12 + uScrollVelocity * 0.03);

        // Cumulus sampling coordinates: uCloudAnimX is smoothly, infinitely integrated in JS
        vec2 p = vec2(vUv.x * 3.3 + uCloudAnimX, animY);

        // Elevation envelope: Lifting condensation base with majestic billowy crowns
        float baseCondensation = smoothstep(0.02, 0.25, skyElevation);
        float upperThinning = smoothstep(1.0, 0.70, skyElevation);
        float altitudeProfile = baseCondensation * (0.68 + 0.32 * upperThinning);

        // Sample dual domain-warped organic cloud shape
        float rawNoise = getCloudShape(p);

        // Volumetric density mapping:
        // Deep core billows (bold, fluffy, opaque) + turbulent edge vapor wisps
        float coreDensity = smoothstep(0.38, 0.64, rawNoise);
        float edgeWisps = smoothstep(0.26, 0.40, rawNoise) * 0.40;
        float cloudDensity = clamp((coreDensity + edgeWisps) * altitudeProfile, 0.0, 1.0);

        // 3D Directional Lighting using finite-difference surface pseudo-normals:
        float eps = 0.032;
        float dX = getCloudShape(p + vec2(eps, 0.0)) - getCloudShape(p - vec2(eps, 0.0));
        float dY = getCloudShape(p + vec2(0.0, eps)) - getCloudShape(p - vec2(0.0, eps));
        vec3 cloudNormal = normalize(vec3(-dX * 4.2, -dY * 4.2, 0.58));

        // Lateral overhead celestial light vector (ZERO sun disc, pure directional light)
        vec3 celestialLightDir = normalize(vec3(-0.35, 0.78, 0.52));
        float nDotL = clamp(dot(cloudNormal, celestialLightDir), 0.0, 1.0);

        // Beer-Lambert multiple-scattering approximation:
        // Deep cloud interiors have rich volumetric self-shadowing (darker shaded bellies)
        float opticalThickness = coreDensity * 2.2;
        float beerAbsorption = exp(-opticalThickness * 0.75);

        // Combined 3D light factor: direct rim + soft ambient wrap
        float directLight = pow(nDotL, 0.90);
        float ambientSkyWrap = 0.50 + 0.50 * clamp(cloudNormal.y * 0.5 + 0.5, 0.0, 1.0);
        float lightFactor = mix(ambientSkyWrap * 0.72, directLight * 1.18 + 0.12, 0.64) * (0.45 + 0.55 * beerAbsorption);

        // Forward Mie scattering silver lining on cloud crests and billow rims
        float silverRim = pow(clamp(1.0 - abs(cloudDensity - 0.42) * 2.1, 0.0, 1.0), 2.4) * 0.38;

        // Tier 2: Secondary High-Altitude Cirrus Veil (moves 1.38x faster for deep 3D parallax)
        vec2 pCirrus = vec2(
          vUv.x * 4.6 + uCirrusAnimX,
          skyElevation * 2.5 - (uScrollProgress * 0.18 + uScrollVelocity * 0.05)
        );
        float cirrusNoise = fbm(pCirrus * 1.15 + vec2(fbm(pCirrus * 0.75), 0.0) * 0.35);
        float cirrusDensity = smoothstep(0.42, 0.72, cirrusNoise) * 0.32 * smoothstep(0.10, 0.65, skyElevation);

        // Lunar clearance: Clouds part gracefully around the celestial moon at night
        vec2 moonAspect = vec2(2.0, 1.0);
        float dMoon = length((vUv - uMoonUV) * moonAspect);
        float moonClearance = smoothstep(uMoonRadius * 1.2, uMoonRadius * 4.5, dMoon);
        cloudDensity *= mix(1.0, moonClearance, s2 * 0.70);

        // Total cloud coverage composite
        float totalCloud = clamp(cloudDensity + cirrusDensity * (1.0 - cloudDensity * 0.75), 0.0, 1.0);

        // Horizon Dissipation: clouds dissolve seamlessly into coastal sea mist above waterline
        float horizonDissolve = smoothstep(0.44, 0.58, y);
        float cloudAlpha = totalCloud * horizonDissolve;

        // --- Volumetric Cloud Color Palette (Pure Light with Sculpted Contours) ---
        // Phase 1 (Top): Radiant diamond-white tops, serene pearl sky-azure undersides
        vec3 cloudLit1   = vec3(1.00, 1.00, 1.00);  // Pure brilliant diamond white
        vec3 cloudBelly1 = vec3(0.70, 0.82, 0.94);  // Light, soft pearl sky azure
        vec3 cloudCol1   = mix(cloudBelly1, cloudLit1, lightFactor) + vec3(0.96, 0.98, 1.00) * silverRim;

        // Phase 2 (Mid - Luminous Seafoam / Mint Green Tint):
        vec3 cloudLit2   = vec3(0.96, 1.00, 0.96);  // Brilliant white with subtle mint sheen
        vec3 cloudBelly2 = vec3(0.48, 0.68, 0.66);  // Rich twilight seafoam belly (sculpted 3D volume)
        vec3 cloudCol2   = mix(cloudBelly2, cloudLit2, lightFactor) + vec3(0.72, 1.00, 0.90) * (silverRim * 1.35);

        // Phase 3 (Bottom - Moonlit Silver-Platinum Crests, Deep Seafoam Bellies):
        vec3 cloudLit3   = vec3(0.90, 0.95, 1.00);  // Moonlit silver-pearl crests
        vec3 cloudBelly3 = vec3(0.22, 0.38, 0.42);  // Deep twilight seafoam-slate belly (rich dimensional volume, ZERO black)
        vec3 cloudCol3   = mix(cloudBelly3, cloudLit3, lightFactor * 0.70 + 0.30)
                         + vec3(0.75, 0.95, 1.00) * (silverRim * 1.40);

        // Dynamic cloud color blended across scroll progress
        vec3 cloudColor = mix(mix(cloudCol1, cloudCol2, s1), cloudCol3, s2);

        // =======================================================================
        // 3. CELESTIAL CRYSTAL GLINTS IN SKY (Subtle, luminous diamond sparkles)
        // =======================================================================
        float starSeed3 = hash21(floor(vUv * 110.0));
        float stars3 = step(0.982, starSeed3) * pow(skyElevation, 1.3);
        float twinkle = 0.70 + 0.30 * sin(uTime * 2.8 + starSeed3 * 62.83);
        skyColor += vec3(0.95, 1.00, 0.98) * stars3 * twinkle * s2 * 0.35 * (1.0 - cloudAlpha * 0.85);

        // =======================================================================
        // 4. COMPOSITE PROMINENT CLOUDS OVER ATMOSPHERE
        // =======================================================================
        // Rich, high-contrast alpha blending: clouds are clearly and boldly visible!
        skyColor = mix(skyColor, cloudColor, cloudAlpha * 0.95);

        // =======================================================================
        // 5. PHOTOREALISTIC 3D CELESTIAL MOON
        //    Authentic Near-Side Maria Geography, Ray Craters, Lommel-Seeliger Shading
        // =======================================================================
        float moonRadius = uMoonRadius;
        float dMoonExact = length((vUv - uMoonUV) * moonAspect);
        float moonDisc = smoothstep(moonRadius + 0.0009, moonRadius - 0.0009, dMoonExact);

        // Normalized 2D coordinates on the moon disc [-1, 1]
        vec2 mCoord = (vUv - uMoonUV) * moonAspect / moonRadius;
        float mDistSq = dot(mCoord, mCoord);

        // 3D Spherical depth: strictly clamped to [0, 1] on the disc (100% NaN-safe)
        float mZ = sqrt(max(0.0, 1.0 - min(1.0, mDistSq)));

        // Authentic Near-Side Lunar Maria (Basaltic Seas) Basins:
        // Mare Imbrium (northwest circular impact basin)
        float dImbrium = length(mCoord - vec2(-0.24, 0.28));
        // Mare Serenitatis (northeast circular sea)
        float dSerenitatis = length(mCoord - vec2(0.18, 0.26));
        // Mare Tranquillitatis (connected east-central sea)
        float dTranquil = length(mCoord - vec2(0.30, 0.06));
        // Mare Crisium (isolated oval dark sea near eastern limb)
        float dCrisium = length((mCoord - vec2(0.58, 0.20)) * vec2(1.25, 0.95));
        // Oceanus Procellarum (vast shelf across western limb)
        float dProcellarum = length((mCoord - vec2(-0.46, 0.12)) * vec2(0.90, 1.35));
        // Mare Nubium (southwestern basin)
        float dNubium = length(mCoord - vec2(-0.18, -0.30));
        // Mare Humorum (smaller circular sea southwest)
        float dHumorum = length(mCoord - vec2(-0.44, -0.28));
        // Mare Fecunditatis & Nectaris (southeast seas)
        float dFecund = length(mCoord - vec2(0.44, -0.12));
        float dNectaris = length(mCoord - vec2(0.24, -0.28));

        // Geological shoreline perturbation with multi-octave domain warping
        float mGeoWarp = (noise2D(mCoord * 4.8) - 0.5) * 0.14 + (noise2D(mCoord * 10.5) - 0.5) * 0.06;

        float maria = 0.0;
        maria = max(maria, smoothstep(0.28, 0.10, dImbrium + mGeoWarp));
        maria = max(maria, smoothstep(0.20, 0.08, dSerenitatis + mGeoWarp));
        maria = max(maria, smoothstep(0.22, 0.07, dTranquil + mGeoWarp));
        maria = max(maria, smoothstep(0.12, 0.04, dCrisium + mGeoWarp));
        maria = max(maria, smoothstep(0.36, 0.14, dProcellarum + mGeoWarp));
        maria = max(maria, smoothstep(0.20, 0.08, dNubium + mGeoWarp));
        maria = max(maria, smoothstep(0.13, 0.05, dHumorum + mGeoWarp));
        maria = max(maria, smoothstep(0.18, 0.07, dFecund + mGeoWarp));
        maria = max(maria, smoothstep(0.12, 0.04, dNectaris + mGeoWarp));

        // Southern highlands are shielded from ancient lava flows
        float southernHighlands = smoothstep(-0.20, -0.52, mCoord.y);
        maria *= (1.0 - southernHighlands * 0.88);

        // Basaltic lava flow variation within the maria
        float basaltFlow = fbm(mCoord * 6.5 + vec2(3.1, 7.8));
        float mariaDensity = clamp(maria * (0.76 + 0.24 * basaltFlow), 0.0, 1.0);

        // Major Impact Craters with Ejecta Rays & Raised Rims:
        // 1. Tycho Crater (Southern hemisphere, prominent bright ray system)
        vec2 pTycho = vec2(-0.06, -0.60);
        float dTycho = length(mCoord - pTycho);
        float tychoRim = smoothstep(0.065, 0.040, dTycho) * smoothstep(0.020, 0.040, dTycho) * 1.8;
        float rayAngle = atan(mCoord.y - pTycho.y, mCoord.x - pTycho.x);
        float tychoRays = pow(abs(sin(rayAngle * 10.0 + cos(rayAngle * 5.0) * 1.4)), 6.0)
                        * exp(-dTycho * 1.7) * smoothstep(0.035, 0.18, dTycho) * 0.55;

        // 2. Copernicus Crater (In Oceanus Procellarum, brilliant ray halo)
        vec2 pCopernicus = vec2(-0.25, 0.12);
        float dCopernicus = length(mCoord - pCopernicus);
        float copernicusRim = smoothstep(0.048, 0.032, dCopernicus) * smoothstep(0.015, 0.032, dCopernicus) * 1.7;
        float copRayA = atan(mCoord.y - pCopernicus.y, mCoord.x - pCopernicus.x);
        float copernicusRays = pow(abs(sin(copRayA * 8.0 + sin(copRayA * 4.0) * 1.2)), 4.0)
                             * exp(-dCopernicus * 3.8) * smoothstep(0.02, 0.12, dCopernicus) * 0.42;

        // 3. Kepler Crater (West of Copernicus)
        vec2 pKepler = vec2(-0.46, 0.10);
        float dKepler = length(mCoord - pKepler);
        float keplerRim = smoothstep(0.032, 0.018, dKepler) * smoothstep(0.008, 0.018, dKepler) * 1.6;
        float keplerRays = exp(-dKepler * 5.2) * 0.35 * smoothstep(0.01, 0.08, dKepler);

        // 4. Aristarchus Plateau (Brightest feature on the Moon)
        vec2 pAristarchus = vec2(-0.50, 0.32);
        float dAristarchus = length(mCoord - pAristarchus);
        float aristarchusBright = smoothstep(0.038, 0.010, dAristarchus) * 0.75;

        // 5. Plato Crater (Dark basalt floor with bright rim in northern Imbrium)
        vec2 pPlato = vec2(-0.14, 0.54);
        float dPlato = length(mCoord - pPlato);
        float platoRim = smoothstep(0.042, 0.028, dPlato) * smoothstep(0.015, 0.028, dPlato) * 1.5;
        float platoFloor = smoothstep(0.028, 0.015, dPlato);

        // 6. Clavius Crater (Ancient giant impact basin in southern highlands)
        vec2 pClavius = vec2(-0.12, -0.74);
        float dClavius = length(mCoord - pClavius);
        float claviusRim = smoothstep(0.080, 0.055, dClavius) * smoothstep(0.030, 0.055, dClavius) * 1.4;
        float claviusFloor = smoothstep(0.055, 0.030, dClavius) * 0.35;

        // 7. Grimaldi Crater (Dark circular basin near western limb)
        vec2 pGrimaldi = vec2(-0.68, -0.10);
        float dGrimaldi = length(mCoord - pGrimaldi);
        float grimaldiFloor = smoothstep(0.050, 0.025, dGrimaldi) * 0.60;

        // 8. Stevinus Crater (Bright ray crater in southeastern highlands)
        vec2 pStevinus = vec2(0.48, -0.50);
        float dStevinus = length(mCoord - pStevinus);
        float stevinusRim = smoothstep(0.035, 0.020, dStevinus) * smoothstep(0.008, 0.020, dStevinus) * 1.5;
        float stevinusRays = exp(-dStevinus * 4.5) * 0.35 * smoothstep(0.01, 0.08, dStevinus);

        // Procedural Highland Crater Pitting (Multi-frequency circular depression noise)
        float cNoise1 = noise2D(mCoord * 12.0 + vec2(1.2, 3.4));
        float cNoise2 = noise2D(mCoord * 24.0 + vec2(5.6, 7.8));
        float cNoise3 = noise2D(mCoord * 48.0 + vec2(2.1, 9.5));
        float craterPits = (pow(cNoise1, 3.0) * 1.2 - 0.25) + (pow(cNoise2, 3.0) * 0.8 - 0.20) + (cNoise3 - 0.5) * 0.15;
        float craterField = craterPits * mix(0.35, 1.25, southernHighlands);

        // 3D Spherical Normal & Glancing Sun Illumination
        vec3 N_sphere = vec3(mCoord.x, mCoord.y, mZ);
        vec3 sunDir = normalize(vec3(0.20, 0.30, 0.92));

        // Normal perturbation: crater rims catch the glancing sun angle
        float totalRims = tychoRim + copernicusRim + keplerRim + platoRim + claviusRim + stevinusRim;
        vec3 N_lit = normalize(N_sphere + vec3((mCoord.x - pTycho.x) * totalRims * 0.15, (mCoord.y - pTycho.y) * totalRims * 0.15, 0.0));

        // Lommel-Seeliger scattering (physical regolith retroreflection law)
        float lunarNdotL = max(dot(N_lit, sunDir), 0.0);
        float lunarNdotV = max(mZ, 0.002);
        float lommel = lunarNdotL / (lunarNdotL + lunarNdotV + 0.04);
        float opposition = pow(max(0.0, dot(N_sphere, vec3(0.0, 0.0, 1.0))), 8.0) * 0.12;
        float lunarLighting = clamp(lommel * 1.65 + opposition, 0.0, 1.4);

        // Subtle limb softening at the very silhouette boundary
        float limbFactor = mix(0.82, 1.0, pow(mZ, 0.22));

        // Authentic Lunar Mineral Color Palette
        vec3 colHighlands = vec3(0.92, 0.93, 0.96); // Luminous silvery-pearl anorthosite crust
        vec3 colBasaltFe  = vec3(0.46, 0.48, 0.50); // Iron-rich basalt (Serenitatis, Imbrium)
        vec3 colBasaltTi  = vec3(0.42, 0.45, 0.49); // Titanium-rich basalt (Tranquillitatis, Crisium)
        vec3 colRays      = vec3(0.98, 0.99, 1.00); // Brilliant fresh impact ejecta

        vec3 mariaColor = mix(colBasaltFe, colBasaltTi, smoothstep(-0.2, 0.4, mCoord.x));
        vec3 surfaceAlbedo = mix(colHighlands, mariaColor, mariaDensity * 0.72);
        surfaceAlbedo = mix(surfaceAlbedo, colBasaltTi * 0.82, (platoFloor + grimaldiFloor) * 0.65);
        surfaceAlbedo = mix(surfaceAlbedo, colHighlands * 0.78, claviusFloor);

        float totalRays = tychoRays + copernicusRays + keplerRays + stevinusRays;
        float brightFeatures = tychoRim * 0.65 + copernicusRim * 0.55 + keplerRim * 0.50 + platoRim * 0.45 + claviusRim * 0.40 + stevinusRim * 0.50 + aristarchusBright;
        surfaceAlbedo = mix(surfaceAlbedo, colRays, clamp(totalRays * 0.65 + brightFeatures * 0.60, 0.0, 1.0));

        // Micro-regolith granularity
        float regolith = (noise2D(mCoord * 22.0) - 0.5) * 0.045 + (noise2D(mCoord * 48.0) - 0.5) * 0.025;
        surfaceAlbedo = clamp(surfaceAlbedo + craterField * 0.10 + regolith, 0.0, 1.0);

        // Final physically-lit lunar surface
        vec3 moonSurface = surfaceAlbedo * lunarLighting * limbFactor;

        // Restrained soft celestial glow outside disc (subtle ambient halo, NO massive artificial bloom)
        float coronaDist = max(0.0, dMoonExact - moonRadius);
        float innerCorona = exp(-coronaDist * 52.0) * 0.18;
        float outerCorona = exp(-coronaDist * 16.0) * 0.06;
        float moonCorona = innerCorona + outerCorona;
        vec3 coronaCol = vec3(0.70, 0.82, 0.95); // Restrained soft cool silver glow

        // Moon softly veiled when behind thick clouds
        float moonTransmittance = mix(1.0, 0.25, totalCloud * horizonDissolve);

        // Alpha-composite lunar disc over sky (solid body replaces sky, preserving crater detail without washing out)
        float discAlpha = moonDisc * moonTransmittance * uMoonIntensity;
        skyColor = mix(skyColor, moonSurface, discAlpha);
        skyColor += coronaCol * moonCorona * uMoonIntensity;

        // Optical crystal caustic shimmer dancing above horizon in daylight (pure cyan-white)
        float tCaustics = uTime * 0.22 + uScrollProgress * 3.2;
        float cr1 = sin(vUv.x * 6.5 + sin(vUv.y * 2.5 + tCaustics * 0.55) * 1.4 + tCaustics);
        float cr2 = cos(vUv.x * 10.0 - sin(vUv.y * 4.2 - tCaustics * 0.40) * 0.9 + tCaustics * 0.75);
        float caustics = pow(max(0.0, cr1 * 0.55 + cr2 * 0.45), 3.5) * 0.08;
        float causticMask = smoothstep(0.42, 0.56, y) * (1.0 - smoothstep(0.68, 0.95, y)) * (1.0 - s1 * 0.95);
        skyColor += vec3(0.35, 0.85, 0.98) * caustics * causticMask;

        gl_FragColor = vec4(skyColor, 1.0);
      }
    `;

    const skyBackdropGeo = new THREE.PlaneGeometry(320, 160);
    const isMobileDevice = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
    const skyBackdropUniforms = {
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
      uCloudAnimX: { value: 0 },
      uCirrusAnimX: { value: 0 },
      uMoonUV: { value: new THREE.Vector2(-0.06, 0.32) },
      uMoonIntensity: { value: 0.0 },
      uMoonRadius: { value: isMobileDevice ? 0.0365 : 0.0465 },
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
    skyBackdropMesh.position.set(0, -2.0, -145.0);
    scene.add(skyBackdropMesh);

    // -------------------------------------------------------------------------
    // 4. Volumetric Liquid Glass Ocean Shaders (Natural Gerstner Swells & Meniscus PBR)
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

      void main() {
        vUv = uv;
        vec3 p = position;

        // Unified physical time integration with smooth scroll coupling
        float scrollPhase = uScrollProgress * 8.0;
        float dynamicTime = uTime * 0.44 + scrollPhase;

        // Dynamic swell amplitude responsive to scroll
        float midPeak = sin(uScrollProgress * 3.14159265);
        float scrollBoost = clamp(uScrollVelocity * 0.45, 0.0, 0.35);
        float swellMult = (1.0 + midPeak * 0.18) * (1.0 + scrollBoost);

        // 6 Calibrated Deep-Water Ocean Swell Harmonics
        // Strictly adheres to Airy deep-water gravity dispersion (omega = sqrt(9.8 * k))
        // Steepness sum < 1.0 guarantees smooth rounded crests, zero self-intersection or spikes
        vec3 pDisp = p;
        float Bx = 0.0;
        float By = 0.0;
        float Bz = 0.0;
        float Tx = 0.0;
        float Ty = 0.0;
        float Tz = 0.0;

        // Harmonic 1: Primary deep ocean rolling swell (wavelength 54m, amplitude 0.60m)
        {
          vec2 dir = normalize(vec2(0.35, 0.94));
          float len = 54.0;
          float amp = 0.60 * swellMult;
          float steep = 0.20;
          float k = 6.2831853 / len;
          float w = sqrt(9.80665 * k);
          float phase = k * dot(dir, p.xz) - w * dynamicTime;
          float cosF = cos(phase);
          float sinF = sin(phase);
          pDisp.x -= dir.x * (steep * amp * sinF);
          pDisp.z -= dir.y * (steep * amp * sinF);
          pDisp.y += amp * cosF;
          float QA_cos = steep * amp * k * cosF;
          float A_sin  = amp * k * sinF;
          Bx -= dir.x * dir.x * QA_cos;
          Bz -= dir.x * dir.y * QA_cos;
          By -= dir.x * A_sin;
          Tx -= dir.x * dir.y * QA_cos;
          Tz -= dir.y * dir.y * QA_cos;
          Ty -= dir.y * A_sin;
        }

        // Harmonic 2: Opposing rolling cross-swell (wavelength 34m, amplitude 0.38m)
        {
          vec2 dir = normalize(vec2(-0.48, 0.88));
          float len = 34.0;
          float amp = 0.38 * swellMult;
          float steep = 0.17;
          float k = 6.2831853 / len;
          float w = sqrt(9.80665 * k);
          float phase = k * dot(dir, p.xz) - w * dynamicTime;
          float cosF = cos(phase);
          float sinF = sin(phase);
          pDisp.x -= dir.x * (steep * amp * sinF);
          pDisp.z -= dir.y * (steep * amp * sinF);
          pDisp.y += amp * cosF;
          float QA_cos = steep * amp * k * cosF;
          float A_sin  = amp * k * sinF;
          Bx -= dir.x * dir.x * QA_cos;
          Bz -= dir.x * dir.y * QA_cos;
          By -= dir.x * A_sin;
          Tx -= dir.x * dir.y * QA_cos;
          Tz -= dir.y * dir.y * QA_cos;
          Ty -= dir.y * A_sin;
        }

        // Harmonic 3: Transverse rolling crests (wavelength 20m, amplitude 0.24m)
        {
          vec2 dir = normalize(vec2(0.76, 0.65));
          float len = 20.0;
          float amp = 0.24;
          float steep = 0.14;
          float k = 6.2831853 / len;
          float w = sqrt(9.80665 * k);
          float phase = k * dot(dir, p.xz) - w * dynamicTime;
          float cosF = cos(phase);
          float sinF = sin(phase);
          pDisp.x -= dir.x * (steep * amp * sinF);
          pDisp.z -= dir.y * (steep * amp * sinF);
          pDisp.y += amp * cosF;
          float QA_cos = steep * amp * k * cosF;
          float A_sin  = amp * k * sinF;
          Bx -= dir.x * dir.x * QA_cos;
          Bz -= dir.x * dir.y * QA_cos;
          By -= dir.x * A_sin;
          Tx -= dir.x * dir.y * QA_cos;
          Tz -= dir.y * dir.y * QA_cos;
          Ty -= dir.y * A_sin;
        }

        // Harmonic 4: Opposing chop (wavelength 12m, amplitude 0.14m)
        {
          vec2 dir = normalize(vec2(-0.70, 0.71));
          float len = 12.0;
          float amp = 0.14;
          float steep = 0.10;
          float k = 6.2831853 / len;
          float w = sqrt(9.80665 * k);
          float phase = k * dot(dir, p.xz) - w * dynamicTime;
          float cosF = cos(phase);
          float sinF = sin(phase);
          pDisp.x -= dir.x * (steep * amp * sinF);
          pDisp.z -= dir.y * (steep * amp * sinF);
          pDisp.y += amp * cosF;
          float QA_cos = steep * amp * k * cosF;
          float A_sin  = amp * k * sinF;
          Bx -= dir.x * dir.x * QA_cos;
          Bz -= dir.x * dir.y * QA_cos;
          By -= dir.x * A_sin;
          Tx -= dir.x * dir.y * QA_cos;
          Tz -= dir.y * dir.y * QA_cos;
          Ty -= dir.y * A_sin;
        }

        // Harmonic 5: Gentle forward surface ripple (wavelength 6.5m, amplitude 0.08m)
        {
          vec2 dir = normalize(vec2(0.22, 0.98));
          float len = 6.5;
          float amp = 0.08;
          float steep = 0.06;
          float k = 6.2831853 / len;
          float w = sqrt(9.80665 * k);
          float phase = k * dot(dir, p.xz) - w * dynamicTime;
          float cosF = cos(phase);
          float sinF = sin(phase);
          pDisp.x -= dir.x * (steep * amp * sinF);
          pDisp.z -= dir.y * (steep * amp * sinF);
          pDisp.y += amp * cosF;
          float QA_cos = steep * amp * k * cosF;
          float A_sin  = amp * k * sinF;
          Bx -= dir.x * dir.x * QA_cos;
          Bz -= dir.x * dir.y * QA_cos;
          By -= dir.x * A_sin;
          Tx -= dir.x * dir.y * QA_cos;
          Tz -= dir.y * dir.y * QA_cos;
          Ty -= dir.y * A_sin;
        }

        // Harmonic 6: Diagonal texture wave (wavelength 3.5m, amplitude 0.04m)
        {
          vec2 dir = normalize(vec2(-0.88, 0.47));
          float len = 3.5;
          float amp = 0.04;
          float steep = 0.04;
          float k = 6.2831853 / len;
          float w = sqrt(9.80665 * k);
          float phase = k * dot(dir, p.xz) - w * dynamicTime;
          float cosF = cos(phase);
          float sinF = sin(phase);
          pDisp.x -= dir.x * (steep * amp * sinF);
          pDisp.z -= dir.y * (steep * amp * sinF);
          pDisp.y += amp * cosF;
          float QA_cos = steep * amp * k * cosF;
          float A_sin  = amp * k * sinF;
          Bx -= dir.x * dir.x * QA_cos;
          Bz -= dir.x * dir.y * QA_cos;
          By -= dir.x * A_sin;
          Tx -= dir.x * dir.y * QA_cos;
          Tz -= dir.y * dir.y * QA_cos;
          Ty -= dir.y * A_sin;
        }

        // Analytical Tangent (T) and Bitangent (B) Vectors
        vec3 B = vec3(1.0 + Bx, By, Bz);
        vec3 T = vec3(Tx, Ty, 1.0 + Tz);

        // Exact analytical mathematical normal
        vNormal = normalize(cross(T, B));

        vWaveHeight = pDisp.y;
        vWaveCrest = clamp(pDisp.y / (0.80 * swellMult + 0.01), 0.0, 1.0);
        vWorldPosition = (modelMatrix * vec4(pDisp, 1.0)).xyz;

        gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
      }
    `;

    const oceanFragmentShader = `
      uniform float uTime;
      uniform float uScrollProgress;
      uniform float uScrollVelocity;
      uniform vec3 uLightDirection;
      uniform vec3 uLightColor;
      uniform vec3 uMoonPosition;
      uniform float uMoonIntensity;
      uniform vec3 uMoonColor;
      uniform float uCelestialPhase;
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying float vWaveHeight;
      varying float vWaveCrest;

      // === Physically-Based Rendering Utilities ===

      // Schlick Fresnel approximation
      vec3 schlickFresnel(float cosTheta, vec3 F0) {
        return F0 + (vec3(1.0) - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
      }

      // GGX / Trowbridge-Reitz Normal Distribution Function
      float distributionGGX(float NdotH, float roughness) {
        float a = roughness * roughness;
        float a2 = a * a;
        float NdotH2 = NdotH * NdotH;
        float denom = (NdotH2 * (a2 - 1.0) + 1.0);
        return a2 / (3.14159265 * denom * denom + 0.0001);
      }

      // Smith GGX Geometry function (shadowing-masking)
      float geometrySmith(float NdotV, float NdotL, float roughness) {
        float r = roughness + 1.0;
        float k = (r * r) / 8.0;
        float gV = NdotV / (NdotV * (1.0 - k) + k);
        float gL = NdotL / (NdotL * (1.0 - k) + k);
        return gV * gL;
      }

      // Subsurface scattering through liquid wave volume
      float realSSS(vec3 V, vec3 N, vec3 Lback, float crestStrength) {
        float backDot = max(0.0, dot(V, -Lback));
        float forwDot = max(0.0, dot(N, Lback));
        float scatter = pow(backDot, 2.6) * (0.45 + forwDot * 0.40);
        return scatter * smoothstep(0.15, 0.85, crestStrength) * 0.95;
      }

      // High-definition caustic network for internal crystal refraction
      float causticNet(vec3 worldPos, float time) {
        float c1 = sin(worldPos.x * 0.65 + sin(worldPos.z * 0.50 + time * 0.65) * 2.5);
        float c2 = sin(worldPos.z * 0.55 + sin(worldPos.x * 0.42 + time * 0.48) * 2.3);
        float c3 = sin((worldPos.x + worldPos.z) * 0.36 + time * 0.40);
        float primary = pow(max(0.0, c1 * 0.42 + c2 * 0.38 + c3 * 0.20), 3.0);
        float d1 = sin(worldPos.x * 1.9 + time * 0.88 + worldPos.z * 1.3);
        float d2 = sin(worldPos.z * 2.2 - time * 0.74 + worldPos.x * 0.95);
        float secondary = pow(max(0.0, d1 * 0.5 + d2 * 0.5), 4.0) * 0.45;
        return primary + secondary;
      }

      void main() {
        // 1. High-Frequency Micro-Surface Normal Perturbation
        // Adds natural capillary ripples & water surface tension directly per-pixel
        vec2 rCoord = vWorldPosition.xz;
        float t1 = uTime * 1.25;
        float t2 = uTime * 1.65;
        float t3 = uTime * 2.20;
        vec2 r1Dir = vec2(0.82, 0.57);
        vec2 r2Dir = vec2(-0.58, 0.81);
        vec2 r3Dir = vec2(0.36, -0.93);

        float rPhase1 = dot(r1Dir, rCoord) * 3.8 - t1;
        float rPhase2 = dot(r2Dir, rCoord) * 6.8 - t2;
        float rPhase3 = dot(r3Dir, rCoord) * 11.5 - t3;

        vec2 microGrad = r1Dir * cos(rPhase1) * 0.024
                       + r2Dir * cos(rPhase2) * 0.017
                       + r3Dir * cos(rPhase3) * 0.009;

        vec3 N = normalize(vNormal + vec3(microGrad.x, 0.0, microGrad.y));
        vec3 V = normalize(cameraPosition - vWorldPosition);

        // Celestial light vectors
        vec3 L_sun = normalize(uLightDirection);
        vec3 H_sun = normalize(L_sun + V);
        float NdotL_sun = max(dot(N, L_sun), 0.001);
        float NdotH_sun = max(dot(N, H_sun), 0.0);
        float LdotH_sun = max(dot(L_sun, H_sun), 0.0);

        // Moon light vectors
        vec3 L_moon = normalize(uMoonPosition - vWorldPosition);
        vec3 H_moon = normalize(L_moon + V);
        float NdotL_moon = max(dot(N, L_moon), 0.001);
        float NdotH_moon = max(dot(N, H_moon), 0.0);
        float LdotH_moon = max(dot(L_moon, H_moon), 0.0);

        float NdotV = max(dot(N, V), 0.001);

        float s1 = smoothstep(0.0, 0.48, uScrollProgress);
        float s2 = smoothstep(0.42, 0.90, uScrollProgress);

        // =======================================================================
        // RICH JEWEL EMERALD & SEAFOAM CRYSTAL WATER PALETTE
        // ZERO PITCH BLACK, ZERO PURPLE MUD, VIVID GREEN WAVE CRESTS
        // =======================================================================

        // 1. Trough depths: Translucent jewel turquoise-teal & rich emerald glass
        vec3 deep1 = vec3(0.04, 0.24, 0.38);   // Crystalline turquoise-cyan depth
        vec3 deep2 = vec3(0.05, 0.28, 0.28);   // Rich emerald-teal glass
        vec3 deep3 = vec3(0.04, 0.24, 0.26);   // Deep jewel emerald-aquamarine depth

        // 2. Mid body: Optical translucent emerald-teal crystal & radiant mint
        vec3 mid1 = vec3(0.10, 0.54, 0.64);    // Luminous jewel teal-cyan glass
        vec3 mid2 = vec3(0.16, 0.68, 0.58);    // Vibrant emerald-mint sea glass
        vec3 mid3 = vec3(0.14, 0.62, 0.58);    // Luminous crystal seafoam-aquamarine

        // 3. SSS Crest translucency: Electric turquoise sea-glass & radiant seafoam green
        vec3 sss1 = vec3(0.28, 0.92, 0.86);    // Electric turquoise-cyan crystal
        vec3 sss2 = vec3(0.38, 0.98, 0.75);    // Vibrant radiant seafoam-emerald green
        vec3 sss3 = vec3(0.42, 1.00, 0.82);    // Luminous glowing mint-emerald crest

        vec3 deepWater  = mix(mix(deep1, deep2, s1), deep3, s2);
        vec3 midWater   = mix(mix(mid1,  mid2,  s1), mid3,  s2);
        vec3 crestColor = mix(mix(sss1,  sss2,  s1), sss3,  s2);

        // Water base elevation gradient
        float heightFactor = smoothstep(-0.65, 0.65, vWaveHeight);
        vec3 waterBase = mix(deepWater, midWater, heightFactor);

        // 2. SUBSURFACE SCATTERING — Light penetrating wave crests
        vec3 backLightDir = normalize(vec3(
          mix(mix(12.0, 0.0, s1), -8.0, s2),
          mix(mix(18.0, 10.0, s1), 4.0, s2),
          -18.0
        ) - vWorldPosition);
        float sssStrength = realSSS(V, N, backLightDir, vWaveCrest);
        float lightAvail = 1.0;
        waterBase = mix(waterBase, crestColor, sssStrength * 0.58 * lightAvail);

        // 3. IRIDESCENT CHROMATIC DISPERSION (Liquid Glass Meniscus Refraction)
        float dispAngle = dot(N, vec3(0.707, 0.0, 0.707));
        vec3 fringeMint      = vec3(0.30, 0.98, 0.75); // Vibrant seafoam mint
        vec3 fringeCyan      = vec3(0.25, 0.90, 0.98); // Bright cyan
        vec3 fringeTurquoise = vec3(0.20, 0.95, 0.85); // Electric teal

        vec3 activeFringe = mix(mix(mix(fringeTurquoise, fringeCyan, dispAngle * 0.5 + 0.5), fringeCyan, s1), fringeMint, s2);
        float crestHighlight = smoothstep(0.55, 0.95, vWaveCrest);
        waterBase += activeFringe * crestHighlight * 0.28;

        // 4. CELESTIAL SPECULAR (Razor-Sharp Diamond Crystal Glints + Liquid Sheen)
        vec3 F0water = vec3(0.045); // Optical glass refractive index n ≈ 1.52 -> F0 ≈ 0.043

        float D_sunGlint = distributionGGX(NdotH_sun, 0.065);
        float G_sunGlint = geometrySmith(NdotV, NdotL_sun, 0.065);
        vec3  F_sunGlint = schlickFresnel(LdotH_sun, F0water);
        vec3 specSunGlint = (D_sunGlint * G_sunGlint * F_sunGlint) / max(4.0 * NdotV * NdotL_sun, 0.001);

        float D_sunSheen = distributionGGX(NdotH_sun, 0.28);
        float G_sunSheen = geometrySmith(NdotV, NdotL_sun, 0.28);
        vec3  F_sunSheen = schlickFresnel(LdotH_sun, F0water);
        vec3 specSunSheen = (D_sunSheen * G_sunSheen * F_sunSheen) / max(4.0 * NdotV * NdotL_sun, 0.001);

        vec3 specColor = vec3(0.96, 0.98, 1.0); // Pure diamond crystal white
        vec3 sunSpecTotal = (specColor * specSunGlint * 1.9 + uLightColor * specSunSheen * 0.75) * NdotL_sun;

        // Moon Specular (Silver-Pearl Glistening Moonpath across Waves)
        float D_moonGlint = distributionGGX(NdotH_moon, 0.075);
        float G_moonGlint = geometrySmith(NdotV, NdotL_moon, 0.075);
        vec3  F_moonGlint = schlickFresnel(LdotH_moon, F0water);
        vec3 specMoonGlint = (D_moonGlint * G_moonGlint * F_moonGlint) / max(4.0 * NdotV * NdotL_moon, 0.001);

        float D_moonSheen = distributionGGX(NdotH_moon, 0.35);
        float G_moonSheen = geometrySmith(NdotV, NdotL_moon, 0.35);
        vec3  F_moonSheen = schlickFresnel(LdotH_moon, F0water);
        vec3 specMoonSheen = (D_moonSheen * G_moonSheen * F_moonSheen) / max(4.0 * NdotV * NdotL_moon, 0.001);

        vec3 moonSpecTotal = (uMoonColor * specMoonGlint * 1.7 + vec3(0.85, 0.94, 1.0) * specMoonSheen * 0.75) * NdotL_moon * uMoonIntensity;

        // 5. FRESNEL SKY REFLECTION
        vec3 F_fresnel = schlickFresnel(NdotV, F0water);
        float fresnelFactor = F_fresnel.x;
        fresnelFactor = mix(fresnelFactor, 0.48, pow(1.0 - NdotV, 4.0) * 0.60);

        vec3 skyRefl1 = mix(vec3(0.12, 0.38, 0.62), vec3(0.58, 0.82, 0.92), N.y * 0.5 + 0.5);
        vec3 skyRefl2 = mix(vec3(0.12, 0.42, 0.45), vec3(0.52, 0.82, 0.80), N.y * 0.5 + 0.5);
        vec3 skyRefl3 = mix(vec3(0.10, 0.35, 0.42), vec3(0.40, 0.75, 0.76), N.y * 0.5 + 0.5);
        vec3 skyReflColor = mix(mix(skyRefl1, skyRefl2, s1), skyRefl3, s2);

        vec3 surfaceColor = mix(waterBase, skyReflColor, fresnelFactor * 0.42);
        surfaceColor += sunSpecTotal + moonSpecTotal;

        // 6. CAUSTIC NETWORK (Liquid Crystal Refraction Shimmer in Electric Cyan)
        float causticTime = uTime * 0.35 + uScrollProgress * 5.0;
        float caustic = causticNet(vWorldPosition, causticTime);
        float causticMask = smoothstep(0.15, 0.65, vWaveCrest) * lightAvail;
        vec3 causticCol = mix(crestColor * 1.10, vec3(0.25, 0.88, 0.98), 0.50);
        surfaceColor += causticCol * caustic * causticMask * 0.18;

        // 7. DEPTH-BASED 3D SHADING (Luminous, never muddy or pitch black)
        float troughDepth = smoothstep(0.20, -0.40, vWaveHeight);
        surfaceColor = mix(surfaceColor, surfaceColor * 0.82, troughDepth * 0.25);
        float ao = 1.0 - troughDepth * 0.10;
        surfaceColor *= ao;

        // 8. WHITECAP FOAM (Subtle, crystal-pearl sea froth)
        float foamBase = smoothstep(0.85, 1.05, vWaveCrest);
        float foamNoise1 = sin(vWorldPosition.x * 4.2 + uTime * 1.10) * 0.5 + 0.5;
        foamNoise1 *= sin(vWorldPosition.z * 3.4 - uTime * 0.86) * 0.5 + 0.5;
        float foamNoise2 = sin(vWorldPosition.x * 9.5 - uTime * 0.64 + vWorldPosition.z * 6.2) * 0.5 + 0.5;
        float foam = foamBase * (0.45 + foamNoise1 * 0.35 + foamNoise2 * 0.20);
        vec3 foamColor = mix(vec3(0.92, 0.96, 1.00), vec3(0.98, 0.99, 1.00), 0.30);
        surfaceColor = mix(surfaceColor, foamColor, foam * 0.25);

        // 9. SEAMLESS HORIZON DISSOLUTION & ATMOSPHERIC FOG
        float dist = length(vWorldPosition - cameraPosition);
        vec3 skyHorizonCol = mix(
          mix(vec3(0.58, 0.82, 0.92), vec3(0.42, 0.72, 0.70), s1),
          vec3(0.25, 0.52, 0.52),
          s2
        );
        float horizonBlend = smoothstep(55.0, 145.0, dist);
        surfaceColor = mix(surfaceColor, skyHorizonCol, horizonBlend);

        // 10. LUMINOUS SEAFOAM & MINT-GREEN WATER GLOW
        float bioStrength = s2 * smoothstep(0.25, 0.70, 1.0 - vWaveCrest) * 0.35;
        float bioNoise1 = sin(vWorldPosition.x * 1.4 + uTime * 0.68) * 0.5 + 0.5;
        bioNoise1 *= sin(vWorldPosition.z * 1.1 - uTime * 0.52) * 0.5 + 0.5;
        float bioNoise2 = sin(vWorldPosition.x * 3.4 - uTime * 0.40 + vWorldPosition.z * 2.8) * 0.5 + 0.5;
        surfaceColor += vec3(0.35, 1.00, 0.80) * bioNoise1 * bioNoise2 * bioStrength;

        // 11. TONAL HARMONY & CONTRAST CALIBRATION
        float lum = dot(surfaceColor, vec3(0.2126, 0.7152, 0.0722));
        surfaceColor = clamp(vec3(lum) + (surfaceColor - vec3(lum)) * 1.12, 0.0, 1.0);

        gl_FragColor = vec4(surfaceColor, 0.98);
      }
    `;

    // -------------------------------------------------------------------------
    // 5. Ocean Surface Mesh (Expansive Vertex Grid)
    // -------------------------------------------------------------------------
    const oceanGeo = new THREE.PlaneGeometry(280, 200, 340, 340);
    oceanGeo.rotateX(-Math.PI * 0.5);

    const oceanUniforms = {
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
      uLightDirection: { value: new THREE.Vector3(6.0, 24.0, -14.0).normalize() },
      uLightColor: { value: new THREE.Vector3(0.85, 0.94, 1.0) },
      uMoonPosition: { value: new THREE.Vector3(-12.0, -10.0, -20.0) },
      uMoonIntensity: { value: 0.0 },
      uMoonColor: { value: new THREE.Vector3(0.85, 0.94, 1.0) },
      uCelestialPhase: { value: 0.0 },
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
    // Positioned across field of view for natural horizon perspective
    oceanMesh.position.set(0, -1.0, -35.0);
    scene.add(oceanMesh);

    // -------------------------------------------------------------------------
    // 6. High-Visibility 3D Refractive Droplets & Bokeh Particle System
    //    Rendered in front of the wave mesh, behind UI DOM layer.
    // -------------------------------------------------------------------------
    const particleVertexShader = `
      uniform float uTime;
      uniform float uParticleYOffset;
      uniform float uScrollProgress;
      uniform float uVelocity;

      attribute float aType; // 0 = 3D Refractive Crystal Droplet, 1 = Soft Glowing Bokeh Disc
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

        float viewDist = max(-mvPosition.z, 0.1);

        float nearBokeh = clamp((3.8 - viewDist) / 2.2, 0.0, 1.0);
        vNearBokeh = nearBokeh;

        float focalPlane = 7.5;
        float focalDepth = 4.5;
        float defocus = abs(viewDist - focalPlane) / focalDepth;
        vDefocus = clamp(defocus, 0.0, 2.8);

        if (aType > 0.5) {
          // Type 1: Soft Luminous Bokeh Discs
          gl_PointSize = aSize * (72.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 2.0, 12.0);
        } else {
          // Type 0: 3D Crystal Water Bubbles
          gl_PointSize = aSize * (80.0 / viewDist);
          gl_PointSize = clamp(gl_PointSize, 3.5, 22.0);
        }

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
          // PHYSICALLY-ACCURATE 3D WATER BUBBLE (Pure Crystal Glass)
          if (dist > 0.5) discard;

          float edgeSoftness = 0.016;
          float sphereMask = smoothstep(0.500, 0.500 - edgeSoftness, dist);

          float r = dist * 2.0;
          float r2 = r * r;
          float zNorm = sqrt(max(0.0, 1.0 - r2 * 0.25));

          float cosTheta = zNorm;
          float F0 = 0.020;
          float fresnel = F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);

          float rimR = smoothstep(0.58, 0.97, r);
          float rimFresnel = fresnel + rimR * (1.0 - fresnel) * 0.95;

          // Razor-sharp specular glint
          vec2 glintPos = vec2(-0.185, -0.185);
          float dGlint = length(coord - glintPos);
          float glintCore = smoothstep(0.072, 0.008, dGlint);
          float glintHalo = exp(-dGlint * 22.0) * 0.38;
          float glint = glintCore + glintHalo;

          // Secondary sky reflection
          vec2 skyGlintPos = vec2(0.14, -0.16);
          float dSky = length(coord - skyGlintPos);
          float skyGlint = exp(-dSky * 14.0) * 0.28 * rimFresnel;
          vec3  skyGlintColor = vec3(0.68, 0.90, 1.00);

          // Internal lens caustic
          vec2 causticPos = vec2(0.06, 0.08);
          float dCaustic = length(coord - causticPos);
          float internalCaustic = exp(-dCaustic * 28.0) * 0.18 * (1.0 - rimR);

          // Thin-film cyan-violet iridescence
          float filmAngle = atan(coord.y, coord.x);
          float filmPhase = filmAngle * 2.2 + vSeed * 12.56 + uTime * 0.28;
          vec3 filmRGB = vec3(
            0.50 + 0.50 * sin(filmPhase + 4.189),
            0.50 + 0.50 * sin(filmPhase + 2.094),
            0.50 + 0.50 * sin(filmPhase)
          );
          float iridStrength = rimR * (1.0 - rimR * 0.3) * 0.28;
          vec3 iridColor = mix(vec3(0.60, 0.88, 1.0), filmRGB, 0.60);

          float coreVis = (1.0 - rimR) * (1.0 - rimR) * 0.12;
          vec3 waterTint = vec3(0.65, 0.92, 1.00);

          float rimAlpha   = rimFresnel * 0.90 + rimR * 0.25;
          float glintAlpha = clamp(glintCore * 1.0 + glintHalo * 0.55 + internalCaustic, 0.0, 1.0);
          float coreAlpha  = coreVis;

          float bubbleAlpha = clamp(
            rimAlpha + glintAlpha + coreAlpha,
            0.06, 0.97
          ) * sphereMask * vAlpha;

          vec3 finalColor = vec3(0.0);
          finalColor += waterTint * coreVis;
          finalColor += mix(vec3(0.80, 0.94, 1.00), iridColor, iridStrength) * rimFresnel;
          finalColor += vec3(1.00, 1.00, 1.00) * glint * 1.2;
          finalColor += skyGlintColor * skyGlint;
          finalColor += vec3(0.92, 0.98, 1.00) * internalCaustic * 1.4;

          if (bubbleAlpha < 0.005) discard;
          gl_FragColor = vec4(finalColor, bubbleAlpha);

        } else {
          // Soft Ethereal Bokeh Orbs (Cyan & Violet Pearls, NO ORANGE/YELLOW!)
          if (dist > 0.5) discard;
          float discMask = smoothstep(0.5, 0.44, dist);
          float twinkle = 0.82 + 0.18 * sin(uTime * 3.6 + vSeed * 6.28);
          float glow = exp(-dist * 5.0) * twinkle;
          float core = exp(-dist * 22.0);
          float sparkAlpha = clamp(0.68 * glow + 1.2 * core, 0.0, 1.0) * discMask * vAlpha;
          vec3 sparkCol = mix(vColor, vec3(0.92, 0.98, 1.00), core * 0.90);
          if (sparkAlpha < 0.01) discard;
          gl_FragColor = vec4(sparkCol, sparkAlpha);
        }
      }
    `;

    const particleCount = 280;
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

      // 88% Crystal Water Bubbles, 12% Soft Cyan/Violet Bokeh Orbs
      let pType = seed < 0.12 ? 1.0 : 0.0;
      typeArr[i] = pType;

      posArr[i3 + 0] = (Math.random() - 0.5) * 36.0;
      speedMultArr[i] = 0.78 + Math.random() * 0.44;

      if (pType === 1.0) {
        // Soft glowing bokeh orbs: ethereal cyan (#38bdf8) and soft violet (#c084fc)
        posArr[i3 + 2] = -4.0 - Math.random() * 14.0;
        const yVal = -0.5 + Math.random() * 4.5;
        posArr[i3 + 1] = yVal;
        initialYArr[i] = yVal;
        sizeArr[i] = 1.0 + Math.random() * 1.2;
        if (Math.random() > 0.5) {
          colorArr[i3 + 0] = 0.22; colorArr[i3 + 1] = 0.85; colorArr[i3 + 2] = 0.98; // Luminous Cyan
        } else {
          colorArr[i3 + 0] = 0.25; colorArr[i3 + 1] = 0.95; colorArr[i3 + 2] = 0.75; // Radiant Seafoam Mint Green
        }
      } else {
        // 3D Crystal Water Bubbles across depth tiers
        const depthRoll = Math.random();
        if (depthRoll < 0.20) {
          posArr[i3 + 2] = 2.6 + Math.random() * 3.6;
          posArr[i3 + 1] = 0.2 + Math.random() * 6.8;
          sizeArr[i] = 0.85 + Math.random() * 0.45;
        } else if (depthRoll < 0.70) {
          posArr[i3 + 2] = -2.5 - Math.random() * 12.0;
          posArr[i3 + 1] = 0.5 + Math.random() * 8.5;
          sizeArr[i] = 0.90 + Math.random() * 0.40;
        } else {
          posArr[i3 + 2] = -14.0 - Math.random() * 15.0;
          posArr[i3 + 1] = 0.8 + Math.random() * 9.5;
          sizeArr[i] = 0.90 + Math.random() * 0.45;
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
      depthTest: false,
      blending: THREE.NormalBlending,
    });

    const particleSystem = new THREE.Points(particleGeo, particleMat);
    particleSystem.renderOrder = 10;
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
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
      grad.addColorStop(0.35, 'rgba(224, 242, 254, 0.10)');
      grad.addColorStop(0.7, 'rgba(207, 230, 248, 0.03)');
      grad.addColorStop(1, 'rgba(186, 215, 238, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv);
    };

    const mistTexture = createMistTexture();
    const mistGroup = new THREE.Group();
    scene.add(mistGroup);

    const mistCount = 18;
    const mistPlanes = [];
    const mistGeo = new THREE.PlaneGeometry(9, 4.5);

    for (let i = 0; i < mistCount; i++) {
      const mistMat = new THREE.MeshBasicMaterial({
        map: mistTexture,
        transparent: true,
        opacity: 0.035 + Math.random() * 0.045,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const mistMesh = new THREE.Mesh(mistGeo, mistMat);
      
      mistMesh.position.set(
        (Math.random() - 0.5) * 44,
        -1.8 + Math.random() * 1.5,
        -25 + Math.random() * 26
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

    // Natural Optical Crystal & Liquid Glass Lighting (Cool, crisp, ZERO YELLOW)
    const oceanSpotlight = new THREE.PointLight(0x5eead4, 2.2, 45); // Electric sea-glass teal
    oceanSpotlight.position.set(6.0, 6.0, -4.0);
    scene.add(oceanSpotlight);

    const sparkRimLight = new THREE.PointLight(0xe0f2fe, 1.5, 30); // Ice-white rim
    sparkRimLight.position.set(-6.0, -0.5, 1.5);
    scene.add(sparkRimLight);

    const celestialLight = new THREE.DirectionalLight(0xdceeff, 2.5); // Cool crystal daylight
    celestialLight.position.set(6.0, 24.0, -14.0);
    scene.add(celestialLight);

    const moonLight = new THREE.DirectionalLight(0x8ec8ff, 0.0);
    moonLight.position.set(-12.0, -10.0, -20.0);
    scene.add(moonLight);

    const ambientLight = new THREE.AmbientLight(0x122842, 1.2); // Deep sapphire-cyan ambient
    scene.add(ambientLight);

    // -------------------------------------------------------------------------
    // 8. Custom Scroll-Physics & Continuous Tracking Engine
    // -------------------------------------------------------------------------
    let targetScroll = 0;
    let smoothScroll = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY || 0;
    let accumulatedParticleY = 0;
    let accumulatedWaveTime = 0;
    let smoothScrollVelocity = 0;
    let currentParticleVelocity = -0.55;
    let wheelDeltaAccumulator = 0;
    let accumulatedCloudX = 0;
    let accumulatedCirrusX = 0;
    let currentCloudVelocityX = 0.045; // Default idle drift (positive = moves LEFT)

    // Shared Moon Orbital State (Single progress value along curved arc)
    let moonProgress = 0.05; // Initialized near lower-left entry with part already visible
    let moonVelocity = prefersReducedMotion ? 0.0 : 0.006;
    let lastScrollUpTime = -9999;
    let moonSectionActivated = false;

    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleWheel = (e) => {
      let deltaY = e.deltaY;
      if (e.deltaMode === 1) deltaY *= 25; // DOM_DELTA_LINE
      else if (e.deltaMode === 2) deltaY *= window.innerHeight; // DOM_DELTA_PAGE
      wheelDeltaAccumulator += deltaY * 0.0035;
      wheelDeltaAccumulator = Math.max(-3.5, Math.min(3.5, wheelDeltaAccumulator));
    };

    let lastTouchY = null;
    const handleTouchStart = (e) => {
      if (e.touches && e.touches.length > 0) {
        lastTouchY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0 && lastTouchY !== null) {
        const currentTouchY = e.touches[0].clientY;
        const diff = lastTouchY - currentTouchY; // positive when dragging up (scrolling down)
        lastTouchY = currentTouchY;
        wheelDeltaAccumulator += diff * 0.006;
        wheelDeltaAccumulator = Math.max(-3.5, Math.min(3.5, wheelDeltaAccumulator));
      }
    };

    const handleTouchEnd = () => {
      lastTouchY = null;
    };

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(Math.max(currentY / maxScroll, 0), 1);
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollVelocity = Math.min(Math.max(deltaY / 16.0, -2.5), 2.5);
    };

    const handleResize = () => {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      if (skyBackdropUniforms && skyBackdropUniforms.uMoonRadius) {
        skyBackdropUniforms.uMoonRadius.value = window.innerWidth < 768 ? 0.0365 : 0.0465;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    // -------------------------------------------------------------------------
    // 9. Continuous Animation Loop
    // -------------------------------------------------------------------------
    let animationFrameId;
    let lastTime = performance.now();
    let isDisposed = false;

    const animate = (currentTime) => {
      if (isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min((currentTime - lastTime) * 0.001, 0.1);
      lastTime = currentTime;
      const elapsedTime = currentTime * 0.001;

      // Smooth scroll lerp
      const dampFactor = 1.0 - Math.exp(-4.2 * delta);
      smoothScroll += (targetScroll - smoothScroll) * dampFactor;

      const velDamp = 1.0 - Math.exp(-5.5 * delta);
      scrollVelocity += (0 - scrollVelocity) * velDamp;
      wheelDeltaAccumulator += (0 - wheelDeltaAccumulator) * velDamp;
      const smoothVelocity = Math.abs(scrollVelocity) + Math.abs(wheelDeltaAccumulator);
      const signedVelocity = scrollVelocity + wheelDeltaAccumulator;

      // Smoothly filtered velocity without sudden jumps
      smoothScrollVelocity += (signedVelocity - smoothScrollVelocity) * (1.0 - Math.exp(-5.0 * delta));

      oceanUniforms.uScrollProgress.value = smoothScroll;
      oceanUniforms.uScrollVelocity.value = smoothVelocity;
      particleUniforms.uScrollProgress.value = smoothScroll;
      particleUniforms.uScrollVelocity.value = smoothVelocity;
      skyBackdropUniforms.uScrollProgress.value = smoothScroll;
      skyBackdropUniforms.uScrollVelocity.value = smoothScrollVelocity;

      // Continuous Infinite Cloud Movement Physics
      // Base idle drift rate (positive rate = moves LEFT across sky)
      const baseIdleSpeed = 0.042;

      // Calculate signed velocity impulse (> 0 scrolling DOWN, < 0 scrolling UP)
      let targetCloudSpeed = baseIdleSpeed;
      if (signedVelocity > 0.015) {
        // Scrolling DOWN: Drive clouds continuously to the RIGHT (negative speed)
        targetCloudSpeed = -0.055 - signedVelocity * 0.42;
      } else if (signedVelocity < -0.015) {
        // Scrolling UP: Accelerate clouds continuously to the LEFT (positive speed)
        targetCloudSpeed = 0.055 - signedVelocity * 0.42;
      }

      // Smooth physical inertia: blends gracefully between scroll momentum and idle drift
      const cloudSpeedLerp = 1.0 - Math.exp(-8.5 * delta);
      currentCloudVelocityX += (targetCloudSpeed - currentCloudVelocityX) * cloudSpeedLerp;

      // Infinite Integration: Never stops, never resets, never bounds!
      accumulatedCloudX += currentCloudVelocityX * delta;
      accumulatedCirrusX += currentCloudVelocityX * 1.38 * delta;

      skyBackdropUniforms.uCloudAnimX.value = accumulatedCloudX;
      skyBackdropUniforms.uCirrusAnimX.value = accumulatedCirrusX;

      // Upward anti-gravity drift velocity
      let targetParticleVelocity = -0.55;
      if (scrollVelocity > 0.05) {
        targetParticleVelocity = 1.45 + scrollVelocity * 0.95;
      } else if (scrollVelocity < -0.05) {
        targetParticleVelocity = -1.65 + scrollVelocity * 0.85;
      }
      currentParticleVelocity += (targetParticleVelocity - currentParticleVelocity) * (1.0 - Math.exp(-6.0 * delta));

      accumulatedParticleY += currentParticleVelocity * delta;
      particleUniforms.uParticleYOffset.value = accumulatedParticleY;
      particleUniforms.uVelocity.value = currentParticleVelocity;
      particleUniforms.uTime.value = elapsedTime;

      // Continuous Wave Clock
      const baseWaveRate = 0.52;
      accumulatedWaveTime += delta * (baseWaveRate + smoothVelocity * 0.18);
      oceanUniforms.uTime.value = accumulatedWaveTime;
      skyBackdropUniforms.uTime.value = accumulatedWaveTime;

      // Celestial Moon Orbital Arc — Single Shared Slow Movement Speed (0.006)
      const midFactor = Math.sin(smoothScroll * Math.PI);
      const SHARED_MOON_SPEED = 0.006;

      // Section Activation: activates as user begins scrolling into practice sections
      if (!moonSectionActivated && smoothScroll > 0.05) {
        moonSectionActivated = true;
        // When first activated, ensure initialized near lower-left with part already visible
        if (moonProgress < 0.03 || moonProgress > 0.95) {
          moonProgress = 0.05;
        }
      }

      if (prefersReducedMotion) {
        // Stationary visible moon for reduced-motion preference (upper-middle sky)
        moonProgress = 0.50;
        moonVelocity = 0.0;
      } else {
        // Track scroll direction intent with smooth pause handling between scroll ticks
        if (signedVelocity > 0.012) {
          // Active downward scrolling: immediately move right at shared slow speed
          lastScrollUpTime = -9999;
        } else if (signedVelocity < -0.012) {
          // Active upward scrolling: mark timestamp for smooth leftward movement
          lastScrollUpTime = currentTime;
        }

        // Bridge pauses between scroll events (320ms hold prevents direction flicker)
        const isScrollingUp = (currentTime - lastScrollUpTime) < 320;
        const targetMoonVelocity = isScrollingUp ? -SHARED_MOON_SPEED : SHARED_MOON_SPEED;

        // Gentle direction reversal (brief deceleration without ever exceeding shared speed)
        const moonAccelRate = 3.6;
        moonVelocity += (targetMoonVelocity - moonVelocity) * (1.0 - Math.exp(-moonAccelRate * delta));
        // Strict invariant: speed never exceeds the shared slow speed (no multipliers or impulses)
        moonVelocity = Math.max(-SHARED_MOON_SPEED, Math.min(SHARED_MOON_SPEED, moonVelocity));

        // Advance shared progress along the single arc using elapsed time
        moonProgress += moonVelocity * delta;

        // Seamless off-screen cyclic wrapping (brief hidden transition)
        // Off-screen boundaries at [-0.02, 1.02] account for full diameter
        const P_MIN = -0.02;
        const P_MAX = 1.02;
        const P_SPAN = P_MAX - P_MIN; // 1.04

        if (moonProgress > P_MAX) {
          moonProgress = P_MIN + ((moonProgress - P_MIN) % P_SPAN);
        } else if (moonProgress < P_MIN) {
          moonProgress = P_MAX - ((P_MAX - moonProgress) % P_SPAN);
        }
      }

      // Frustum-calibrated viewport boundaries in sky plane UV space
      const isMobile = window.innerWidth < 768;
      const moonRadiusUV = isMobile ? 0.0365 : 0.0465;
      const moonHalfW = moonRadiusUV * 0.5; // Aspect ratio is 2.0x, so horizontal half-width in UV is radius / 2

      // Camera frustum half-width in backdrop UV space (backdrop plane width = 320 at z = -145)
      const camAspect = camera.aspect;
      const frustumHalfW_UV = Math.min(0.38, Math.max(0.12, (154.2 * Math.tan((camera.fov * Math.PI) / 360.0) * camAspect) / 320.0));
      const uScreenLeft = 0.50 - frustumHalfW_UV;
      const uScreenRight = 0.50 + frustumHalfW_UV;

      // Arc path:
      // p = 0.00: fully off-screen left (center at uScreenLeft - 1.30 * moonHalfW)
      // p = 0.06: entry with right half of moon already visible at lower-left
      // p = 0.50: zenith peak at upper-middle sky (center at 0.50, Y = 0.68)
      // p = 0.94: setting at lower-right with left half of moon visible
      // p = 1.00: fully off-screen right (center at uScreenRight + 1.30 * moonHalfW)
      const uOffLeft = uScreenLeft - moonHalfW * 1.30;
      const uOffRight = uScreenRight + moonHalfW * 1.30;
      const moonUVX = uOffLeft + (uOffRight - uOffLeft) * moonProgress;
      const moonUVY = 0.48 + 0.20 * Math.sin(moonProgress * Math.PI);

      // Section visibility and smooth edge dissolve at off-screen boundaries
      const sectionVisibility = THREE.MathUtils.smoothstep(smoothScroll, 0.03, 0.12);
      const edgeFade = THREE.MathUtils.smoothstep(moonProgress, -0.02, 0.03) * (1.0 - THREE.MathUtils.smoothstep(moonProgress, 0.97, 1.02));
      const moonIntensity = sectionVisibility * edgeFade;

      // 3D coordinates matching the UV celestial position for scene illumination
      const moonWorldX = (moonUVX - 0.50) * 60.0;
      const moonWorldY = (moonUVY - 0.40) * 45.0;
      const moonWorldZ = -25.0;

      oceanUniforms.uMoonPosition.value.set(moonWorldX, moonWorldY, moonWorldZ);
      oceanUniforms.uMoonIntensity.value = moonIntensity;
      oceanUniforms.uCelestialPhase.value = smoothScroll;

      skyBackdropUniforms.uMoonUV.value.set(moonUVX, moonUVY);
      skyBackdropUniforms.uMoonIntensity.value = moonIntensity;

      moonLight.position.set(moonWorldX, Math.max(1.0, moonWorldY), moonWorldZ);
      moonLight.color.setHex(0xd4e4f8); // Cool celestial silver-platinum lunar light
      moonLight.intensity = 1.15 * moonIntensity;

      // Dynamic Horizon Fog & Sky Atmosphere
      const sSunset = THREE.MathUtils.smoothstep(smoothScroll, 0.22, 0.52);
      const sNight = THREE.MathUtils.smoothstep(smoothScroll, 0.48, 0.90);

      const fogColorDay = new THREE.Color(0x8cb8dc);     // Clean, serene pearl-cyan mist
      const fogColorMid = new THREE.Color(0x4a8c84);     // Rich seafoam-mint twilight mist
      const fogColorEnd = new THREE.Color(0x245854);     // Deep jewel seafoam-teal twilight mist

      const currentFog = fogColorDay.clone().lerp(fogColorMid, sSunset).lerp(fogColorEnd, sNight);
      scene.fog.color.copy(currentFog);
      renderer.setClearColor(currentFog, 1.0);

      // Spotlights & Atmospheric Bloom: Seafoam teal -> Radiant emerald green -> Vibrant cyan
      if (smoothScroll < 0.48) {
        oceanSpotlight.color.setHex(0x5eead4).lerp(new THREE.Color(0x34d399), smoothScroll * 2.08); // Seafoam teal to Emerald green!
      } else {
        oceanSpotlight.color.setHex(0x34d399).lerp(new THREE.Color(0x38bdf8), (smoothScroll - 0.48) * 1.92); // Emerald green to Radiant cyan!
      }

      const ambDay = new THREE.Color(0x1a384e);
      const ambMid = new THREE.Color(0x163e38); // Rich seafoam-emerald ambient
      const ambEnd = new THREE.Color(0x123432); // Deep jewel mint-teal ambient
      ambientLight.color.copy(ambDay.clone().lerp(ambMid, sSunset).lerp(ambEnd, sNight));
      ambientLight.intensity = 1.25; // Balanced twilight ambient across entire page!

      // Mist particle drift
      mistPlanes.forEach((p) => {
        p.mesh.position.x += p.speedX * 0.012;
        p.mesh.position.y = p.baseY + Math.sin(elapsedTime * 0.45 * p.floatFreq + p.phase) * 0.18;
        if (p.mesh.position.x > 26) {
          p.mesh.position.x = -26;
        }
      });

      // Camera Vantage
      const camY = 2.0 - smoothScroll * 0.8 - midFactor * 0.4;
      const camZ = 9.2 - smoothScroll * 1.0 - midFactor * 0.6;
      const dampCam = 1.0 - Math.exp(-6.5 * delta);
      camera.position.y += (camY - mouseY * 0.18 - camera.position.y) * dampCam;
      camera.position.z += (camZ - camera.position.z) * dampCam;
      camera.position.x += (mouseX * 0.25 - camera.position.x) * dampCam;

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    // -------------------------------------------------------------------------
    // 10. Cleanup on Unmount
    // -------------------------------------------------------------------------
    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);

      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      try {
        if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      } catch (e) {}
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="ocean-waves-background-container"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* 3D WebGL Canvas Layer */}
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          width: '100%',
          height: '100%',
        }}
      />

      {/* Video fallback (if provided) */}
      {hasVideoFile && (
        <video
          ref={videoRef}
          src="/videos/ocean-waves-loop.mp4"
          autoPlay
          muted
          loop
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.15,
            zIndex: 0,
          }}
        />
      )}
    </div>
  );
}
