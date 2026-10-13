import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeIELTSSpeech, evaluateTopicRelevance, aggregateMockExamScore } from '../src/utils/ieltsFeedbackEngine.js';

test('on-topic response is identified and scored without penalty', () => {
  const speech = 'I really love my hometown because it is a very peaceful and picturesque town. The local residents are welcoming and there are lovely parks and historic buildings in our city.';
  const res = analyzeIELTSSpeech(speech, 25, 'Part 1', 'Hometown', 'What do you like most about your hometown?');
  
  assert.equal(res.assessmentStatus, 'assessable');
  assert.equal(res.topicRelevance?.status, 'fully_on_topic');
  assert.equal(res.topicRelevance?.penaltyApplied, null);
  assert.ok(parseFloat(res.scores.fc) >= 4.5);
  assert.ok(parseFloat(res.scores.lr) >= 6.0);
  assert.ok(res.overallBand != null);
  assert.ok(parseFloat(res.scores.pr) >= 4.0);
  assert.ok(parseFloat(res.provisionalBand) >= 5.0);
});

test('fully off-topic response is penalized across coherence and vocabulary without artificial whole-exam clamp', () => {
  const offTopic = 'My favorite football team is Real Madrid. They won the Champions League fifteen times and yesterday I was playing video games on PlayStation with my friends.';
  const res = analyzeIELTSSpeech(offTopic, 25, 'Part 1', 'Hometown', 'What do you like most about your hometown?');
  
  assert.equal(res.topicRelevance?.status, 'off_topic');
  assert.ok(res.topicRelevance?.penaltyApplied != null);
  // Demonstrates reduced fluency/coherence and topic-specific vocabulary without arbitrary forced clamps
  assert.ok(parseFloat(res.scores.fc) <= 3.5, `Expected FC <= 3.5, got ${res.scores.fc}`);
  assert.ok(parseFloat(res.scores.lr) <= 4.0, `Expected LR <= 4.0, got ${res.scores.lr}`);
  // Arithmetic mean of (3.5 + 3.5 + 4.5 + 4.5) / 4 = 4.0
  assert.ok(parseFloat(res.overallBand) <= 4.0, `Expected Overall <= 4.0, got ${res.overallBand}`);
  assert.ok(parseFloat(res.provisionalBand) <= 4.0, `Expected Provisional <= 4.0, got ${res.provisionalBand}`);
  assert.ok(res.criterionFeedback.fc.negatives.some(n => n.includes('Off-topic')));
});

test('hometown semantic probe is recognized fully on-topic without false caps', () => {
  const speech = "What I appreciate most is being able to get everywhere on foot. The streets are quiet, and I usually bump into someone I know whenever I go out. Although there isn't much to do after dark, that doesn't bother me because I prefer spending evenings with my family. If I ever moved somewhere busier, I think I'd miss that sense of familiarity.";
  
  const resA = analyzeIELTSSpeech(speech, 32, 'Part 1', 'Hometown', 'What do you like about your hometown?');
  assert.equal(resA.topicRelevance?.status, 'fully_on_topic');
  assert.equal(resA.topicRelevance?.penaltyApplied, null);
  assert.ok(parseFloat(resA.scores.fc) >= 6.5);

  const resB = analyzeIELTSSpeech(speech, 32, 'Part 1', 'Hometown', 'Why do you enjoy living there?');
  assert.equal(resB.topicRelevance?.status, 'fully_on_topic');
  assert.equal(resB.topicRelevance?.penaltyApplied, null);

  // Missing duration must produce null WPM and null durationSeconds, not 120 WPM
  const resZero = analyzeIELTSSpeech(speech, 0, 'Part 1', 'Hometown', 'What do you like about your hometown?');
  assert.equal(resZero.stats.durationSeconds, null);
  assert.equal(resZero.stats.wpm, null);
  assert.equal(resZero.stats.speechRate, null);
});

test('partially tangential response is capped at Band 5.0 - 5.5', () => {
  const tangential = 'I live in an apartment. But yesterday I bought a brand new sports car and we drove to the stadium to watch the championship match with my friends and we had dinner.';
  const res = analyzeIELTSSpeech(tangential, 25, 'Part 1', 'Accommodation', 'Do you prefer living in a house or an apartment?');
  
  assert.equal(res.topicRelevance?.status, 'partially_on_topic');
  assert.ok(res.topicRelevance?.penaltyApplied != null);
  assert.ok(parseFloat(res.scores.fc) <= 5.0, `Expected FC <= 5.0, got ${res.scores.fc}`);
  assert.ok(parseFloat(res.overallBand) <= 5.5, `Expected Overall <= 5.5, got ${res.overallBand}`);
  assert.ok(parseFloat(res.provisionalBand) <= 5.5, `Expected Provisional <= 5.5, got ${res.provisionalBand}`);
});

test('non-English speech is gated and rejected with cannot_assess', () => {
  const uzbekSpeech = 'Mening ismim Anvar va men Toshkentda yashayman. Bugun juda chiroyli kun va men darsga boraman.';
  const res = analyzeIELTSSpeech(uzbekSpeech, 20, 'Part 1', 'Hometown', 'Where do you live?');
  
  assert.equal(res.assessmentStatus, 'cannot_assess');
  assert.equal(res.isEnglish, false);
  assert.equal(res.overallBand, null);
  assert.equal(res.scores.fc, '—');
});

test('short recording under 10 words cannot be assessed', () => {
  const brief = 'Yes I live in town.';
  const res = analyzeIELTSSpeech(brief, 5, 'Part 1', 'Hometown', 'Where do you live?');
  
  assert.equal(res.assessmentStatus, 'cannot_assess');
  assert.equal(res.hasTranscript, false);
  assert.equal(res.overallBand, null);
});

test('aggregateMockExamScore incorporates off-topic detection across exam parts', () => {
  const parts = [
    {
      transcript: 'My favorite football team is Real Madrid. They won the Champions League fifteen times and yesterday I was playing video games.',
      durationSeconds: 30,
      section: 'Part 1',
      topicTitle: 'Hometown',
      questionText: 'What is your hometown like?'
    },
    {
      transcript: 'I would like to describe a memorable trip to London. We visited the British Museum and Big Ben and had a wonderful experience.',
      durationSeconds: 80,
      section: 'Part 2',
      topicTitle: 'Travel',
      questionText: 'Describe a memorable journey you went on'
    },
    {
      transcript: 'Tourism can indeed benefit the local economy by creating jobs, although it also creates environmental pollution in historic areas.',
      durationSeconds: 60,
      section: 'Part 3',
      topicTitle: 'Tourism Impact',
      questionText: 'How does international tourism affect local communities?'
    }
  ];

  const result = aggregateMockExamScore(parts);
  assert.equal(result.hasRealData, true);
  assert.ok(result.topicRelevance != null);
  // Since Part 1 was completely off-topic, overall band reflects the penalty across all 4 criteria
  assert.ok(result.overallBand != null);
  assert.ok(parseFloat(result.overallBand) <= 5.5);
  assert.ok(result.examinerNotes.weaknesses.some(w => w.includes('off-topic')));
  assert.ok(result.criterionFeedback?.gra != null);
  assert.ok(Array.isArray(result.confirmedCorrections));
});

test('grammatically broken speech with multiple errors is capped at Band 4.0 - 4.5 and flags errors accurately', () => {
  const brokenSpeech = 'Yesterday I go to cinema and see movie which was interesting because many people was there and they was making noise. My friend he like the film but I am disagree because it was very loud.';
  const res = analyzeIELTSSpeech(brokenSpeech, 25, 'Part 1', 'Entertainment', 'What did you do last weekend?');

  assert.equal(res.assessmentStatus, 'assessable');
  // Must NOT receive fake Band 6.0 - 6.5! Must be capped <= 4.5
  assert.ok(parseFloat(res.scores.gra) <= 4.5, `Expected GRA <= 4.5, got ${res.scores.gra}`);
  assert.ok(res.confirmedCorrections.length >= 2, `Expected at least 2 corrections, got ${res.confirmedCorrections.length}`);
  assert.ok(res.confirmedCorrections.some(c => c.original.toLowerCase().includes('people was')));
  assert.ok(res.criterionFeedback.gra.negatives.length > 0);
  // Must not claim zero errors
  assert.ok(!res.criterionFeedback.gra.positives.some(p => p.includes('Zero grammatical errors')));
});

test('accurate advanced structures receive Band 7.0+ GRA', () => {
  const advancedSpeech = 'Although rapid urbanization offers undeniable economic benefits, were municipal authorities to neglect public transit infrastructure, commuter congestion would have been far more detrimental to daily living standards. Consequently, it is widely acknowledged that sustainable metropolitan development depends on prioritizing modern transit networks. Furthermore, investing in clean transit substantially mitigates carbon emissions.';
  const res = analyzeIELTSSpeech(advancedSpeech, 35, 'Part 3', 'Urban Development', 'What are the main challenges of rapid urbanization?');

  assert.equal(res.assessmentStatus, 'assessable');
  assert.ok(parseFloat(res.scores.gra) >= 7.0, `Expected GRA >= 7.0, got ${res.scores.gra}`);
  assert.ok(res.criterionFeedback.gra.positives.some(p => p.includes('advanced grammatical structures')));
  assert.equal(res.confirmedCorrections.length, 0);
});

