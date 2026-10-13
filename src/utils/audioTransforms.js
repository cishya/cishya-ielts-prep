/**
 * audioTransforms.js
 * Timeline mapping, transformation provenance, and delay compensation
 * between captured original audio and derived recognition/enhancement audio.
 */

/**
 * Creates an immutable record of an audio transformation.
 *
 * @param {string} operation - 'resample' | 'mono_downmix' | 'noise_filter' | 'vad_crop' | 'padding'
 * @param {Object} params
 * @param {number} [params.delaySeconds=0] - Filter lookahead or processing delay introduced
 * @param {number} [params.offsetSeconds=0] - Crop start offset relative to original media timeline
 * @param {number} [params.sourceRate]
 * @param {number} [params.targetRate]
 * @param {string} [params.version='v1.0']
 * @returns {Object} Transformation record
 */
export function createTransformRecord(operationOrParams, maybeParams = {}) {
  let operation = 'transform';
  let params = {};
  if (typeof operationOrParams === 'string') {
    operation = operationOrParams;
    params = maybeParams || {};
  } else if (typeof operationOrParams === 'object' && operationOrParams !== null) {
    params = operationOrParams;
    operation = params.operation || params.type || 'transform';
  }

  const offset = params.offsetSeconds ?? params.timeOffsetSeconds ?? 0;
  const delay = params.delaySeconds ?? 0;

  return {
    id: `tf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    operation,
    timestamp: Date.now(),
    delaySeconds: delay,
    offsetSeconds: offset,
    timeOffsetSeconds: offset,
    sourceRate: params.sourceRate || params.sampleRateIn || null,
    targetRate: params.targetRate || params.sampleRateOut || null,
    version: params.version || 'v1.0',
    metadata: params.metadata || {},
  };
}

/**
 * Maps a derived audio timestamp back to the exact timeline of the captured original audio.
 *
 * @param {number} derivedTimestamp - Seconds on derived audio timeline
 * @param {Array<Object>|Object} transforms - Transformation record or chain of records
 * @returns {number} Seconds on original media timeline
 */
export function mapToOriginalTimeline(derivedTimestamp, transforms = []) {
  if (derivedTimestamp == null || isNaN(derivedTimestamp)) return null;

  const transformList = Array.isArray(transforms) ? transforms : [transforms];
  let originalTime = Number(derivedTimestamp);

  // Traverse transforms in reverse to invert offsets and filter delays
  for (let i = transformList.length - 1; i >= 0; i--) {
    const tf = transformList[i];
    if (!tf) continue;

    // Undo crop offset: original = derived + cropOffset
    const offset = tf.offsetSeconds ?? tf.timeOffsetSeconds;
    if (typeof offset === 'number') {
      originalTime += offset;
    }

    // Undo lookahead/filter delay: original = derived - delay
    if (typeof tf.delaySeconds === 'number') {
      originalTime -= tf.delaySeconds;
    }
  }

  return Math.max(0, Math.round(originalTime * 1000) / 1000);
}

/**
 * Validates that an interval is within valid bounds of the original recording duration.
 * Supports both (timestamp, duration) -> boolean and (start, end, duration) -> object.
 */
export function validateTimelineBounds(startOrTime, endOrDuration, maybeDuration) {
  if (startOrTime == null || isNaN(startOrTime)) {
    return maybeDuration === undefined ? false : { valid: false, start: 0, end: 0 };
  }

  // 2 arguments: (timestamp, duration) -> boolean
  if (maybeDuration === undefined) {
    const timestamp = Number(startOrTime);
    const duration = Number(endOrDuration);
    if (duration > 0) {
      return timestamp >= 0 && timestamp <= duration;
    }
    return timestamp >= 0;
  }

  // 3 arguments: (start, end, duration) -> object
  const safeStart = Math.max(0, Number(startOrTime));
  const safeEnd = endOrDuration != null && !isNaN(endOrDuration) ? Math.max(safeStart, Number(endOrDuration)) : safeStart;
  const clampedEnd = maybeDuration && maybeDuration > 0 ? Math.min(safeEnd, maybeDuration) : safeEnd;

  return {
    valid: clampedEnd >= safeStart,
    start: safeStart,
    end: clampedEnd,
  };
}
