/**
 * src/features/companion/companionAssets.js
 * Asset manifest and state resolution for Cishya Companion.
 * 
 * Provides verified pre-rendered transparent poses extracted from the
 * master character reference sheet.
 */

export const COMPANION_POSES = {
  // Flagship master: arms up, starry eyes, cyan glowing crest, happy smile
  excited: '/companion/excited.png',

  // Iced coffee sipping through a straw
  sipping: '/companion/sipping.png',

  // Joyful coffee toast, wide closed-eye smile
  happy: '/companion/happy.png',

  // Hands to chin, tilted head, round curious eyes and 'o' mouth
  curious: '/companion/curious.png',

  // Peaceful sleeping pose with glowing horn/fin
  sleepy: '/companion/sleepy.png',

  // Playful wink with rainbow crest
  playful: '/companion/playful.png',

  // Gentle blush with fidgeting hands
  shy: '/companion/shy.png',

  // Quirky toothy grin
  grump: '/companion/grump.png',
};

/**
 * Maps semantic interaction states to specific transparent poses
 */
export const STATE_POSE_MAP = {
  idle: 'excited',      // Natural breathing idle
  greeting: 'excited',  // Wave / greet
  curious: 'curious',   // Hover / attentive
  listening: 'curious', // Attentive listening
  processing: 'curious',// Thinking
  speaking: 'excited',  // Speaking / explaining
  celebrating: 'excited',// Lesson finished
  sleepy: 'sleepy',     // Inactivity
  sipping: 'sipping',   // Idle variation (coffee break)
  playful: 'playful',   // Playful
  error: 'shy'          // Calm apologetic / retry
};

/**
 * Preload essential poses into browser cache
 */
export function preloadCompanionAssets() {
  if (typeof window === 'undefined') return;
  const critical = ['excited', 'sipping', 'curious', 'sleepy'];
  critical.forEach(key => {
    const src = COMPANION_POSES[key];
    if (src) {
      const img = new Image();
      img.src = src;
    }
  });
}
