/**
 * backend/models/sharedSchema.js
 *
 * Unified data contracts and validation rules for IELTS assessment:
 * Reading, Listening, Writing, and Speaking.
 *
 * Implements Stage 1 Shared Foundation:
 * - ContentSet (skill, Academic profile, sections, timing policy, provenance)
 * - Question (stable ID, instructions, type, options/rules, mark slots, private grading data)
 * - Attempt (owner, skill, mode, server deadline, autosave versioning, status lifecycle)
 * - Result (score type, raw marks / criterion rubric, evidence, limitations, calibration status)
 * - LearningObservation (observed evidence, hypothesis flag, actionable links)
 * - Pre-submission learner sanitizer (prevents answer key leakage)
 * - Legacy Speaking adapter (additive compatibility without score alteration)
 */

export const SKILLS = Object.freeze(['reading', 'listening', 'writing', 'speaking']);
export const TEST_PROFILES = Object.freeze(['academic', 'general_training']);
export const SCOPES = Object.freeze(['drill', 'section', 'full_test']);
export const CONTENT_STATUSES = Object.freeze(['draft', 'reviewed', 'published', 'retired']);
export const ATTEMPT_STATUSES = Object.freeze(['in_progress', 'submitted', 'grading', 'completed', 'failed']);
export const ATTEMPT_MODES = Object.freeze(['practice', 'timed_mock']);
export const SCORE_TYPES = Object.freeze(['raw_marks', 'criterion_rubric', 'hybrid']);
export const CALIBRATION_STATUSES = Object.freeze([
  'uncalibrated_practice_estimate',
  'pilot_calibrated',
  'official_benchmark',
]);

export const SUPPORTED_QUESTION_TYPES = Object.freeze([
  // Reading types
  'single_choice',
  'multiple_choice',
  'true_false_not_given',
  'yes_no_not_given',
  'matching_headings',
  'matching_information',
  'matching_features',
  'matching_sentence_endings',
  'sentence_completion',
  'summary_completion',
  'table_completion',
  'flowchart_completion',
  'diagram_label_completion',
  'short_answer',
  // Listening types
  'matching',
  'form_completion',
  'note_completion',
  'plan_map_diagram_label',
  // Writing types
  'writing_task1',
  'writing_task2',
  // Speaking types
  'speaking_part1',
  'speaking_part2',
  'speaking_part3',
]);

/**
 * Validates a Question definition
 * @param {Object} q
 * @param {Object} options - { requirePrivateKeys: boolean }
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateQuestion(q, options = { requirePrivateKeys: false }) {
  const errors = [];
  if (!q || typeof q !== 'object') {
    return { valid: false, errors: ['Question must be a non-null object.'] };
  }

  if (!q.id || typeof q.id !== 'string' || q.id.trim() === '') {
    errors.push('Question must have a non-empty string ID.');
  }

  if (!SKILLS.includes(q.skill)) {
    errors.push(`Invalid question skill: ${q.skill}. Must be one of: ${SKILLS.join(', ')}.`);
  }

  if (!SUPPORTED_QUESTION_TYPES.includes(q.type)) {
    errors.push(`Unsupported question type: ${q.type}.`);
  }

  if (typeof q.instructions !== 'string' || q.instructions.trim() === '') {
    errors.push('Question instructions must be a non-empty string.');
  }

  if (typeof q.prompt !== 'string' || q.prompt.trim() === '') {
    errors.push('Question prompt must be a non-empty string.');
  }

  const markSlots = Number.isInteger(q.markSlots) ? q.markSlots : 1;
  if (markSlots < 1) {
    errors.push('markSlots must be an integer >= 1.');
  }

  // Multi-choice and matching options validation
  if (['single_choice', 'multiple_choice', 'matching_headings', 'matching_features'].includes(q.type)) {
    if (!Array.isArray(q.options) || q.options.length < 2) {
      errors.push(`Question type ${q.type} requires an options array with at least 2 items.`);
    }
  }

  // Published content requires private grading data
  if (options.requirePrivateKeys) {
    if (!q.privateGradingData || typeof q.privateGradingData !== 'object') {
      errors.push('Published question must have privateGradingData object.');
    } else {
      // Objective questions must have acceptedAnswers
      if (!['writing_task1', 'writing_task2', 'speaking_part1', 'speaking_part2', 'speaking_part3'].includes(q.type)) {
        if (!Array.isArray(q.privateGradingData.acceptedAnswers) || q.privateGradingData.acceptedAnswers.length === 0) {
          errors.push(`Objective question ${q.id} must define at least one acceptedAnswer in privateGradingData.`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates a ContentSet definition
 * @param {Object} cs
 * @param {Object} options - { requirePrivateKeys: boolean }
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateContentSet(cs, options = { requirePrivateKeys: false }) {
  const errors = [];
  if (!cs || typeof cs !== 'object') {
    return { valid: false, errors: ['ContentSet must be a non-null object.'] };
  }

  if (!cs.id || typeof cs.id !== 'string') errors.push('ContentSet id must be a string.');
  if (!SKILLS.includes(cs.skill)) errors.push(`Invalid skill: ${cs.skill}.`);
  if (!TEST_PROFILES.includes(cs.testProfile)) errors.push(`Invalid testProfile: ${cs.testProfile}.`);
  if (!SCOPES.includes(cs.scope)) errors.push(`Invalid scope: ${cs.scope}.`);
  if (!CONTENT_STATUSES.includes(cs.status)) errors.push(`Invalid status: ${cs.status}.`);

  if (!cs.revision || (typeof cs.revision !== 'string' && typeof cs.revision !== 'number')) {
    errors.push('ContentSet revision must be a string or number.');
  }

  if (!cs.timingPolicy || typeof cs.timingPolicy !== 'object') {
    errors.push('timingPolicy must be an object with durationMinutes.');
  } else if (typeof cs.timingPolicy.durationMinutes !== 'number' || cs.timingPolicy.durationMinutes <= 0) {
    errors.push('timingPolicy.durationMinutes must be a positive number.');
  }

  if (!cs.provenance || typeof cs.provenance !== 'object') {
    errors.push('provenance must be an object containing author and permittedUse.');
  } else {
    if (!cs.provenance.author) errors.push('provenance.author is required.');
    if (!cs.provenance.permittedUse) errors.push('provenance.permittedUse is required.');
  }

  if (!Array.isArray(cs.sections) || cs.sections.length === 0) {
    errors.push('ContentSet must have at least one section.');
  } else {
    const requireKeys = options.requirePrivateKeys || cs.status === 'published';
    cs.sections.forEach((sec, sIdx) => {
      if (!sec.id) errors.push(`Section at index ${sIdx} is missing an id.`);
      if (!Array.isArray(sec.questions) || sec.questions.length === 0) {
        errors.push(`Section ${sec.id || sIdx} must contain at least one question.`);
      } else {
        sec.questions.forEach((q) => {
          const qVal = validateQuestion(q, { requirePrivateKeys: requireKeys });
          if (!qVal.valid) {
            errors.push(`Question ${q.id || 'unidentified'} in section ${sec.id}: ${qVal.errors.join('; ')}`);
          }
        });
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Strips private answer keys, teacher explanations, and rubric grading secrets
 * from ContentSet before returning payload to learner pre-submission.
 *
 * @param {Object} contentSet
 * @returns {Object} Clean learner-safe clone
 */
export function sanitizeContentSetForLearner(contentSet) {
  if (!contentSet) return null;
  const clone = JSON.parse(JSON.stringify(contentSet));

  if (Array.isArray(clone.sections)) {
    clone.sections = clone.sections.map((sec) => {
      // For listening sets, transcript must NOT leak pre-submission
      if (clone.skill === 'listening') {
        delete sec.transcript;
      }
      if (Array.isArray(sec.questions)) {
        sec.questions = sec.questions.map((q) => {
          // Strictly delete private grading fields
          delete q.privateGradingData;
          delete q.acceptedAnswers;
          delete q.explanation;
          delete q.teacherNotes;
          delete q.rubricEvaluationKeys;
          delete q.markingScript;
          return q;
        });
      }
      return sec;
    });
  }

  return clone;
}

/**
 * Creates an authoritative server Attempt envelope
 *
 * @param {Object} params
 * @param {string} params.attemptId
 * @param {string} params.owner
 * @param {string} params.skill
 * @param {Object} params.contentSet
 * @param {'practice' | 'timed_mock'} params.mode
 * @param {number} [params.nowMs]
 * @returns {Object}
 */
export function createAttemptEnvelope({
  attemptId,
  owner,
  skill,
  contentSet,
  mode = 'practice',
  nowMs = Date.now(),
}) {
  const durationMinutes = contentSet?.timingPolicy?.durationMinutes || 60;
  const isTimed = mode === 'timed_mock';

  // Server-enforced deadline for timed mock
  const deadlineTimestamp = isTimed ? nowMs + durationMinutes * 60 * 1000 : null;

  return {
    attemptId,
    owner: owner || 'guest_anonymous',
    skill,
    contentSetId: contentSet.id,
    contentRevision: String(contentSet.revision || '1.0'),
    mode,
    status: 'in_progress',
    answers: {},
    essayRevision: {
      task1Text: '',
      task2Text: '',
      wordCounts: { task1: 0, task2: 0 },
    },
    startTimestamp: nowMs,
    deadlineTimestamp,
    autosaveVersion: 1,
    lastAutosavedAt: nowMs,
    assistanceEvents: [],
    technicalInterruptions: [],
    submittedAt: null,
    completedAt: null,
    failureReason: null,
  };
}

/**
 * Validates an autosave payload against an existing server attempt
 *
 * @param {Object} attempt
 * @param {Object} payload
 * @param {number} [nowMs]
 * @returns {{ valid: boolean, error?: string, code?: string }}
 */
export function validateAutosavePayload({ attempt, payload, nowMs = Date.now() }) {
  if (!attempt) {
    return { valid: false, error: 'Attempt not found.', code: 'not_found' };
  }

  if (attempt.status !== 'in_progress') {
    return {
      valid: false,
      error: `Attempt is in '${attempt.status}' state and cannot be modified.`,
      code: 'attempt_not_in_progress',
    };
  }

  // Version sequencing: client version must be strictly greater than server version
  const clientVersion = parseInt(payload?.autosaveVersion, 10);
  if (!Number.isInteger(clientVersion) || clientVersion <= attempt.autosaveVersion) {
    return {
      valid: false,
      error: `Stale autosave version (${clientVersion} <= ${attempt.autosaveVersion}). Save rejected to prevent data overwrites.`,
      code: 'stale_version',
    };
  }

  // Check deadline for timed mocks
  if (attempt.mode === 'timed_mock' && attempt.deadlineTimestamp && nowMs > attempt.deadlineTimestamp + 30000) {
    // 30s grace window for in-flight requests
    return {
      valid: false,
      error: 'Mock exam deadline has expired. Answers can no longer be updated.',
      code: 'deadline_expired',
    };
  }

  return { valid: true };
}

/**
 * Creates an authoritative Result envelope
 *
 * @param {Object} params
 * @returns {Object}
 */
export function createResultEnvelope({
  resultId,
  attemptId,
  owner,
  skill,
  contentSetId,
  contentRevision,
  graderVersion = 'cishya-grader-v1',
  scoreType = 'raw_marks',
  rawMarks = null,
  criterionEstimates = null,
  itemResults = [],
  bandEstimate = null,
  calibratedStatus = 'uncalibrated_practice_estimate',
  limitations = [],
  reviewPayload = null,
}) {
  const baseLimitations = [
    'AI practice estimate only — not an official IELTS score.',
    'Form difficulty has not been benchmarked against official IELTS test centers.',
  ];

  return {
    resultId,
    attemptId,
    owner,
    skill,
    contentSetId,
    contentRevision,
    graderVersion,
    scoreType,
    rawMarks,
    criterionEstimates,
    bandEstimate,
    calibratedStatus,
    limitations: [...baseLimitations, ...limitations],
    itemResults,
    reviewPayload,
    generatedAt: Date.now(),
  };
}

/**
 * Creates a validated LearningObservation envelope
 *
 * @param {Object} params
 * @returns {Object}
 */
export function createLearningObservation({
  id,
  owner,
  skill,
  sourceAttemptId,
  sourceItemRef = null,
  practiceConditions = 'unassisted_mock',
  observedEvidence,
  hypothesisOnly = true,
  suggestedAction = null,
}) {
  return {
    id,
    owner,
    skill,
    sourceAttemptId,
    sourceItemRef,
    practiceConditions,
    observedEvidence,
    hypothesisOnly, // Must remain true if single event or not verified across multiple forms
    suggestedAction,
    recordedAt: Date.now(),
  };
}

/**
 * Additive legacy adapter: converts legacy Speaking assessment records into the unified Result envelope
 * without rewriting or altering historical scores or tests.
 *
 * @param {Object} legacySpeakingRecord
 * @returns {Object} Valid unified Result envelope
 */
export function adaptLegacySpeakingResult(legacySpeakingRecord) {
  if (!legacySpeakingRecord) return null;

  const provisionalBand = legacySpeakingRecord.provisionalBand ?? legacySpeakingRecord.overallBand ?? null;
  const scores = legacySpeakingRecord.scores || {};

  const fc = parseFloat(scores.fc) || legacySpeakingRecord.criterionAssessments?.fc?.band || null;
  const lr = parseFloat(scores.lr) || legacySpeakingRecord.criterionAssessments?.lr?.band || null;
  const gra = parseFloat(scores.gra) || legacySpeakingRecord.criterionAssessments?.gra?.band || null;
  const pr = scores.pr === '—' || scores.pr === null || scores.pr === undefined
    ? (legacySpeakingRecord.criterionAssessments?.pr?.band ?? null)
    : parseFloat(scores.pr) || null;

  return createResultEnvelope({
    resultId: legacySpeakingRecord.assessmentId || `legacy_spk_${Date.now()}`,
    attemptId: legacySpeakingRecord.sessionId || `session_${Date.now()}`,
    owner: legacySpeakingRecord.owner || 'legacy_user',
    skill: 'speaking',
    contentSetId: legacySpeakingRecord.topicTitle || 'speaking_legacy_catalog',
    contentRevision: 'schema_2026.2',
    graderVersion: legacySpeakingRecord.rubricVersion || 'speaking-engine-2026.2',
    scoreType: 'criterion_rubric',
    criterionEstimates: { fc, lr, gra, pr },
    bandEstimate: provisionalBand,
    calibratedStatus: 'uncalibrated_practice_estimate',
    limitations: [
      'Legacy speaking assessment adapted to Stage 1 unified schema.',
      'Acoustic PR analysis depends on audio recording availability.',
    ],
    reviewPayload: legacySpeakingRecord,
  });
}
