import test from 'node:test';
import assert from 'node:assert/strict';

import { 
  filterGroundedCorrections, 
  createUnifiedAssessment,
  QUALITY_REASON_CODES 
} from '../src/utils/assessmentContract.js';

import { 
  createTransformRecord, 
  mapToOriginalTimeline, 
  validateTimelineBounds 
} from '../src/utils/audioTransforms.js';

import { 
  computeAudioHash 
} from '../src/utils/audioCaptureHelper.js';

test('1. filterGroundedCorrections excludes words in uncertainSpans from confirmed mistakes', () => {
  const candidateTranscript = 'I went to the university yesterday and studied chemistry.';
  
  // Correction in certain span (not in uncertain range)
  const corrections = [
    {
      original: 'went',
      corrected: 'have gone',
      explanation: 'verb tense',
      severity: 1,
      start: 2.0,
      end: 2.5
    },
    {
      original: 'studied',
      corrected: 'was studying',
      explanation: 'aspect',
      severity: 1,
      start: 5.0,
      end: 5.6
    }
  ];

  // Uncertain span overlaps 'studied' [4.8, 5.8]
  const uncertainSpans = [
    { start: 4.8, end: 5.8, reason: 'noise_masked' }
  ];

  const grounded = filterGroundedCorrections(corrections, candidateTranscript, {
    uncertainSpans
  });

  // 'studied' must be excluded because it overlaps the uncertain span!
  assert.equal(grounded.length, 1);
  assert.equal(grounded[0].original, 'went');
});

test('2. filterGroundedCorrections excludes words in competingSpans', () => {
  const candidateTranscript = 'In my perspective globalization has many advantages.';
  const corrections = [
    {
      original: 'advantages',
      corrected: 'benefits',
      explanation: 'collocation',
      severity: 1,
      start: 3.2,
      end: 3.8
    }
  ];

  const competingSpans = [
    { start: 3.0, end: 4.0, reason: 'secondary_speaker' }
  ];

  const grounded = filterGroundedCorrections(corrections, candidateTranscript, {
    competingSpans
  });

  assert.equal(grounded.length, 0, 'Corrections in competing speaker spans must be omitted');
});

test('3. filterGroundedCorrections does NOT flag punctuation or casing differences as grammar errors', () => {
  const candidateTranscript = 'However, technology changes rapidly.';
  const corrections = [
    {
      original: 'however,',
      corrected: 'However',
      explanation: 'capitalization and comma',
      severity: 1
    },
    {
      original: 'technology.',
      corrected: 'technology',
      explanation: 'period omission',
      severity: 1
    }
  ];

  const grounded = filterGroundedCorrections(corrections, candidateTranscript);
  assert.equal(grounded.length, 0, 'Punctuation/casing differences from ASR must not be flagged as candidate errors');
});

test('4. computeAudioHash computes valid 64-char SHA-256 hex string', async () => {
  const fakeAudioBuffer = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).buffer;
  const hash = await computeAudioHash(fakeAudioBuffer);
  assert.equal(typeof hash, 'string');
  assert.equal(hash.length, 64);
  assert.match(hash, /^[a-f0-9]{64}$/);
});

test('5. createUnifiedAssessment produces Schema 2026.2 contract with identity and capture metadata', () => {
  const dummyRaw = {
    source: 'ai_audio_acoustic',
    assessmentStatus: 'assessable',
    candidateVerbatimTranscript: 'I really enjoy studying environmental science at my local university because it allows me to explore sustainable solutions for contemporary climate challenges in our modern communities.',
    criteria: {
      fc: { band: 7.0, rubricMatch: 'Speaks fluently with minor hesitation', strengths: ['Natural pacing'] },
      lr: { band: 7.0, rubricMatch: 'Good topical range', strengths: ['environmental science'] },
      gra: { band: 7.0, rubricMatch: 'Generally accurate', strengths: ['Complex noun phrase'] },
      pr: { band: 7.0, rubricMatch: 'Clear phonemes', strengths: ['Clear rhythm'] },
    },
    scores: { fc: '7.0', lr: '7.0', gra: '7.0', pr: '7.0' },
  };

  const dummyHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
  const captureMetadata = {
    sampleRate: 48000,
    channelCount: 1,
    echoCancellation: true,
    noiseSuppression: true,
  };

  const qualityObservations = [
    { code: QUALITY_REASON_CODES.AMBIENT_NOISE, message: 'AC hum detected below -40dB' }
  ];

  const assessment = createUnifiedAssessment({
    mode: 'audio_multimodal',
    rawResult: dummyRaw,
    candidateTranscript: dummyRaw.candidateVerbatimTranscript,
    questionText: 'What subject do you enjoy studying?',
    section: 'Part 1',
    sourceAudioHash: dummyHash,
    captureMetadata,
    qualityObservations,
  });

  // Verify Schema 2026.2 fields
  assert.equal(assessment.schemaVersion, '2026.2');
  assert.ok(assessment.identity);
  assert.equal(assessment.identity.sourceAudioSha256, dummyHash);
  assert.equal(assessment.identity.evaluationMode, 'audio_multimodal');
  
  assert.ok(assessment.capture);
  assert.equal(assessment.capture.sampleRate, 48000);
  assert.equal(assessment.capture.noiseSuppression, true);
  assert.equal(assessment.capture.qualityObservations.length, 1);
  assert.equal(assessment.capture.qualityObservations[0].code, 'ambient_noise');

  // Verify 100% backward compatibility
  assert.equal(assessment.scores.fc, '7.0');
  assert.equal(assessment.scores.lr, '7.0');
  assert.equal(assessment.scores.gra, '7.0');
  assert.equal(assessment.scores.pr, '7.0');
  assert.equal(parseFloat(assessment.overallBand), 7.0);
  assert.ok(assessment.criterionFeedback.fc);
  assert.ok(assessment.criterionFeedback.pr);
});

test('6. audioTransforms correctly maps derived recognition timeline to original audio', () => {
  const transform = createTransformRecord({
    applied: true,
    timeOffsetSeconds: 0.15,
    sampleRateIn: 48000,
    sampleRateOut: 16000,
    type: 'resample_vad_trim'
  });

  const originalStart = mapToOriginalTimeline(2.0, transform);
  assert.equal(originalStart, 2.15);

  const isValid = validateTimelineBounds(2.15, 10.0);
  assert.equal(isValid, true);

  const isInvalid = validateTimelineBounds(11.5, 10.0);
  assert.equal(isInvalid, false);
});
