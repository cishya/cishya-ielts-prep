/**
 * src/components/reading/NeuroscienceArticleArtwork.jsx
 *
 * High-Resolution Scientific Vector Illustrations for the 6 Neuroscience Articles.
 * Supports:
 * - mode="card" (for the article grid shelf cards)
 * - mode="hero" (for the reader view header)
 * Features dynamic gradients, biological motifs, glowing nodes, and liquid glass sheen.
 */

import React from 'react';

export default function NeuroscienceArticleArtwork({
  articleId = 'neuro_1',
  mode = 'card', // 'card' | 'hero'
  accentColor = '#06b6d4',
}) {
  const isHero = mode === 'hero';
  const height = isHero ? 220 : 140;
  const viewBox = isHero ? '0 0 600 220' : '0 0 320 140';
  const maskId = `neuro_art_${articleId}_${mode}`;

  // Render specific neuroscience graphics based on articleId
  const renderScientificMotifs = () => {
    switch (articleId) {
      // 1. Neuroplasticity & Synaptic Morphogenesis (Cyan & Electric Blue)
      case 'neuro_1':
        return (
          <g>
            {/* Background Neural Grid */}
            <path
              d="M 30 80 Q 90 20 160 70 T 290 50"
              fill="none"
              stroke="rgba(6, 182, 212, 0.35)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <path
              d="M 50 120 Q 140 100 200 130 T 310 100"
              fill="none"
              stroke="rgba(56, 189, 248, 0.4)"
              strokeWidth="1.5"
            />
            
            {/* Pre-Synaptic Terminal Bouton */}
            <path
              d="M 80 40 C 110 40 135 65 130 95 C 125 120 100 130 75 125 C 50 120 40 90 50 65 C 60 45 70 40 80 40 Z"
              fill="url(#neuro1_grad_bouton)"
              stroke="#22d3ee"
              strokeWidth="2"
            />

            {/* Synaptic Vesicles with Neurotransmitters */}
            <circle cx="75" cy="70" r="4.5" fill="#a5f3fc" opacity="0.9" />
            <circle cx="95" cy="80" r="5" fill="#a5f3fc" opacity="0.9" />
            <circle cx="85" cy="95" r="4" fill="#a5f3fc" opacity="0.9" />
            <circle cx="105" cy="65" r="3.5" fill="#a5f3fc" opacity="0.8" />
            <circle cx="115" cy="90" r="4" fill="#a5f3fc" opacity="0.9" />

            {/* Synaptic Cleft Action Potentials */}
            <circle cx="138" cy="85" r="2.5" fill="#ffffff" />
            <circle cx="145" cy="92" r="2.5" fill="#ffffff" />
            <circle cx="142" cy="78" r="2" fill="#ffffff" />
            <circle cx="149" cy="84" r="2" fill="#ffffff" />

            {/* Post-Synaptic Dendritic Spine */}
            <path
              d="M 160 55 C 150 70 152 110 162 125 L 210 130 C 190 100 195 70 210 50 Z"
              fill="url(#neuro1_grad_spine)"
              stroke="#06b6d4"
              strokeWidth="1.8"
            />

            {/* Glowing Dendritic Receptors */}
            <rect x="156" y="68" width="5" height="10" rx="2" fill="#38bdf8" />
            <rect x="157" y="85" width="5" height="10" rx="2" fill="#38bdf8" />
            <rect x="158" y="102" width="5" height="10" rx="2" fill="#38bdf8" />

            {/* Branching Axon Arborization */}
            <path
              d="M 210 90 L 250 70 L 285 80 M 250 70 L 275 55 M 210 90 L 245 115 L 280 110"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="285" cy="80" r="4" fill="#67e8f9" />
            <circle cx="275" cy="55" r="3.5" fill="#67e8f9" />
            <circle cx="280" cy="110" r="3.5" fill="#67e8f9" />
          </g>
        );

      // 2. Sleep & Glymphatic Clearance (Indigo, Violet & Lunar Blue)
      case 'neuro_2':
        return (
          <g>
            {/* Delta Sleep Oscillations (0.5 to 4 Hz) */}
            <path
              d="M 20 110 Q 50 30 80 110 T 140 110 T 200 110 T 260 110 T 310 110"
              fill="none"
              stroke="rgba(129, 140, 248, 0.45)"
              strokeWidth="2.5"
            />
            <path
              d="M 20 115 Q 55 45 90 115 T 160 115 T 230 115 T 300 115"
              fill="none"
              stroke="rgba(199, 210, 254, 0.25)"
              strokeWidth="1.5"
            />

            {/* Astrocyte Star Body */}
            <circle cx="85" cy="65" r="14" fill="url(#neuro2_grad_astrocyte)" stroke="#818cf8" strokeWidth="2" />
            {/* Astrocytic Endfeet Wrapping Capillary */}
            <path
              d="M 85 51 Q 95 35 120 40 M 85 79 Q 95 95 120 90 M 71 65 Q 50 60 40 45 M 99 65 Q 120 65 140 65"
              fill="none"
              stroke="#818cf8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Cerebral Capillary with CSF Fluid Flow Currents */}
            <rect x="140" y="45" width="135" height="42" rx="10" fill="url(#neuro2_grad_vessel)" stroke="#6366f1" strokeWidth="1.8" />
            
            {/* Pulsatile CSF Arrows & Cleared Waste Molecules */}
            <path d="M 160 66 L 250 66" fill="none" stroke="#a5b4fc" strokeWidth="2" strokeDasharray="6 4" />
            <circle cx="180" cy="66" r="3.5" fill="#e0e7ff" />
            <circle cx="210" cy="66" r="3.5" fill="#e0e7ff" />
            <circle cx="240" cy="66" r="3.5" fill="#e0e7ff" />

            {/* Hippocampal Ripple Glow */}
            <path
              d="M 210 115 Q 235 90 260 115"
              fill="none"
              stroke="#c084fc"
              strokeWidth="3"
            />
            <circle cx="235" cy="98" r="4.5" fill="#e879f9" />
          </g>
        );

      // 3. Constructed Emotion & Predictive Brain (Rose & Crimson)
      case 'neuro_3':
        return (
          <g>
            {/* Predictive Processing Hierarchical Cones */}
            <polygon points="160,25 90,125 230,125" fill="url(#neuro3_grad_cone)" stroke="#fb7185" strokeWidth="1.8" />

            {/* Top-Down Prediction Waves */}
            <path d="M 130 55 L 190 55" stroke="#ffe4e6" strokeWidth="2" strokeLinecap="round" />
            <path d="M 115 80 L 205 80" stroke="#fda4af" strokeWidth="2" strokeLinecap="round" />
            <path d="M 100 105 L 220 105" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" />

            {/* Interoceptive Heart-Brain Axis Pulsing Orb */}
            <circle cx="65" cy="75" r="20" fill="url(#neuro3_grad_heart)" stroke="#f43f5e" strokeWidth="2" />
            <path d="M 55 75 Q 65 60 75 75 Q 65 90 55 75 Z" fill="#ffffff" opacity="0.85" />

            {/* Prediction Error Correction Loop */}
            <path
              d="M 230 110 C 265 110 280 75 250 50 C 225 30 185 30 170 35"
              fill="none"
              stroke="#fb7185"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <polygon points="172,30 162,37 174,44" fill="#fb7185" />

            {/* Insula Cortical Hub Marker */}
            <circle cx="160" cy="75" r="7" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2.5" />
          </g>
        );

      // 4. Sensory Substitution (Emerald & Mint Matrix)
      case 'neuro_4':
        return (
          <g>
            {/* Tactile Transducer Grid (16-point sensory matrix) */}
            <g opacity="0.9">
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <circle
                    key={`${r}-${c}`}
                    cx={50 + c * 18}
                    cy={40 + r * 18}
                    r={3.8}
                    fill={(r + c) % 2 === 0 ? '#34d399' : '#059669'}
                    stroke="#a7f3d0"
                    strokeWidth="1"
                  />
                ))
              )}
            </g>

            {/* Data Conversion Stream */}
            <path
              d="M 125 68 L 175 68"
              fill="none"
              stroke="#34d399"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <polygon points="175,64 185,68 175,72" fill="#34d399" />

            {/* Occipital Visual Cortical Remapping Shield */}
            <path
              d="M 205 35 Q 260 25 285 70 Q 260 115 205 105 Z"
              fill="url(#neuro4_grad_cortex)"
              stroke="#10b981"
              strokeWidth="2"
            />

            {/* Vector triangulation paths inside visual cortex */}
            <polygon points="225,55 260,50 245,85" fill="rgba(52, 211, 153, 0.25)" stroke="#6ee7b7" strokeWidth="1.5" />
            <circle cx="225" cy="55" r="3" fill="#ffffff" />
            <circle cx="260" cy="50" r="3" fill="#ffffff" />
            <circle cx="245" cy="85" r="3" fill="#ffffff" />
          </g>
        );

      // 5. Somatic Marker Hypothesis (Purple & Amethyst)
      case 'neuro_5':
        return (
          <g>
            {/* Prefrontal Cortex (vmPFC) Shell */}
            <path
              d="M 60 115 C 40 85 50 45 90 35 C 135 25 160 55 170 85 C 175 105 160 120 130 120 Z"
              fill="url(#neuro5_grad_vmpfc)"
              stroke="#c084fc"
              strokeWidth="2"
            />

            {/* Amygdala Visceral Node */}
            <ellipse cx="230" cy="85" rx="18" ry="14" fill="url(#neuro5_grad_amygdala)" stroke="#e879f9" strokeWidth="2" />
            
            {/* Bidirectional Somatic Feedback Loop */}
            <path
              d="M 160 65 Q 195 45 220 72"
              fill="none"
              stroke="#d8b4fe"
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
            <path
              d="M 220 95 Q 195 120 150 95"
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.5"
            />

            {/* Visceral Galvanic Response Ripple */}
            <circle cx="230" cy="85" r="26" fill="none" stroke="rgba(216, 180, 254, 0.4)" strokeWidth="1.5" strokeDasharray="4 4" />
            
            {/* Decision Crossroads Nodes */}
            <circle cx="105" cy="65" r="5" fill="#fbcfe8" />
            <circle cx="130" cy="85" r="4.5" fill="#ffffff" />
            <line x1="105" y1="65" x2="130" y2="85" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        );

      // 6. Free Energy Principle & Predictive Coding (Amber, Topaz & Gold)
      case 'neuro_6':
      default:
        return (
          <g>
            {/* Thermodynamic Variational Manifold Curves */}
            <path
              d="M 30 110 Q 90 30 160 90 T 290 60"
              fill="none"
              stroke="rgba(251, 191, 36, 0.4)"
              strokeWidth="2"
            />
            <path
              d="M 30 125 C 80 80 130 140 180 80 C 230 20 270 90 300 70"
              fill="none"
              stroke="rgba(245, 158, 11, 0.3)"
              strokeWidth="1.5"
            />

            {/* Higher Generative Model Core */}
            <circle cx="160" cy="50" r="18" fill="url(#neuro6_grad_prior)" stroke="#fbbf24" strokeWidth="2" />
            <text x="160" y="55" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="sans-serif">
              p(s)
            </text>

            {/* Top-Down Prediction Arrow */}
            <path d="M 148 72 L 115 105" stroke="#fcd34d" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="113,97 110,108 121,105" fill="#fcd34d" />

            {/* Bottom-Up Prediction Error Arrow */}
            <path d="M 172 72 L 205 105" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
            <polygon points="170,80 171,69 181,73" fill="#f59e0b" />

            {/* Sensory Reality Level Base */}
            <rect x="70" y="112" width="180" height="16" rx="8" fill="url(#neuro6_grad_base)" stroke="#f59e0b" strokeWidth="1.5" />
            <circle cx="110" cy="120" r="4" fill="#ffffff" />
            <circle cx="210" cy="120" r="4" fill="#ffffff" />
            <text x="160" y="124" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800" fontFamily="sans-serif">
              VARIATIONAL ERROR MINIMIZATION
            </text>
          </g>
        );
    }
  };

  return (
    <div
      style={{
        width: '100%',
        position: 'relative',
        borderRadius: isHero ? '20px' : '14px',
        overflow: 'hidden',
        background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.85) 0%, rgba(2, 6, 23, 0.95) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: isHero
          ? 'inset 0 1px 2px rgba(255, 255, 255, 0.2), 0 12px 30px rgba(0, 0, 0, 0.45)'
          : 'inset 0 1px 1px rgba(255, 255, 255, 0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
    >
      <svg
        viewBox={viewBox}
        width="100%"
        height={height}
        style={{ display: 'block', overflow: 'hidden' }}
      >
        <defs>
          {/* Article 1: Neuroplasticity Gradients */}
          <linearGradient id="neuro1_grad_bouton" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#0e7490" />
          </linearGradient>
          <linearGradient id="neuro1_grad_spine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#164e63" />
          </linearGradient>

          {/* Article 2: Sleep & Memory Gradients */}
          <linearGradient id="neuro2_grad_astrocyte" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
          <linearGradient id="neuro2_grad_vessel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>

          {/* Article 3: Constructed Emotion Gradients */}
          <linearGradient id="neuro3_grad_cone" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(244, 63, 94, 0.6)" />
            <stop offset="100%" stopColor="rgba(159, 18, 57, 0.2)" />
          </linearGradient>
          <linearGradient id="neuro3_grad_heart" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>

          {/* Article 4: Sensory Substitution Gradients */}
          <linearGradient id="neuro4_grad_cortex" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>

          {/* Article 5: Somatic Marker Gradients */}
          <linearGradient id="neuro5_grad_vmpfc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
          <linearGradient id="neuro5_grad_amygdala" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>

          {/* Article 6: Free Energy Gradients */}
          <linearGradient id="neuro6_grad_prior" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="neuro6_grad_base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>

          {/* Diagonal Optical Sheen across all artworks */}
          <linearGradient id={`${maskId}_gloss`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.28)" />
            <stop offset="35%" stopColor="rgba(255, 255, 255, 0.08)" />
            <stop offset="60%" stopColor="rgba(255, 255, 255, 0)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0.05)" />
          </linearGradient>
        </defs>

        {/* Ambient Nebula Glow */}
        <ellipse
          cx={isHero ? '300' : '160'}
          cy={isHero ? '110' : '70'}
          rx={isHero ? '240' : '120'}
          ry={isHero ? '80' : '45'}
          fill={accentColor}
          opacity="0.16"
          filter="blur(20px)"
        />

        {/* Scientific Graphic Render */}
        <g transform={isHero ? 'translate(140, 20) scale(1.15)' : 'translate(0, 0)'}>
          {renderScientificMotifs()}
        </g>

        {/* Diagonal Liquid Glass Gloss Sheen */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill={`url(#${maskId}_gloss)`}
          pointerEvents="none"
        />

        {/* Top Edge Specular Highlight */}
        <line
          x1="15%"
          y1="1"
          x2="85%"
          y2="1"
          stroke="rgba(255, 255, 255, 0.65)"
          strokeWidth="1.5"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}
