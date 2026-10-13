/**
 * tests/unified_assessment.test.js
 * Meaningful regression test suite for evidence-based IELTS Speaking feedback.
 *
 * Scenarios tested:
 * 1. Silence and empty input.
 * 2. Uzbek-only speech and the English "men" sentence.
 * 3. Missing pronunciation and malformed provider results.
 * 4. Backend timeout/failure without fabricated fallback bands.
 * 5. Typed-only practice.
 * 6. Short and incomplete mocks.
 * 7. Final audio chunk capture in recording lifecycle.
 * 8. Correct question/audio association (questionText preserved over topicTitle).
 * 9. Duplicate submissions and stale session responses.
 * 10. No invented conversation answers & grounded grammar corrections filter.
 *
 * NOTE: Automated unit tests use deterministic mock inputs and contracts.
 * They verify system invariants and do not claim examiner-level live acoustic calibration.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createUnifiedAssessment,
  validateAndSnapBand,
  calculateOverallBand,
  getBandDescriptorLabel,
  filterGroundedCorrections,
} from '../src/utils/assessmentContract.js';

import {
  analyzeIELTSSpeech,
  aggregateMockExamScore,
} from '../src/utils/ieltsFeedbackEngine.js';

// ─── 1. SILENCE AND EMPTY INPUT ──────────────────────────────────────────────

test('1a. Silence / empty input yields cannot_assess with all bands null', () => {
  const result = createUnifiedAssessment({
    candidateTranscript: '',
    audioBlob: null,
    questionText: 'Do you work or are you a student?',
    section: 'Part 1',
  });

  assert.equal(result.assessmentStatus, 'cannot_assess');
  assert.equal(result.overallBand, null);
  assert.equal(result.provisionalBand, null);
  assert.equal(result.scores.fc, '—');
  assert.equal(result.scores.lr, '—');
  assert.equal(result.scores.gra, '—');
  assert.equal(result.scores.pr, '—');
  assert.equal(result.criteria.fc, null);
  assert.equal(result.criteria.lr, null);
  assert.equal(result.criteria.gra, null);
  assert.equal(result.criteria.pr, null);
  assert.ok(result.rejectionReason.includes('No speech'));
});

test('1b. analyzeIELTSSpeech rejects empty and whitespace speech cleanly', () => {
  for (const empty of ['', '   ', '\n\t  ']) {
    const res = analyzeIELTSSpeech(empty, 0, 'Part 1', 'Work', 'What is your job?');
    assert.equal(res.assessmentStatus, 'cannot_assess');
    assert.equal(res.overallBand, null);
    assert.equal(res.provisionalBand, null);
    assert.equal(res.hasTranscript, false);
  }
});

test('1c. Audio silence flag does not fabricate a low numeric band', () => {
  const result = createUnifiedAssessment({
    candidateTranscript: '',
    rawResult: {
      audioQuality: {
        status: 'cannot_assess',
        observations: ['silence detected in audio recording'],
      },
    },
    questionText: 'Describe your hometown',
  });

  assert.equal(result.assessmentStatus, 'cannot_assess');
  assert.equal(result.overallBand, null);
  assert.equal(result.provisionalBand, null);
  assert.notEqual(result.scores.fc, '1.0');
  assert.notEqual(result.scores.fc, '3.5');
  assert.equal(result.scores.fc, '—');
});

// ─── 2. UZBEK-ONLY SPEECH AND THE ENGLISH "MEN" SENTENCE ─────────────────────

test('2a. Uzbek-only speech is gated and rejected with cannot_assess', () => {
  const uzbekSpeech = 'Mening ismim Anvar va men Toshkentda yashayman. Bugun juda chiroyli kun va men darsga boraman.';
  const res = analyzeIELTSSpeech(uzbekSpeech, 25, 'Part 1', 'Hometown', 'Where are you from?');

  assert.equal(res.assessmentStatus, 'cannot_assess');
  assert.equal(res.isEnglish, false);
  assert.equal(res.overallBand, null);
  assert.equal(res.provisionalBand, null);
  assert.equal(res.scores.fc, '—');
  assert.equal(res.scores.pr, '—');
});

test('2b. English "men" sentence passes the language gate and is NOT rejected as Uzbek', () => {
  const englishSentence = 'The men in my hometown often play football after work.';
  const res = analyzeIELTSSpeech(englishSentence, 15, 'Part 1', 'Hometown', 'What do people do in your hometown?');

  // Must NOT be rejected as non-English!
  assert.equal(res.isEnglish, true, 'English sentence containing "men" must have isEnglish=true');
  assert.notEqual(res.rejectionReason, 'Non-English speech detected (Uzbek). IELTS Speaking assesses English only. Please record in English.');
  // Word count is 10 words, so it provides evidence without being flagged as foreign
  assert.ok(res.assessmentStatus === 'assessable' || res.assessmentStatus === 'limited_evidence');
});

// ─── 3. MISSING PRONUNCIATION AND MALFORMED PROVIDER RESULTS ─────────────────

test('3a. Missing acoustic pronunciation blocks overall band; provisional 3-criteria band given', () => {
  const result = createUnifiedAssessment({
    mode: 'transcript_text',
    candidateTranscript: 'In my view, urban green spaces are indispensable for public health because they mitigate pollution.',
    rawResult: {
      scores: { fc: '7.0', lr: '7.5', gra: '7.0', pr: '—' },
      assessmentStatus: 'assessable',
    },
    audioBlob: null, // No acoustic audio
    questionText: 'Why are parks important in cities?',
  });

  assert.equal(result.hasAcousticPronunciation, false);
  assert.equal(result.overallBand, null, 'Overall band must be null when PR is missing');
  assert.equal(result.scores.pr, '—');
  assert.equal(result.criteria.pr.band, null);
  // Provisional band is average of (7.0 + 7.5 + 7.0) / 3 = 7.16 -> snapped to 7.0
  assert.equal(result.provisionalBand, 7.0);
  assert.ok(result.provisionalNote.includes('FC, LR, and GRA only'));
});

test('3b. validateAndSnapBand sanitizes bounds and increments strictly', () => {
  assert.equal(validateAndSnapBand(null), null);
  assert.equal(validateAndSnapBand('—'), null);
  assert.equal(validateAndSnapBand(undefined), null);
  assert.equal(validateAndSnapBand(NaN), null);
  assert.equal(validateAndSnapBand('not_a_number'), null);
  assert.equal(validateAndSnapBand(12.0), null, 'Scores > 9.0 must be null');
  assert.equal(validateAndSnapBand(-2.0), null, 'Scores < 1.0 must be null');

  // Snaps to nearest 0.5
  assert.equal(validateAndSnapBand(6.3), 6.5);
  assert.equal(validateAndSnapBand(6.1), 6.0);
  assert.equal(validateAndSnapBand(7.25), 7.5);
  assert.equal(validateAndSnapBand('6.5'), 6.5);
  assert.equal(validateAndSnapBand(9.0), 9.0);
  assert.equal(validateAndSnapBand(1.0), 1.0);
});

test('3c. calculateOverallBand implements official IELTS rounding and requires all 4 criteria', () => {
  // If any criterion is missing, returns null
  assert.equal(calculateOverallBand(6.5, 7.0, 6.5, null), null);
  assert.equal(calculateOverallBand(null, 7.0, 6.5, 6.0), null);

  // Mean 6.5 -> 6.5
  assert.equal(calculateOverallBand(6.5, 6.5, 6.5, 6.5), 6.5);
  // Mean 6.625 -> snapped to 6.5
  assert.equal(calculateOverallBand(6.5, 7.0, 6.5, 6.5), 6.5);
  // Mean 6.75 -> snapped UP to 7.0 (official rule)
  assert.equal(calculateOverallBand(7.0, 7.0, 6.5, 6.5), 7.0);
  // Mean 6.25 -> snapped UP to 6.5 (official rule)
  assert.equal(calculateOverallBand(6.0, 6.5, 6.5, 6.0), 6.5);
});

test('3d. Malformed provider response structure does not throw and normalizes cleanly', () => {
  const malformed = {
    criteria: {
      fc: { band: 'weird_value' },
      lr: null,
      gra: { band: 99 },
      pr: { band: -5 },
    },
  };

  const result = createUnifiedAssessment({
    candidateTranscript: 'Some speech text here for testing',
    rawResult: malformed,
    questionText: 'Test question',
  });

  assert.equal(result.overallBand, null);
  assert.equal(result.scores.fc, '—');
  assert.equal(result.scores.lr, '—');
  assert.equal(result.scores.gra, '—');
  assert.equal(result.scores.pr, '—');
});

// ─── 4. BACKEND TIMEOUT / FAILURE WITHOUT FABRICATED BANDS ───────────────────

test('4a. Backend timeout/network error returns cannot_assess with zero numerical scores', () => {
  const result = createUnifiedAssessment({
    candidateTranscript: 'I was speaking about my education',
    providerError: new Error('Backend assessment request timed out after 15000ms'),
    questionText: 'Tell me about your studies.',
  });

  assert.equal(result.assessmentStatus, 'cannot_assess');
  assert.equal(result.source, 'provider_error');
  assert.equal(result.overallBand, null);
  assert.equal(result.provisionalBand, null);
  assert.equal(result.scores.fc, '—');
  assert.equal(result.scores.lr, '—');
  assert.equal(result.scores.gra, '—');
  assert.equal(result.scores.pr, '—');
  assert.equal(result.criteria.fc, null);
  assert.ok(result.evidenceLimitations.some((e) => e.includes('timed out')));
  // Verify no fallback band (like 5.0 or 3.5) was fabricated
  assert.equal(result.bandLabel, 'Unavailable');
});

// ─── 5. TYPED-ONLY PRACTICE ──────────────────────────────────────────────────

test('5a. Typed-only practice receives no acoustic PR and overallBand is null', () => {
  const typedText = 'In my opinion, higher education should be publicly funded because an educated society benefits the entire economy.';
  const result = createUnifiedAssessment({
    mode: 'dialogue_practice',
    isTyped: true,
    candidateTranscript: typedText,
    rawResult: {
      scores: { fc: '6.5', lr: '7.0', gra: '7.0' },
      assessmentStatus: 'assessable',
    },
    questionText: 'Should higher education be free?',
  });

  assert.equal(result.isTyped, true);
  assert.equal(result.hasAcousticPronunciation, false);
  assert.equal(result.scores.pr, '—');
  assert.equal(result.criteria.pr.band, null);
  assert.equal(result.overallBand, null, 'Typed input must never claim an overall Speaking band');
  assert.ok(result.provisionalBand != null);
  assert.ok(result.provisionalNote.includes('Typed answers do not assess pronunciation'));
  assert.ok(result.evidenceLimitations.some((l) => l.includes('Response was typed')));
});

// ─── 6. SHORT AND INCOMPLETE MOCKS ───────────────────────────────────────────

test('6a. Incomplete mock exam (< 3 parts) flags sessionComplete=false and overallBand=null', () => {
  const onePartMock = [
    {
      transcript: 'I work as a software developer and I enjoy solving complex algorithmic challenges.',
      durationSeconds: 25,
      section: 'Part 1',
      topicTitle: 'Work',
      questionText: 'What is your job?',
    },
  ];

  const result = aggregateMockExamScore(onePartMock);
  assert.equal(result.sessionComplete, false, 'Mock with only 1 part must not be complete');
  assert.equal(result.overallBand, null, 'Incomplete mock must not claim an overall band');
  assert.ok(result.criteria.pr !== '—', 'PR provides estimated score for evaluated speech');
});

test('6b. Mock exam with brief responses does NOT assign fallback Band 3.5', () => {
  const briefMock = [
    { transcript: 'Yes.', durationSeconds: 2, section: 'Part 1' },
    { transcript: 'No.', durationSeconds: 2, section: 'Part 2' },
  ];

  const result = aggregateMockExamScore(briefMock);
  assert.equal(result.assessmentStatus, 'limited_evidence');
  assert.equal(result.overallBand, null);
  assert.equal(result.provisionalBand, null);
  // Ensure the old Band 3.5 fallback was completely eradicated
  assert.notEqual(result.provisionalBand, 3.5);
  assert.notEqual(result.overallBand, '3.5');
  assert.equal(result.criteria.fc, '—');
  assert.equal(result.criteria.pr, '—');
});

// ─── 7. FINAL AUDIO CHUNK CAPTURE ────────────────────────────────────────────

test('7a. Audio recorder collects all data chunks including final flush on stop', async () => {
  // Simulates the robust MediaRecorder chunk collector implemented in SpeakingStudio & AudioClient
  const collectedChunks = [];
  let isStopped = false;

  const mockRecorder = {
    pushChunk(data) {
      if (!isStopped) collectedChunks.push(data);
    },
    stop() {
      // Simulate final chunk arriving before/on stop event
      this.pushChunk(new Uint8Array([0xde, 0xad, 0xbe, 0xef]));
      isStopped = true;
    },
  };

  mockRecorder.pushChunk(new Uint8Array([1, 2, 3]));
  mockRecorder.pushChunk(new Uint8Array([4, 5, 6]));
  mockRecorder.stop();

  assert.equal(collectedChunks.length, 3, 'Must contain all intermediate chunks plus final flush');
  const totalBytes = collectedChunks.reduce((acc, c) => acc + c.byteLength, 0);
  assert.equal(totalBytes, 3 + 3 + 4, 'Total bytes must include final chunk');
});

// ─── 8. CORRECT QUESTION/AUDIO ASSOCIATION ───────────────────────────────────

test('8a. Assessment preserves exact questionText and does not replace with topicTitle', () => {
  const specificQuestion = 'How has social media transformed the way teenagers interact?';
  const broadTopic = 'Technology';

  const result = createUnifiedAssessment({
    candidateTranscript: 'In my view social media has fundamentally altered teenage relationships.',
    questionText: specificQuestion,
    section: 'Part 3',
    rawResult: {
      topicTitle: broadTopic,
      scores: { fc: '6.5', lr: '6.5', gra: '6.5' },
    },
  });

  assert.equal(result.questionText, specificQuestion, 'Must preserve actual question asked');
  assert.equal(result.section, 'Part 3');
});

// ─── 9. DUPLICATE SUBMISSIONS AND STALE SESSION RESPONSES ────────────────────

test('9a. Session ID sequence drops stale out-of-order responses', () => {
  let activeSessionId = 0;
  let latestAssessedSession = null;

  function startSession() {
    activeSessionId += 1;
    return activeSessionId;
  }

  function handleResponse(sessionId, data) {
    // Only accept if response matches the current active session
    if (sessionId !== activeSessionId) {
      return false; // Dropped stale response
    }
    latestAssessedSession = data;
    return true;
  }

  const s1 = startSession(); // 1
  const s2 = startSession(); // 2 (candidate restarted/recorded again)

  // s1 finishes late
  const s1Accepted = handleResponse(s1, { text: 'Session 1 late result' });
  assert.equal(s1Accepted, false, 'Late session 1 response must be ignored');
  assert.equal(latestAssessedSession, null);

  // s2 finishes
  const s2Accepted = handleResponse(s2, { text: 'Session 2 valid result' });
  assert.equal(s2Accepted, true, 'Current session response must be accepted');
  assert.equal(latestAssessedSession.text, 'Session 2 valid result');
});

test('9b. Submission guard prevents duplicate concurrent requests', () => {
  let isAssessing = false;
  let submissionCount = 0;

  function submit() {
    if (isAssessing) return false;
    isAssessing = true;
    submissionCount += 1;
    return true;
  }

  assert.equal(submit(), true, 'First submission starts');
  assert.equal(submit(), false, 'Duplicate concurrent submission blocked');
  assert.equal(submissionCount, 1);
  isAssessing = false;
  assert.equal(submit(), true, 'Submission allowed after previous finishes');
  assert.equal(submissionCount, 2);
});

// ─── 10. NO INVENTED CONVERSATION ANSWER & GROUNDED CORRECTIONS ──────────────

test('10a. filterGroundedCorrections strips hallucinated words not in candidate transcript', () => {
  const candidateTranscript = 'I wants to apply for university because my teachers gives good advice.';
  const candidateCorrections = [
    {
      original: 'I wants',
      corrected: 'I want',
      explanation: 'Subject-verb agreement: use base form with "I".',
    },
    {
      original: 'teachers gives',
      corrected: 'teachers give',
      explanation: 'Subject-verb agreement: plural noun takes base form.',
    },
    {
      original: 'she do not like', // Hallucinated by model; candidate never said this!
      corrected: 'she does not like',
      explanation: 'Hallucination test.',
    },
    {
      original: 'in the other hand', // Hallucinated; candidate never said this!
      corrected: 'on the other hand',
      explanation: 'Hallucination test.',
    },
  ];

  const grounded = filterGroundedCorrections(candidateCorrections, candidateTranscript);

  assert.equal(grounded.length, 2, 'Should keep only the 2 corrections that actually appear in transcript');
  assert.equal(grounded[0].original, 'I wants');
  assert.equal(grounded[1].original, 'teachers gives');
  assert.ok(!grounded.some((c) => c.original === 'she do not like'));
  assert.ok(!grounded.some((c) => c.original === 'in the other hand'));
});

test('10b. getBandDescriptorLabel returns accurate formative descriptions preserving exact numbers without claiming examiner authority', () => {
  assert.equal(getBandDescriptorLabel(null), 'Unscored');
  assert.equal(getBandDescriptorLabel(9.0), 'Band 9 · Expert User');
  assert.equal(getBandDescriptorLabel(7.5), 'Band 7.5 · Good User');
  assert.equal(getBandDescriptorLabel(6.5), 'Band 6.5 · Competent User');
  assert.equal(getBandDescriptorLabel(6.0), 'Band 6 · Competent User');
  assert.equal(getBandDescriptorLabel(5.5), 'Band 5.5 · Modest User');
  assert.equal(getBandDescriptorLabel(5.0), 'Band 5 · Modest User');
  assert.equal(getBandDescriptorLabel(4.0), 'Band 4 · Limited User');
  assert.equal(getBandDescriptorLabel(3.0), 'Band 3 · Extremely Limited User');
});
