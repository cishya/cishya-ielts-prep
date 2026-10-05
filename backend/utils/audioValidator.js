/**
 * audioValidator.js
 * Validates uploaded audio files before sending to assessment models.
 * Performs format verification, container header checks, and acoustic signal energy checks.
 */

const SUPPORTED_MIME_TYPES = [
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/aac',
  'audio/mpeg',
  'audio/x-wav',
  'audio/wave',
];

// Rough average bitrate in bytes/second for compressed audio (e.g. 64-128 kbps)
const AVG_BYTES_PER_SECOND = 16000;
const MIN_AUDIO_BYTES = 1200; // Under ~1.2 KB cannot contain usable speech
const MAX_DURATION_SECONDS = 300; // 5 minutes upper limit

/**
 * Validates an uploaded audio buffer and MIME type.
 *
 * @param {Buffer} buffer - The raw audio buffer.
 * @param {string} mimeType - The MIME type reported by multer / the browser.
 * @returns {{ valid: boolean, issue: string | null, mimeType: string, estimatedDurationSeconds?: number, isSilent?: boolean }}
 */
export function validateAudio(buffer, mimeType) {
  // 1. Buffer existence and null check
  if (!buffer || buffer.length === 0) {
    return { valid: false, issue: 'Audio buffer is empty or missing.', mimeType: mimeType || '' };
  }

  // 2. Normalise and verify MIME type
  const normalisedMime = (mimeType || '').toLowerCase().split(';')[0].trim();
  if (!SUPPORTED_MIME_TYPES.includes(normalisedMime)) {
    return {
      valid: false,
      issue: `Unsupported audio format: "${normalisedMime}". Supported formats: ${SUPPORTED_MIME_TYPES.join(', ')}.`,
      mimeType: normalisedMime,
    };
  }

  // 3. Minimum file size check
  if (buffer.length < MIN_AUDIO_BYTES) {
    return {
      valid: false,
      issue: 'Audio recording is too brief or contains no audio frames (under 1.2 KB). Please speak for at least 15-20 seconds.',
      mimeType: normalisedMime,
    };
  }

  // 4. Container & format header inspection
  // A. WAV Inspection (RIFF/WAVE header + PCM signal energy check)
  if (buffer.length >= 44 && buffer.slice(0, 4).toString() === 'RIFF' && buffer.slice(8, 12).toString() === 'WAVE') {
    const channels = buffer.readUInt16LE(22);
    const sampleRate = buffer.readUInt32LE(24);
    const bitsPerSample = buffer.readUInt16LE(34);

    let dataOffset = 36;
    while (dataOffset < buffer.length - 8) {
      if (buffer.slice(dataOffset, dataOffset + 4).toString() === 'data') break;
      dataOffset += 4 + buffer.readUInt32LE(dataOffset + 4);
    }

    if (dataOffset < buffer.length - 8 && sampleRate > 0 && channels > 0 && bitsPerSample > 0) {
      const dataSize = buffer.readUInt32LE(dataOffset + 4);
      const bytesPerSample = bitsPerSample / 8;
      const durationSec = dataSize / (sampleRate * channels * bytesPerSample);

      if (durationSec < 1.5) {
        return {
          valid: false,
          issue: `Recording is too short (${durationSec.toFixed(1)}s). Please record a response of at least 15-20 seconds for IELTS assessment.`,
          mimeType: normalisedMime,
        };
      }

      if (durationSec > MAX_DURATION_SECONDS) {
        return {
          valid: false,
          issue: `Recording exceeds 5 minutes (${Math.round(durationSec)}s). Please keep your response under 5 minutes.`,
          mimeType: normalisedMime,
        };
      }

      // Sample RMS signal amplitude to detect pure silence (muted microphone)
      let sumSq = 0;
      let count = 0;
      const step = Math.max(1, Math.floor((dataSize / bytesPerSample) / 5000));
      for (let i = dataOffset + 8; i < dataOffset + 8 + dataSize; i += bytesPerSample * step) {
        let val = 0;
        if (bitsPerSample === 16) val = buffer.readInt16LE(i) / 32768;
        else if (bitsPerSample === 8) val = (buffer.readUInt8(i) - 128) / 128;
        sumSq += val * val;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      if (rms < 0.0006) {
        return {
          valid: false,
          issue: 'Microphone recorded pure silence or near-zero volume. Please check your microphone input volume and permissions.',
          mimeType: normalisedMime,
          isSilent: true,
        };
      }

      return {
        valid: true,
        issue: null,
        mimeType: normalisedMime,
        estimatedDurationSeconds: Math.round(durationSec),
      };
    }
  }

  // B. WebM Inspection (EBML container identifier: 0x1A 0x45 0xDF 0xA3)
  if (normalisedMime.includes('webm')) {
    const isEbml = buffer.length >= 4 && buffer[0] === 0x1A && buffer[1] === 0x45 && buffer[2] === 0xDF && buffer[3] === 0xA3;
    if (!isEbml) {
      return {
        valid: false,
        issue: 'Corrupted WebM audio file: Missing valid EBML container header.',
        mimeType: normalisedMime,
      };
    }
  }

  // 5. General duration bounds for compressed streams
  const estimatedDuration = buffer.length / AVG_BYTES_PER_SECOND;
  if (estimatedDuration > MAX_DURATION_SECONDS) {
    return {
      valid: false,
      issue: `Audio appears too long (estimated > ${MAX_DURATION_SECONDS}s). Please keep your response under 5 minutes.`,
      mimeType: normalisedMime,
    };
  }

  return {
    valid: true,
    issue: null,
    mimeType: normalisedMime,
    estimatedDurationSeconds: Math.round(estimatedDuration),
  };
}
