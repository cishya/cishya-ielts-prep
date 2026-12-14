/**
 * backend/services/edgeTtsDaemon.js
 * In-memory persistent daemon for Python Edge-TTS.
 * Eliminates Python process spawning overhead to achieve ~1.5s voice latency.
 */

import { spawn } from 'child_process';
import readline from 'readline';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKER_SCRIPT = path.join(__dirname, 'edge_tts_worker.py');

class EdgeTtsDaemon {
  constructor() {
    this.worker = null;
    this.rl = null;
    this.pending = new Map();
    this.counter = 0;
    this.isReady = false;
    this.respawnTimer = null;
    this.init();
  }

  init() {
    try {
      this.worker = spawn('python', ['-u', WORKER_SCRIPT], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
      });

      this.rl = readline.createInterface({ input: this.worker.stdout });

      this.worker.stderr.on('data', (chunk) => {
        const msg = chunk.toString().trim();
        if (msg.includes('Ready and listening')) {
          this.isReady = true;
          // Pre-warm the daemon with a background synthesis so first user click is instant
          setTimeout(() => {
            this.synthesize('Hi', 'en-US-AvaNeural', '+0%', '-1Hz', 20000).catch(() => {});
          }, 100);
        } else if (msg) {
          console.warn('[edgeTtsDaemon-worker]', msg);
        }
      });

      this.rl.on('line', (line) => {
        try {
          const res = JSON.parse(line.trim());
          const deferred = this.pending.get(res.id);
          if (deferred) {
            this.pending.delete(res.id);
            clearTimeout(deferred.timer);
            if (res.error) {
              deferred.reject(new Error(res.error));
            } else if (res.audioBase64) {
              const buffer = Buffer.from(res.audioBase64, 'base64');
              deferred.resolve({ buffer, mimeType: res.mimeType || 'audio/mpeg' });
            } else {
              deferred.reject(new Error('Invalid worker response structure'));
            }
          }
        } catch (parseErr) {
          console.warn('[edgeTtsDaemon] Response parse error:', parseErr.message);
        }
      });

      this.worker.on('error', (err) => {
        console.warn('[edgeTtsDaemon] Worker error:', err.message);
        this.cleanup();
      });

      this.worker.on('exit', (code, signal) => {
        console.warn(`[edgeTtsDaemon] Worker exited (code: ${code}, signal: ${signal}). Re-initializing...`);
        this.cleanup();
        this.respawnTimer = setTimeout(() => this.init(), 1000);
      });
    } catch (err) {
      console.error('[edgeTtsDaemon] Failed to spawn worker:', err.message);
    }
  }

  cleanup() {
    this.isReady = false;
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }
    if (this.worker) {
      try { this.worker.kill(); } catch (e) {}
      this.worker = null;
    }
    for (const [id, def] of this.pending.entries()) {
      clearTimeout(def.timer);
      def.reject(new Error('TTS Worker process terminated'));
    }
    this.pending.clear();
  }

  async synthesize(text, voice = 'en-GB-SoniaNeural', rate = '+0%', pitch = '-2Hz', timeoutMs = 20000) {
    if (!this.worker || !this.worker.stdin || this.worker.killed) {
      this.init();
    }

    const id = `tts_${Date.now()}_${++this.counter}`;
    const payload = JSON.stringify({ id, text, voice, rate, pitch }) + '\n';

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          console.warn(`[edgeTtsDaemon] Request ${id} timed out after ${timeoutMs}ms. Recycling worker...`);
          this.cleanup();
          this.init();
          reject(new Error(`Edge TTS timeout after ${timeoutMs}ms`));
        }
      }, timeoutMs);

      this.pending.set(id, { resolve, reject, timer });

      try {
        this.worker.stdin.write(payload);
      } catch (writeErr) {
        this.pending.delete(id);
        clearTimeout(timer);
        reject(writeErr);
      }
    });
  }
}

export const edgeTtsDaemon = new EdgeTtsDaemon();
