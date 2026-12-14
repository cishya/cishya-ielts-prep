/**
 * backend/services/crossSkillIntelligence.js
 *
 * Stage 5: Cross-Skill Diagnostic Intelligence & Unified Study Plan Engine
 *
 * Implements:
 * 1. Verified LearningObservations across all 4 skills (Reading, Listening, Writing, Speaking)
 *    - Reading: question-family error clustering (matching, true/false/not-given, etc.)
 *    - Listening: acoustic/note detail accuracy with sample size awareness
 *    - Writing: structural cohesion, overview presence, argument development
 *    - Speaking: fluency hesitation, lexical range, grammar patterns
 * 2. Conservative hypothesis labeling: sample size < 4 marked as hypothesisOnly: true
 * 3. Up to 3 prioritized action recommendations with verified links to published content sets
 * 4. Full 4-Skill Mock Exam Bundle calculation:
 *    - Requires all 4 skills (Listening, Reading, Writing, Speaking)
 *    - Official IELTS quarter-band rounding (.25 -> .5, .75 -> 1.0)
 * 5. Multi-language localization support (English & Uzbek)
 */

import { snapToIELTSBand } from './writingEvaluator.js';
import { listContentSets } from './contentRegistry.js';

/**
 * Aggregates verified learning observations from learner's historical results
 *
 * @param {Array<Object>} results - List of authoritative Result envelopes
 * @returns {Array<Object>} List of LearningObservation objects
 */
export function aggregateCrossSkillObservations(results = []) {
  const observations = [];

  // Group results by skill
  const readingResults = results.filter((r) => r.skill === 'reading');
  const listeningResults = results.filter((r) => r.skill === 'listening');
  const writingResults = results.filter((r) => r.skill === 'writing');
  const speakingResults = results.filter((r) => r.skill === 'speaking');

  // ---------------------------------------------------------------------------
  // 1. READING OBSERVATIONS
  // ---------------------------------------------------------------------------
  if (readingResults.length > 0) {
    const familyStats = {}; // { questionType: { total: number, errors: number, items: Array } }

    for (const res of readingResults) {
      const itemResults = res.itemResults || [];
      for (const item of itemResults) {
        const qType = item.type || 'unknown_type';
        if (!familyStats[qType]) {
          familyStats[qType] = { total: 0, errors: 0, items: [] };
        }
        familyStats[qType].total += 1;
        if (!item.isCorrect) {
          familyStats[qType].errors += 1;
          familyStats[qType].items.push(item.questionId || item.id);
        }
      }
    }

    // Flag families with 2 or more errors
    for (const [qType, stats] of Object.entries(familyStats)) {
      if (stats.errors >= 2) {
        const errorRate = Math.round((stats.errors / stats.total) * 100);
        observations.push({
          id: `obs_read_${qType}_${Date.now()}`,
          skill: 'reading',
          questionFamily: qType,
          totalAssessed: stats.total,
          errorCount: stats.errors,
          errorRate,
          // If fewer than 4 items assessed, treat as hypothesis only
          hypothesisOnly: stats.total < 4,
          observedEvidence: `Missed ${stats.errors} of ${stats.total} (${errorRate}%) questions in ${qType} tasks.`,
          recordedAt: Date.now(),
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. LISTENING OBSERVATIONS
  // ---------------------------------------------------------------------------
  if (listeningResults.length > 0) {
    const familyStats = {};

    for (const res of listeningResults) {
      const itemResults = res.itemResults || [];
      for (const item of itemResults) {
        const qType = item.type || 'unknown_type';
        if (!familyStats[qType]) {
          familyStats[qType] = { total: 0, errors: 0, items: [] };
        }
        familyStats[qType].total += 1;
        if (!item.isCorrect) {
          familyStats[qType].errors += 1;
          familyStats[qType].items.push(item.questionId || item.id);
        }
      }
    }

    for (const [qType, stats] of Object.entries(familyStats)) {
      if (stats.errors >= 2) {
        const errorRate = Math.round((stats.errors / stats.total) * 100);
        observations.push({
          id: `obs_list_${qType}_${Date.now()}`,
          skill: 'listening',
          questionFamily: qType,
          totalAssessed: stats.total,
          errorCount: stats.errors,
          errorRate,
          // Cause of a listening lapse (attention, accents, spelling) is initially a hypothesis
          hypothesisOnly: true,
          observedEvidence: `Incorrect on ${stats.errors} of ${stats.total} items in listening ${qType}.`,
          recordedAt: Date.now(),
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. WRITING OBSERVATIONS
  // ---------------------------------------------------------------------------
  const latestWriting = writingResults[writingResults.length - 1];
  if (latestWriting?.reviewPayload?.writingEvaluation) {
    const we = latestWriting.reviewPayload.writingEvaluation;

    // Check Task 1 Overview
    if (we.task1Result) {
      const ta = we.task1Result.criteria?.ta;
      if (ta?.limitations?.some((l) => l.toLowerCase().includes('overview'))) {
        observations.push({
          id: `obs_wri_t1_overview_${Date.now()}`,
          skill: 'writing',
          taskType: 'task1',
          focusArea: 'overview_synthesis',
          hypothesisOnly: false,
          observedEvidence: 'Lacks an explicit summary overview highlighting main trends in Task 1.',
          recordedAt: Date.now(),
        });
      }
      if (we.task1Result.isUnderlength) {
        observations.push({
          id: `obs_wri_t1_length_${Date.now()}`,
          skill: 'writing',
          taskType: 'task1',
          focusArea: 'word_count_compliance',
          hypothesisOnly: false,
          observedEvidence: `Task 1 response was underlength (${we.task1Result.wordCount} words vs 150 min).`,
          recordedAt: Date.now(),
        });
      }
    }

    // Check Task 2 Conclusion & Cohesion
    if (we.task2Result) {
      const tr = we.task2Result.criteria?.tr;
      if (tr?.limitations?.some((l) => l.toLowerCase().includes('conclusion'))) {
        observations.push({
          id: `obs_wri_t2_conclusion_${Date.now()}`,
          skill: 'writing',
          taskType: 'task2',
          focusArea: 'position_development',
          hypothesisOnly: false,
          observedEvidence: 'Task 2 essay has an underdeveloped concluding position.',
          recordedAt: Date.now(),
        });
      }
      if (we.task2Result.isUnderlength) {
        observations.push({
          id: `obs_wri_t2_length_${Date.now()}`,
          skill: 'writing',
          taskType: 'task2',
          focusArea: 'word_count_compliance',
          hypothesisOnly: false,
          observedEvidence: `Task 2 essay was underlength (${we.task2Result.wordCount} words vs 250 min).`,
          recordedAt: Date.now(),
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. SPEAKING OBSERVATIONS
  // ---------------------------------------------------------------------------
  const latestSpeaking = speakingResults[speakingResults.length - 1];
  if (latestSpeaking?.criterionEstimates) {
    const ce = latestSpeaking.criterionEstimates;
    if (ce.fc && ce.fc < 6.5) {
      observations.push({
        id: `obs_spk_fc_${Date.now()}`,
        skill: 'speaking',
        criterion: 'fc',
        hypothesisOnly: false,
        observedEvidence: `Fluency score is Band ${ce.fc}. Needs practice with connective discourse markers.`,
        recordedAt: Date.now(),
      });
    }
    if (ce.gra && ce.gra < 6.5) {
      observations.push({
        id: `obs_spk_gra_${Date.now()}`,
        skill: 'speaking',
        criterion: 'gra',
        hypothesisOnly: false,
        observedEvidence: `Grammatical range is Band ${ce.gra}. Needs practice with subordinate clauses.`,
        recordedAt: Date.now(),
      });
    }
  }

  return observations;
}

/**
 * Generates up to 3 prioritized actions based on observations and published catalog
 *
 * @param {Object} params
 * @param {Array<Object>} params.observations
 * @param {string|number} [params.targetBand=7.5]
 * @param {'en'|'uz'} [params.locale='en']
 * @returns {Array<Object>} List of max 3 prioritized actionable recommendations
 */
export function generatePrioritizedActionPlan({
  observations = [],
  targetBand = 7.5,
  locale = 'en',
}) {
  const publishedSets = listContentSets({ status: 'published' });
  const actions = [];

  // Sort observations to address non-hypotheses first, then highest error rates
  const sortedObs = [...observations].sort((a, b) => {
    if (a.hypothesisOnly && !b.hypothesisOnly) return 1;
    if (!a.hypothesisOnly && b.hypothesisOnly) return -1;
    return (b.errorRate || 0) - (a.errorRate || 0);
  });

  for (const obs of sortedObs) {
    if (actions.length >= 3) break;

    // Find an appropriate published drill in the target skill
    const matchingSet = publishedSets.find((cs) => {
      if (cs.skill !== obs.skill) return false;
      if (cs.scope !== 'drill') return false;
      // Match question type if specified
      if (obs.questionFamily) {
        return cs.sections?.some((s) => s.questions?.some((q) => q.type === obs.questionFamily));
      }
      return true;
    }) || publishedSets.find((cs) => cs.skill === obs.skill);

    if (matchingSet) {
      let titleEn = '';
      let titleUz = '';
      let reasonEn = '';
      let reasonUz = '';

      if (obs.skill === 'reading') {
        titleEn = `Reading Focus: ${matchingSet.title}`;
        titleUz = `Reading mashqi: ${matchingSet.title}`;
        reasonEn = obs.observedEvidence + (obs.hypothesisOnly ? ' (Preliminary observation).' : '');
        reasonUz = `Reading bo'yicha aniqlangan kamchilik: ${obs.observedEvidence}`;
      } else if (obs.skill === 'listening') {
        titleEn = `Listening Drill: ${matchingSet.title}`;
        titleUz = `Listening mashqi: ${matchingSet.title}`;
        reasonEn = obs.observedEvidence + ' Explore whether this is due to accent, attention, or spelling.';
        reasonUz = `Listening bo'yicha aniqlangan xatolik: ${obs.observedEvidence}`;
      } else if (obs.skill === 'writing') {
        titleEn = `Writing Practice: ${matchingSet.title}`;
        titleUz = `Writing mashqi: ${matchingSet.title}`;
        reasonEn = obs.observedEvidence;
        reasonUz = `Writing bo'yicha aniqlangan kamchilik: ${obs.observedEvidence}`;
      } else if (obs.skill === 'speaking') {
        titleEn = 'Speaking Fluency & Discourse Workout';
        titleUz = 'Speaking: Ravonlik va Bog\'lovchi So\'zlar Mashqi';
        reasonEn = obs.observedEvidence;
        reasonUz = `Speaking bo'yicha tavsiya: ${obs.observedEvidence}`;
      }

      actions.push({
        id: `act_${obs.id}`,
        skill: obs.skill,
        title: locale === 'uz' ? titleUz : titleEn,
        reason: locale === 'uz' ? reasonUz : reasonEn,
        estimatedMinutes: matchingSet.timingPolicy?.durationMinutes || 15,
        targetContentSetId: matchingSet.id,
        navTarget: {
          tab: obs.skill,
          contentSetId: matchingSet.id,
        },
        hypothesisOnly: Boolean(obs.hypothesisOnly),
        evidenceReference: obs.observedEvidence,
      });
    }
  }

  // If candidate has few or no errors yet, provide foundational practice across skills
  if (actions.length < 3) {
    const fallbackSkills = ['reading', 'listening', 'writing'];
    for (const skill of fallbackSkills) {
      if (actions.length >= 3) break;
      if (actions.some((a) => a.skill === skill)) continue;

      const set = publishedSets.find((cs) => cs.skill === skill && cs.scope === 'drill') ||
                  publishedSets.find((cs) => cs.skill === skill);
      if (set) {
        actions.push({
          id: `act_foundation_${skill}_${Date.now()}`,
          skill,
          title: locale === 'uz' ? `${skill.toUpperCase()} Asosiy Mashqi: ${set.title}` : `${skill.toUpperCase()} Foundation Drill: ${set.title}`,
          reason: locale === 'uz' ? 'Imtihon tayyorgarligi bo\'yicha muntazam mashq.' : 'Scheduled skill reinforcement to maintain consistent accuracy.',
          estimatedMinutes: set.timingPolicy?.durationMinutes || 20,
          targetContentSetId: set.id,
          navTarget: {
            tab: skill,
            contentSetId: set.id,
          },
          hypothesisOnly: false,
          evidenceReference: 'Proactive multi-skill study schedule.',
        });
      }
    }
  }

  return actions.slice(0, 3);
}

/**
 * Calculates Full 4-Skill Mock Exam Bundle Score
 *
 * @param {Object} params
 * @param {Object} [params.listeningResult]
 * @param {Object} [params.readingResult]
 * @param {Object} [params.writingResult]
 * @param {Object} [params.speakingResult]
 * @returns {Object} Complete or provisional 4-skill bundle score
 */
export function calculateFullMockBundleScore({
  listeningResult = null,
  readingResult = null,
  writingResult = null,
  speakingResult = null,
} = {}) {
  const lBand = listeningResult?.bandEstimate ?? null;
  const rBand = readingResult?.bandEstimate ?? null;
  const wBand = writingResult?.bandEstimate ?? null;
  const sBand = speakingResult?.bandEstimate ?? speakingResult?.provisionalBand ?? null;

  const skillsPresent = {
    listening: lBand !== null,
    reading: rBand !== null,
    writing: wBand !== null,
    speaking: sBand !== null,
  };

  const missingSkills = Object.keys(skillsPresent).filter((k) => !skillsPresent[k]);
  const isComplete = missingSkills.length === 0;

  if (!isComplete) {
    return {
      isComplete: false,
      overallBand: null,
      overallRaw: null,
      skills: {
        listening: lBand,
        reading: rBand,
        writing: wBand,
        speaking: sBand,
      },
      missingSkills,
      statusNote: `Full Mock Bundle requires all 4 skills. Currently missing: ${missingSkills.join(', ')}.`,
      limitations: [
        'An overall IELTS band cannot be certified without completing Listening, Reading, Writing, and Speaking.',
      ],
    };
  }

  // Calculate arithmetic mean of the four skills
  const sum = Number(lBand) + Number(rBand) + Number(wBand) + Number(sBand);
  const rawAverage = sum / 4;
  const overallBand = snapToIELTSBand(rawAverage);

  return {
    isComplete: true,
    overallBand,
    overallRaw: Math.round(rawAverage * 100) / 100,
    skills: {
      listening: Number(lBand),
      reading: Number(rBand),
      writing: Number(wBand),
      speaking: Number(sBand),
    },
    missingSkills: [],
    roundingExplanation: `Official IELTS arithmetic average (${lBand} + ${rBand} + ${wBand} + ${sBand}) / 4 = ${rawAverage.toFixed(3)}, rounded up to nearest half-band: ${overallBand}.`,
    limitations: [
      'Practice estimate based on computer-delivered mock exam results.',
      'Form difficulty is calibrated against standard IELTS band descriptors.',
    ],
  };
}
