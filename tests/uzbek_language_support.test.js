import { test } from 'node:test';
import assert from 'node:assert/strict';

import en from '../src/locales/en.js';
import uz from '../src/locales/uz.js';
import { translate } from '../src/utils/i18n.js';
import { 
  analyzeIELTSSpeech, 
  aggregateMockExamScore, 
  getLocalizedGrammarExplanation 
} from '../src/utils/ieltsFeedbackEngine.js';
import { PART1_TOPICS } from '../src/data/part1Data.js';
import { MASTER_STORIES } from '../src/data/masterStories.js';
import { PART3_TOPICS } from '../src/data/part3Data.js';

test('1. Localization Dictionary Integrity & Completeness', () => {
  assert.ok(en, 'English dictionary must exist');
  assert.ok(uz, 'Uzbek dictionary must exist');

  const requiredSections = [
    'common', 'nav', 'profile', 'auth', 'onboarding',
    'lockModal', 'pricing', 'studio', 'mockExam',
    'analytics', 'notes', 'criteria', 'feedback', 'errors'
  ];

  for (const sec of requiredSections) {
    assert.ok(en[sec], `en.${sec} section must exist`);
    assert.ok(uz[sec], `uz.${sec} section must exist`);

    const enKeys = Object.keys(en[sec]);
    for (const key of enKeys) {
      assert.ok(
        uz[sec][key] !== undefined && uz[sec][key] !== null,
        `uz.${sec}.${key} must have a translation matching en.${sec}.${key}`
      );
      assert.ok(
        typeof uz[sec][key] === 'string' && uz[sec][key].trim().length > 0,
        `uz.${sec}.${key} translation must not be empty`
      );
    }
  }
});

test('2. Translation Engine: Lookup, Interpolation & Fallback', () => {
  // Direct lookups
  assert.equal(translate('common.save', 'en'), 'Save');
  assert.equal(translate('common.save', 'uz'), 'Saqlash');
  assert.equal(translate('studio.title', 'uz'), 'Speaking studiyasi');
  assert.equal(translate('nav.studio', 'uz'), 'Studiya');

  // Parameter interpolation
  const interpolatedEn = translate('studio.quotaLeft', 'en', { count: 5 });
  assert.equal(interpolatedEn, '5 assessments left this month');

  const interpolatedUz = translate('studio.quotaLeft', 'uz', { count: 5 });
  assert.equal(interpolatedUz, 'Ushbu oyda 5 ta baholash qoldi');

  const resetsEn = translate('lockModal.resetsOn', 'en', { date: 'Nov 1' });
  assert.equal(resetsEn, 'Resets Nov 1');

  const resetsUz = translate('lockModal.resetsOn', 'uz', { date: '1-noyabr' });
  assert.equal(resetsUz, '1-noyabr sanasida yangilanadi');

  // Fallback to English when key is missing in Uzbek dictionary
  const enOnlyLookup = translate('nonexistentSection.missingKey', 'uz');
  assert.equal(enOnlyLookup, 'nonexistentSection.missingKey', 'Missing key should return key identifier as graceful fallback');
});

test('3. Profile Language Setting & Explicit Practice Boundaries Notice', () => {
  // English notice
  assert.equal(
    en.profile.languageNotice,
    'This changes the interface and feedback explanations. IELTS practice remains in English.',
    'English profile setting must explicitly state practice boundaries'
  );

  // Uzbek notice
  assert.equal(
    uz.profile.languageNotice,
    'Bu interfeys va fikr-mulohazalar izohlarini o‘zgartiradi. IELTS mashg‘ulotlari ingliz tilida qoladi.',
    'Uzbek profile setting must clearly explain that practice remains in English'
  );

  // Selector options
  assert.equal(en.profile.languageEn, 'English — en');
  assert.equal(en.profile.languageUz, 'O‘zbekcha — uz');
  assert.equal(uz.profile.languageEn, 'English — en');
  assert.equal(uz.profile.languageUz, 'O‘zbekcha — uz');
});

test('4. IELTS Practice Content Remains Strictly in English', () => {
  // Part 1 prompts
  assert.ok(PART1_TOPICS.length > 0);
  for (const topic of PART1_TOPICS.slice(0, 5)) {
    assert.ok(topic.category && /^[A-Za-z\s&,–—\-]+$/.test(topic.category));
    for (const q of topic.questions) {
      assert.ok(q.q && typeof q.q === 'string' && q.q.length > 0);
      assert.ok(/^[A-Za-z0-9\s.,?'"–—\-;:!()/]+$/.test(q.q), `Question '${q.q}' must be authentic English text`);
    }
  }

  // Part 2 cue cards
  assert.ok(MASTER_STORIES.length > 0);
  for (const story of MASTER_STORIES.slice(0, 5)) {
    for (const cue of story.targetCueCards) {
      assert.ok(cue.title && /^[A-Za-z0-9\s.,?'"–—\-;:!()/]+$/.test(cue.title));
      for (const bullet of cue.bullets) {
        assert.ok(bullet && /^[A-Za-z0-9\s.,?'"–—\-;:!()/]+$/.test(bullet));
      }
    }
  }

  // Part 3 debate topics
  assert.ok(PART3_TOPICS.length > 0);
  for (const cat of PART3_TOPICS.slice(0, 5)) {
    for (const q of cat.questions) {
      assert.ok(q.q && /^[A-Za-z0-9\s.,?'"–—\-;:!()/]+$/.test(q.q));
    }
  }
});

test('5. Non-English Speech Gate Rejects Uzbek Speech as cannot_assess Even When Uzbek UI is Active', () => {
  const uzbekSpeech = 'Men bugun ertalab o‘qishga bordim va do‘stlarim bilan uchrashdim chunki biz imtihonga tayyorgarlik ko‘rmoqchi edik.';

  // Attempt assessment with Uzbek UI language active
  const result = analyzeIELTSSpeech(uzbekSpeech, 45, 'Part 1', 'Daily Routine', '', { language: 'uz' });

  assert.equal(
    result.assessmentStatus,
    'cannot_assess',
    'Selecting Uzbek UI must NEVER treat Uzbek spoken responses as valid IELTS English'
  );
  assert.equal(result.isEnglish, false);
  assert.equal(result.overallBand, null);
  assert.equal(result.provisionalBand, null);
  assert.ok(result.rejectionReason, 'Honest rejection reason must be provided');
});

test('6. Valid English Speech Evaluated with Uzbek Feedback Explanations', () => {
  const englishSpeechWithErrors = 
    'Yesterday I have went to the city centre because he don\'t like staying at home. Furthermore, I am agree that this is a double-edged sword for community development.';

  const resultUz = analyzeIELTSSpeech(englishSpeechWithErrors, 35, 'Part 1', 'City Life', '', { language: 'uz' });

  // Status and evaluation must succeed for English speech
  assert.notEqual(resultUz.assessmentStatus, 'cannot_assess');
  assert.equal(resultUz.isEnglish, true);

  // Criteria labels must include Uzbek translations + IELTS abbreviations
  assert.equal(resultUz.criterionFeedback.fc.label, 'Ravonlik va izchillik (FC)');
  assert.equal(resultUz.criterionFeedback.lr.label, 'Lug‘at boyligi (LR)');
  assert.equal(resultUz.criterionFeedback.gra.label, 'Grammatik doira va aniqlik (GRA)');
  assert.equal(resultUz.criterionFeedback.pr.label, 'Talaffuz (PR)');

  // Confirmed corrections must preserve candidate original words and corrected English words in English,
  // while localizing the explanation note into Uzbek.
  assert.ok(resultUz.confirmedCorrections.length > 0, 'Should detect grammar errors in speech');
  const subjVerbError = resultUz.confirmedCorrections.find(c => c.original.toLowerCase().includes("he don't"));
  assert.ok(subjVerbError, 'Should detect "he don\'t" error');
  assert.equal(subjVerbError.original, "he don't");
  assert.equal(subjVerbError.corrected, "he doesn't");
  assert.ok(
    subjVerbError.explanation.includes('Ega-kesim mosligi') || subjVerbError.explanation.includes('mosligi'),
    `Explanation must be localized into Uzbek, got: "${subjVerbError.explanation}"`
  );
});

test('7. Grammar Explanation Localizer Helper Functionality', () => {
  // English unchanged
  const engExp = 'subject-verb agreement: use "he doesn\'t"';
  assert.equal(getLocalizedGrammarExplanation(engExp, 'en'), engExp);

  // Uzbek localized
  const uzExp = getLocalizedGrammarExplanation(engExp, 'uz');
  assert.ok(uzExp.includes('Ega-kesim mosligi'), `Expected Uzbek translation, got: ${uzExp}`);

  // Stative verb
  const stative = 'stative verb: use "I agree" not "I am agree"';
  const uzStative = getLocalizedGrammarExplanation(stative, 'uz');
  assert.ok(uzStative.includes('Holat fe’li') || uzStative.includes('I agree'));
});

test('8. Full Mock Exam Aggregate Scores with Uzbek Localization', () => {
  const parts = [
    {
      section: 'Part 1',
      topicTitle: 'Hometown',
      transcript: 'I come from a vibrant city situated in the central region. To begin with, it offers remarkable architectural heritage and diverse recreational facilities.',
      durationSeconds: 30,
    },
    {
      section: 'Part 2',
      topicTitle: 'Describe a memorable journey',
      transcript: 'I would like to talk about an indelible journey I undertook last summer. Although the weather was unpredictable, we managed to navigate the rugged terrain with great resilience.',
      durationSeconds: 90,
    },
    {
      section: 'Part 3',
      topicTitle: 'Tourism and local economies',
      transcript: 'From my perspective, international tourism acts as a powerful catalyst for economic prosperity. Nevertheless, environmental degradation remains a double-edged sword.',
      durationSeconds: 45,
    },
  ];

  const mockScoreUz = aggregateMockExamScore(parts, { language: 'uz' });

  assert.equal(mockScoreUz.hasRealData, true);
  assert.equal(mockScoreUz.sessionComplete, true);
  assert.ok(mockScoreUz.provisionalBand != null, 'Mock exam must calculate provisional band');
  assert.ok(parseFloat(mockScoreUz.provisionalBand) >= 4.0, 'Provisional band should reflect attempt');

  // Criteria in mock aggregate
  assert.ok(mockScoreUz.criteria.fc);
  assert.ok(mockScoreUz.criteria.lr);
  assert.ok(mockScoreUz.criteria.gra);
  assert.ok(mockScoreUz.criteria.pr !== '—');
});
