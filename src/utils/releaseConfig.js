/**
 * utils/releaseConfig.js
 * Central configuration for product release lifecycle and skill module availability.
 *
 * Current release: Cishya AI v.01
 * Focus: IELTS Speaking (Available in v.01)
 * Roadmap: Reading, Listening, Writing (Coming Soon)
 */

export const RELEASE_CONFIG = {
  // Mode: 'preview' (default for development/staging) | 'live' (public launch mode)
  defaultMode: 'preview',
  versionLabel: 'Cishya AI v.01',
  umbrellaName: 'Cishya IELTS Prep',
  
  modules: {
    speaking: {
      id: 'speaking',
      status: 'available',
      versionBadge: 'Available in v.01',
      isLive: true,
      color: 'var(--accent-cyan)',
      accentRgb: '56, 189, 248',
    },
    reading: {
      id: 'reading',
      status: 'coming_soon',
      versionBadge: 'Coming soon',
      isLive: false,
      color: '#a78bfa',
      accentRgb: '167, 139, 250',
    },
    listening: {
      id: 'listening',
      status: 'coming_soon',
      versionBadge: 'Coming soon',
      isLive: false,
      color: '#34d399',
      accentRgb: '52, 211, 153',
    },
    writing: {
      id: 'writing',
      status: 'coming_soon',
      versionBadge: 'Coming soon',
      isLive: false,
      color: '#fbbf24',
      accentRgb: '251, 191, 36',
    },
  },
};

/**
 * Returns current release mode ('preview' or 'live').
 * Default is 'preview' per product requirements.
 */
export function getReleaseMode() {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem('cishya_release_mode');
    if (override === 'preview' || override === 'live') {
      return override;
    }
  }
  return RELEASE_CONFIG.defaultMode;
}

/**
 * Set release mode override for testing/admin purposes.
 */
export function setReleaseMode(mode) {
  if (typeof window !== 'undefined') {
    if (mode === 'preview' || mode === 'live') {
      localStorage.setItem('cishya_release_mode', mode);
    } else {
      localStorage.removeItem('cishya_release_mode');
    }
  }
}
