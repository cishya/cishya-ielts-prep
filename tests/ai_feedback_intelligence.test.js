import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeIELTSSpeech,
  extractPronunciationDiagnostics,
  PRONUNCIATION_WORD_REGISTRY,
} from '../src/utils/ieltsFeedbackEngine.js';

test('1. extractPronunciationDiagnostics extracts multi-syllable words and stress patterns from speech', () => {
  const speech = 'Education is particularly important for community development and environmental sustainability.';
  const diag = extractPronunciationDiagnostics(speech, 125, 30);

  assert.ok(diag.wordStressFindings.length > 0, 'Should find polysyllabic words');
  const imp = diag.wordStressFindings.find(w => w.word === 'important');
  assert.ok(imp, 'Should find "important"');
  assert.equal(imp.stress, 'im-POR-tant');
  assert.equal(imp.primarySyllable, 2);

  const part = diag.wordStressFindings.find(w => w.word === 'particularly');
  assert.ok(part, 'Should find "particularly"');
  assert.equal(part.stress, 'par-TIC-u-lar-ly');

  assert.ok(diag.rhythmNote.includes('125 WPM'));
  assert.ok(diag.intonationNote.includes('intonation'));
});

test('2. extractPronunciationDiagnostics identifies connected speech linking junctures', () => {
  const speech = 'I work in a hospital because of my passion, and there are a lot of interesting challenges.';
  const diag = extractPronunciationDiagnostics(speech, 120, 25);

  assert.ok(diag.linkingPairs.length > 0, 'Should detect linking pairs');
  assert.ok(diag.linkingPairs.some(l => l.phrase.toLowerCase().includes('because of') || l.phrase.toLowerCase().includes('work in') || l.phrase.toLowerCase().includes('lot of')));
});

test('3. Grammar errors quote the candidate speech sentence context', () => {
  const speech = 'In my free time I play football with my friends at the local park. Yesterday they was very tired because we played outside for hours without any break, but it was still an enjoyable game.';
  const res = analyzeIELTSSpeech(speech, 25, 'Part 1', 'Sports', 'What sports do you enjoy?');

  assert.equal(res.assessmentStatus, 'assessable');
  assert.ok(res.confirmedCorrections.length > 0);
  const err = res.confirmedCorrections.find(c => c.original === 'they was');
  assert.ok(err, 'Should find "they was" error');
  assert.ok(err.sentenceContext, 'Should include sentenceContext');
  assert.ok(err.sentenceContext.includes('they was'), 'sentenceContext must contain the flawed phrase');

  // gra.negatives must include the quoted speech context
  assert.ok(res.criterionFeedback.gra.negatives.some(n => n.includes('Grammar flaw in your speech:') && n.includes('they was')));
});

test('4. Overused basic words are detected and quoted in Lexical Resource flaws', () => {
  const speech = 'My city has many good things and also good food for everyone. There are a lot of things to do, including visiting good parks and enjoying nice cafes every weekend with friendly people.';
  const res = analyzeIELTSSpeech(speech, 25, 'Part 1', 'City', 'What is your city like?');

  assert.equal(res.assessmentStatus, 'assessable');
  // Check that lr.negatives includes specific overused word evidence
  const hasOverusedEvidence = res.criterionFeedback.lr.negatives.some(n => n.includes('Overused basic word in your speech:') && (n.includes('good') || n.includes('things')));
  assert.ok(hasOverusedEvidence, 'Should cite overused basic words from speech');
});

test('5. Pronunciation diagnostics are attached to criterionFeedback.pr', () => {
  const speech = 'I find photography and contemporary art particularly fascinating because they offer unique opportunities for creative expression, allowing people to communicate complex ideas and emotion through visual storytelling in contemporary society every day.';
  const res = analyzeIELTSSpeech(speech, 25, 'Part 1', 'Art', 'Do you enjoy art?');

  assert.equal(res.assessmentStatus, 'assessable');
  assert.ok(res.criterionFeedback.pr.diagnostics, 'criterionFeedback.pr must have diagnostics object');
  assert.ok(res.criterionFeedback.pr.diagnostics.wordStressFindings.length > 0);
  assert.ok(res.criterionFeedback.pr.positives.length > 0);
  // Pronunciation band is estimated and overall band calculated across all 4 criteria
  assert.ok(res.overallBand != null, 'Overall band is calculated across 4 criteria');
  assert.ok(res.scores.pr !== '—', 'PR score provides estimated band');
  assert.ok(parseFloat(res.scores.pr) >= 5.0);
  assert.ok(parseFloat(res.provisionalBand) >= 5.0);
});

test('6. examinerVoiceEngine normalizes numbers, bands and Uzbek phrasing naturally', async () => {
  const {
    numberToEnglishWords,
    numberToUzbekWords,
    translateActionToUzbek,
    cleanTextForSpeech,
    findBestNaturalVoice,
    buildSpokenClauses,
  } = await import('../src/utils/examinerVoiceEngine.js');

  // English band & count conversion
  assert.equal(numberToEnglishWords(6.5, true), 'six point five');
  assert.equal(numberToEnglishWords(7.0, true), 'seven');
  assert.equal(numberToEnglishWords(7.5, true), 'seven point five');
  assert.equal(numberToEnglishWords(71, false), 'seventy-one');

  // Uzbek band & count conversion
  assert.equal(numberToUzbekWords(6.5, true), 'olti yarim');
  assert.equal(numberToUzbekWords(7.0, true), 'yetti');
  assert.equal(numberToUzbekWords(7.5, true), 'yetti yarim');
  assert.ok(numberToUzbekWords(71, false).includes('yetmish'));

  // Uzbek action localization
  const uzAction = translateActionToUzbek("Avoid using 'really good' repeatedly. Use more descriptive adjectives.", 'LR');
  assert.ok(!uzAction.includes('Avoid using'), 'Uzbek action must NOT include raw English text');
  assert.ok(uzAction.includes('so‘z') || uzAction.includes('lug‘at'), 'Must produce natural Uzbek vocabulary guidance');

  // Voice prioritization
  const mockVoices = [
    { name: 'Microsoft David Desktop', lang: 'en-US' },
    { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' },
    { name: 'Microsoft Dilara Online (Natural) - Turkish', lang: 'tr-TR' },
  ];
  const bestEn = findBestNaturalVoice(mockVoices, 'en');
  assert.equal(bestEn.name, 'Microsoft Sonia Online (Natural) - English (United Kingdom)');

  const bestUz = findBestNaturalVoice(mockVoices, 'uz');
  assert.equal(bestUz.name, 'Microsoft Dilara Online (Natural) - Turkish');

  // Uzbek text cleaning (removing staccato apostrophes)
  const cleanedUz = cleanTextForSpeech("o'zbekcha to'xtalish bo'yicha", 'uz');
  assert.ok(!cleanedUz.includes("'"), 'Apostrophes stripped to prevent staccato syllables');

  // Clauses building
  const dummyEval = {
    overallBand: '6.5',
    deliveryStats: { speechRate: 71, fillerCount: 0 },
    confirmedCorrections: [{ original: 'they was', corrected: 'they were' }],
    priorityActions: [{ criterion: 'LR', action: 'Use varied adjectives' }],
  };
  const uzClauses = buildSpokenClauses({ evaluation: dummyEval, activePrompt: { section: 'Part 1' }, lang: 'uz' });
  assert.ok(uzClauses.length >= 4);
  assert.ok(!uzClauses.some(c => c.text.includes('Avoid') || c.text.includes('Use varied')), 'Uzbek speech script has 0 English leakage');
});

test('7. Topic relevance correctly identifies conversational responses without false off-topic penalties', () => {
  // Scenario A: Unwind / Leisure prompt with cafe / coffee / relaxation response
  const speechA = 'Usually after a long shift at work, I love going to cozy cafes with my close friends to drink coffee and chat, which genuinely helps me unwind and relax after a busy schedule.';
  const resA = analyzeIELTSSpeech(speechA, 25, 'Part 1', 'Part 1: Leisure & Daily Life', 'What is your favorite way to unwind after a demanding day?');
  assert.equal(resA.topicRelevance?.status, 'fully_on_topic');
  assert.equal(resA.topicRelevance?.penaltyApplied, null);
  assert.ok(resA.topicRelevance?.relevanceScore >= 85);

  // Scenario B: Teamwork / Collaborative response
  const speechB = 'I definitely prefer working in a team with colleagues because when we collaborate on challenging tasks, we can brainstorm creative solutions and share the workload effectively.';
  const resB = analyzeIELTSSpeech(speechB, 25, 'Part 1', 'Part 1: Work & Study', 'Do you prefer working independently or collaboratively?');
  assert.equal(resB.topicRelevance?.status, 'fully_on_topic');
  assert.equal(resB.topicRelevance?.penaltyApplied, null);
  assert.ok(resB.topicRelevance?.relevanceScore >= 85);

  // Scenario C: Project and deadline response
  const speechC = 'Last year I managed an ambitious marketing project under very tight deadlines where we had only two weeks to coordinate with vendors, organize the campaign, and deliver our goals.';
  const resC = analyzeIELTSSpeech(speechC, 25, 'Part 2', 'Part 2: Leadership & Grit', 'Describe an ambitious project you managed under tight deadlines');
  assert.equal(resC.topicRelevance?.status, 'fully_on_topic');
  assert.equal(resC.topicRelevance?.penaltyApplied, null);
  assert.ok(resC.topicRelevance?.relevanceScore >= 85);
});

test('8. extractPronunciationDiagnostics detects phonetic traps and regular -ed ending rules', () => {
  const speech = 'In my previous job, I worked closely with my colleagues in a very comfortable office atmosphere, and we decided on major projects together.';
  const diag = extractPronunciationDiagnostics(speech, 120, 25);

  assert.ok(diag.phoneticAlerts.length > 0, 'Must detect phonetic alerts');
  const comf = diag.phoneticAlerts.find(p => p.word === 'comfortable');
  assert.ok(comf, 'Must detect "comfortable" trap');
  assert.ok(comf.note.includes('3 syllables'), 'Must explain 3-syllable rule for comfortable');

  const coll = diag.phoneticAlerts.find(p => p.word === 'colleagues');
  assert.ok(coll, 'Must detect "colleagues" trap');
  assert.ok(coll.note.includes('silent'), 'Must explain silent -ue in colleagues');

  // Verify -ed ending rule
  const edAlert = diag.phoneticAlerts.find(p => p.word === 'worked');
  assert.ok(edAlert, 'Must detect voiceless -ed in worked');
  assert.ok(edAlert.note.includes('/t/'), 'Must explain /t/ pronunciation for worked');
});

test('9. Expanded vocabulary and algorithmic syllabification extract rich stress patterns', () => {
  const speech = 'Effective communication and positive relationships between people are definitely necessary for sustainable community development.';
  const diag = extractPronunciationDiagnostics(speech, 125, 25);

  assert.ok(diag.wordStressFindings.length >= 3, 'Must extract at least 3 multi-syllable stress findings');
  const comm = diag.wordStressFindings.find(w => w.word === 'communication');
  assert.ok(comm, 'Must find "communication"');
  assert.equal(comm.primarySyllable, 4);

  const def = diag.wordStressFindings.find(w => w.word === 'definitely');
  assert.ok(def, 'Must find "definitely"');
  assert.equal(def.primarySyllable, 1);

  const rel = diag.wordStressFindings.find(w => w.word === 'relationships');
  assert.ok(rel, 'Must find "relationships"');
  assert.equal(rel.primarySyllable, 2);
});

test('10. createUnifiedAssessment preserves PR diagnostics and evidence when prBand is unassessed', async () => {
  const { createUnifiedAssessment } = await import('../src/utils/assessmentContract.js');

  const speech = 'I really enjoy photography because it allows me to capture memorable moments with my colleagues, and there is a lot of room for creative expression.';
  const baseResult = analyzeIELTSSpeech(speech, 25, 'Part 1', 'Hobbies', 'What is your hobby?');

  const unified = createUnifiedAssessment({
    mode: 'transcript_text',
    rawResult: baseResult,
    audioBlob: null,
    candidateTranscript: speech,
    questionText: 'What is your hobby?',
    section: 'Part 1',
    isTyped: true,
  });

  // Strict contract invariants
  assert.equal(unified.scores.pr, '—', 'PR score remains dash');
  assert.equal(unified.overallBand, null, 'Overall band remains null');
  assert.equal(unified.hasAcousticPronunciation, false);

  // Diagnostics and evidence must be preserved and accessible for the UI
  assert.ok(unified.pronunciationDiagnostics, 'unified.pronunciationDiagnostics must exist');
  assert.ok(unified.pronunciationDiagnostics.wordStressFindings.length > 0, 'Word stress findings must be preserved');
  assert.ok(unified.criteria.pr.diagnostics, 'criteria.pr.diagnostics must exist');
  assert.ok(unified.criteria.pr.strengths.length > 0, 'criteria.pr.strengths must be populated');
  assert.ok(unified.criterionFeedback.pr.diagnostics, 'criterionFeedback.pr.diagnostics must exist');
  assert.ok(unified.criterionFeedback.pr.positives.length > 0, 'criterionFeedback.pr.positives must be populated');
});

