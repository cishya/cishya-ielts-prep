/**
 * sulafatVoice.js
 * Frontend client adapter for unified Sulafat voice synthesis.
 *
 * Guarantees:
 * - Same-origin backend integration (/api/voice/synthesize).
 * - No API keys accepted or stored in the browser.
 * - Handles abort signals, generation tokens, and timeout cleanup.
 * - Honest recoverable error handling (NO silent fallback to browser or different voice).
 */

export class SulafatVoice {
  constructor({
    endpoint = '/api/voice/synthesize',
    language = 'en',
    mode = 'conversation',
    timeout = 75000,
  } = {}) {
    this.endpoint = endpoint;
    this.language = language;
    this.mode = mode;
    this.timeout = timeout;
  }

  async status() {
    try {
      const response = await fetch('/api/voice/status', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Voice status endpoint returned an error.');
      }
      return await response.json();
    } catch (err) {
      return { configured: false, error: err.message };
    }
  }

  /**
   * Synthesizes text into 24kHz WAV ArrayBuffer using the backend Sulafat service.
   * @param {string} text Plain speech text (1-1800 chars)
   * @param {object} options { language, mode, signal }
   * @returns {Promise<ArrayBuffer>}
   */
  async synthesize(text, { language = this.language, mode = this.mode, signal } = {}) {
    if (!text || typeof text !== 'string' || !text.trim()) {
      throw new TypeError('Speech text cannot be empty.');
    }

    const controller = new AbortController();
    const cancel = () => controller.abort();

    if (signal?.aborted) {
      controller.abort();
    } else if (signal) {
      signal.addEventListener('abort', cancel, { once: true });
    }

    let expired = false;
    const timer = setTimeout(() => {
      expired = true;
      controller.abort();
    }, this.timeout);

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          language,
          mode,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let message = 'Voice generation failed.';
        let code = 'error';
        try {
          const errData = await response.json();
          message = errData.error || errData.message || message;
          code = errData.code || code;
        } catch {
          message = `HTTP error ${response.status} from speech provider.`;
        }
        const err = new Error(message);
        err.status = response.status;
        err.code = code;
        throw err;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('audio/wav') && !contentType.includes('audio/x-wav') && !contentType.includes('audio/mpeg') && !contentType.includes('audio/mp3')) {
        throw new Error('The voice endpoint did not return valid audio.');
      }

      return await response.arrayBuffer();
    } catch (error) {
      if (expired) {
        throw new Error('Voice generation timed out. Try a shorter passage.');
      }
      throw error;
    } finally {
      clearTimeout(timer);
      if (signal) {
        signal.removeEventListener('abort', cancel);
      }
    }
  }
}
