/**
 * src/features/companion/companionConfig.js
 * Central configuration and sizing constants for Cishya Companion.
 * 
 * Reversible feature flag:
 * Set FEATURE_CISHYA_COMPANION = true
 * (If user ever says "mouse", this feature can be toggled/removed cleanly).
 */

export const FEATURE_CISHYA_COMPANION = true;

export const COMPANION_CONFIG = {
  // Desktop / Tablet (viewport >= 768px)
  desktop: {
    characterHeight: 120, // px
    footprintWidth: 144,  // px
    footprintHeight: 152, // px
    defaultMargin: 24,    // px from screen edges
    panelWidth: 420,      // px
    panelMaxHeight: 620,  // px
    panelHeightCap: 0.75, // max 75% of viewport height
  },

  // Mobile (viewport < 768px)
  mobile: {
    characterHeight: 88,  // px
    footprintWidth: 112,  // px
    footprintHeight: 120, // px
    defaultMargin: 16,    // px from screen edges
    bottomNavOffset: 68,  // px clearance for mobile bottom navigation
    sheetInitialHeight: 0.60, // 60% viewport
    sheetExpandedHeight: 0.85, // 85% viewport
  },

  // Sizing scale factors
  scales: {
    small: 0.85,
    normal: 1.0,
    large: 1.15
  },

  // Interaction thresholds
  drag: {
    mouseMoveThreshold: 6, // px of movement before drag engages
    touchHoldDurationMs: 250, // ms hold on touch to enter drag mode
    edgeSnapThreshold: 24, // px from screen edge to snap
  },

  // Proactive message policy (deterministic, zero LLM calls)
  proactive: {
    bubbleMaxWidth: 240, // px
    bubbleTimeoutMs: 6000, // 6s auto-dismiss
    greetingDelayMs: 15000, // 15s after eligible normal page load
    maxGreetingsPerDay: 1,
    maxProactivePerDay: 3,
    minIntervalBetweenMs: 20 * 60 * 1000, // 20 minutes
    dismissSuppressionMs: 4 * 60 * 60 * 1000, // 4 hours after dismissal
  },

  // Dynamic companion chatter policy (1-3 minute recurring intervals)
  chatter: {
    minIntervalMs: 60 * 1000,   // 1 minute (60,000ms)
    maxIntervalMs: 180 * 1000,  // 3 minutes (180,000ms)
    bubbleDurationMs: 7000,     // 7 seconds visible duration
    initialDelayMs: 15 * 1000,  // 15 seconds after page load for first greeting
  },

  // Idle animation timing & 15-second behavior rotation
  idle: {
    cycleIntervalMs: 15000, // 15 seconds
    behaviours: [
      'Idle',
      'Happy_Coffee',
      'Curious',
      'Playful',
      'Walk_InPlace',
      'Sipping_Coffee',
      'Excited',
      'Jump',
      'Shy',
      'Quirky_Grumpy',
      'Sleepy'
    ]
  },

  // Local storage keys
  storageKeys: {
    positionDesktop: 'cishya_companion_pos_desktop',
    positionMobile: 'cishya_companion_pos_mobile',
    size: 'cishya_companion_size',
    pausedMotion: 'cishya_companion_pause_motion',
    proactiveAllowed: 'cishya_companion_proactive_allowed',
    hiddenByUser: 'cishya_companion_hidden_by_user',
    proactiveHistory: 'cishya_companion_proactive_history',
    feedbackDraft: 'cishya_companion_feedback_draft',
  }
};
