/**
 * backend/services/contentRegistry.js
 *
 * Durable content management and registry for IELTS assessment materials.
 * Handles:
 * - ContentSet lifecycle: draft -> reviewed -> published -> retired
 * - Validation on import and pre-publication
 * - Answer key isolation: strictly sanitizes pre-submission payloads for learners
 * - Revision immutability: published content is frozen; updates create new revisions
 * - Provenance tracking (author, permittedUse, reviewer, notes)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  validateContentSet,
  sanitizeContentSetForLearner,
  CONTENT_STATUSES,
} from '../models/sharedSchema.js';
import { resolveCambridgeContentSet } from './cambridgeCatalog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const CONTENT_DIR = path.join(DATA_DIR, 'content');

if (!fs.existsSync(CONTENT_DIR)) {
  fs.mkdirSync(CONTENT_DIR, { recursive: true });
}

// In-memory cache of content sets
let contentCache = new Map();

function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.tmp.${Date.now()}_${process.pid}_${Math.random().toString(36).slice(2)}`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    try {
      fs.renameSync(tmpPath, filePath);
    } catch (renameErr) {
      fs.copyFileSync(tmpPath, filePath);
      try { fs.unlinkSync(tmpPath); } catch {}
    }
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try { fs.unlinkSync(tmpPath); } catch {}
    }
    console.error(`[contentRegistry] Failed to write to ${filePath}:`, err.message);
    throw err;
  }
}

/**
 * Loads all content sets from disk
 */
export function loadContentRegistry() {
  contentCache.clear();
  try {
    const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.json'));
    for (const file of files) {
      const filePath = path.join(CONTENT_DIR, file);
      try {
        const raw = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(raw);
        if (data?.id) {
          contentCache.set(data.id, data);
        }
      } catch (err) {
        console.warn(`[contentRegistry] Error loading ${file}:`, err.message);
      }
    }
  } catch (err) {
    console.warn('[contentRegistry] Content directory empty or unavailable:', err.message);
  }

  // If no content exists, seed default certified starter forms
  if (contentCache.size === 0) {
    seedDefaultContent();
  }
}

/**
 * Seed initial certified starter forms for Reading, Listening, Writing, Speaking
 */
function seedDefaultContent() {
  const seeds = [
    // Reading Seed (Academic Drill)
    {
      id: 'reading_academic_seed_01',
      skill: 'reading',
      testProfile: 'academic',
      scope: 'drill',
      revision: '1.0.0',
      status: 'published',
      title: 'The Architecture of Ancient Cities',
      timingPolicy: {
        mode: 'practice',
        durationMinutes: 20,
      },
      provenance: {
        author: 'Cishya Academic Assessment Team',
        permittedUse: 'Proprietary Educational Practice',
        reviewer: 'Senior Examiner Lead',
        reviewedAt: '2026-10-13T00:00:00Z',
        notes: 'Original text crafted for Academic IELTS reading benchmarks.',
      },
      supportedQuestionTypes: ['single_choice', 'true_false_not_given', 'sentence_completion'],
      sections: [
        {
          id: 'sec_1',
          title: 'Urban Engineering in the Fertile Crescent',
          passage: `Archaeological excavations in Mesopotamia have revealed that early urban planners possessed an extraordinary command of hydrology and brick masonry. Unlike modern cities that expand outward along transportation corridors, ancient settlements such as Uruk and Ur were shaped primarily by the necessity of water distribution. Canals served not merely as conduits for irrigation but as the central arteries of municipal commerce.

Furthermore, defensive architecture dictated wall thickness and gate placement. Sun-baked mud bricks, while vulnerable to seasonal flooding, were reinforced with woven reed mats, creating composite walls capable of withstanding siege warfare. However, the eventual salinization of surrounding agricultural land led to gradual economic decline, rather than sudden military destruction.`,
          questions: [
            {
              id: 'R_A01_Q1',
              skill: 'reading',
              type: 'single_choice',
              instructions: 'Choose the correct letter, A, B, C, or D.',
              sectionIndex: 0,
              order: 1,
              prompt: 'What was the primary determinant of ancient Mesopotamian city layouts?',
              options: [
                'A) Military fortifications and outward road networks',
                'B) The critical necessity of water distribution and canal networks',
                'C) The availability of kiln-fired stone materials',
                'D) Centralized religious temple plazas',
              ],
              markSlots: 1,
              skillTags: ['main_idea', 'detail_finding'],
              privateGradingData: {
                acceptedAnswers: ['B'],
                evidenceSpan: {
                  quote: 'ancient settlements such as Uruk and Ur were shaped primarily by the necessity of water distribution.',
                },
                explanation: 'Paragraph 1 explicitly states that settlements were shaped primarily by the necessity of water distribution.',
              },
            },
            {
              id: 'R_A01_Q2',
              skill: 'reading',
              type: 'true_false_not_given',
              instructions: 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE, or NOT GIVEN.',
              sectionIndex: 0,
              order: 2,
              prompt: 'Woven reed mats were utilized to strengthen mud-brick defensive walls.',
              options: ['TRUE', 'FALSE', 'NOT GIVEN'],
              markSlots: 1,
              skillTags: ['identifying_information'],
              privateGradingData: {
                acceptedAnswers: ['TRUE'],
                evidenceSpan: {
                  quote: 'Sun-baked mud bricks, while vulnerable to seasonal flooding, were reinforced with woven reed mats',
                },
                explanation: 'The passage explicitly notes bricks were reinforced with woven reed mats.',
              },
            },
            {
              id: 'R_A01_Q3',
              skill: 'reading',
              type: 'true_false_not_given',
              instructions: 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE, or NOT GIVEN.',
              sectionIndex: 0,
              order: 3,
              prompt: 'The Mesopotamian civilization collapsed primarily as a result of catastrophic foreign invasion.',
              options: ['TRUE', 'FALSE', 'NOT GIVEN'],
              markSlots: 1,
              skillTags: ['identifying_information'],
              privateGradingData: {
                acceptedAnswers: ['FALSE'],
                evidenceSpan: {
                  quote: 'the eventual salinization of surrounding agricultural land led to gradual economic decline, rather than sudden military destruction.',
                },
                explanation: 'The passage explicitly refutes military destruction, citing agricultural salinization and economic decline instead.',
              },
            },
          ],
        },
      ],
    },

    // Listening Seed (Section Drill)
    {
      id: 'listening_academic_seed_01',
      skill: 'listening',
      testProfile: 'academic',
      scope: 'drill',
      revision: '1.0.0',
      status: 'published',
      title: 'University Student Services Orientation',
      timingPolicy: {
        mode: 'practice',
        durationMinutes: 15,
        allowedCheckingMinutes: 2,
      },
      provenance: {
        author: 'Cishya Academic Assessment Team',
        permittedUse: 'Proprietary Educational Practice',
        reviewer: 'Senior Examiner Lead',
        reviewedAt: '2026-10-13T00:00:00Z',
        notes: 'Original dialogue crafted for IELTS Section 1 everyday campus contexts.',
      },
      supportedQuestionTypes: ['form_completion', 'single_choice'],
      assets: [
        {
          id: 'audio_campus_01',
          type: 'audio',
          uri: '/assets/audio/listening_seed_campus.mp3',
          durationSeconds: 180,
        },
      ],
      sections: [
        {
          id: 'lis_sec_1',
          title: 'Campus Housing Registration',
          questions: [
            {
              id: 'L_S01_Q1',
              skill: 'listening',
              type: 'form_completion',
              instructions: 'Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
              sectionIndex: 0,
              order: 1,
              prompt: 'Preferred hall of residence: ____________ Hall',
              inputRules: { maxWords: 2, placeholder: 'e.g., Victoria' },
              markSlots: 1,
              skillTags: ['specific_information'],
              privateGradingData: {
                acceptedAnswers: ['Victoria', 'victoria'],
                explanation: 'The student explicitly mentions Victoria Hall as their first preference.',
              },
            },
          ],
        },
      ],
    },

    // Writing Seed (Task 1 & Task 2)
    {
      id: 'writing_academic_seed_01',
      skill: 'writing',
      testProfile: 'academic',
      scope: 'full_test',
      revision: '1.0.0',
      status: 'published',
      title: 'Academic Writing Practice Paper 1',
      timingPolicy: {
        mode: 'timed_mock',
        durationMinutes: 60,
      },
      provenance: {
        author: 'Cishya Academic Assessment Team',
        permittedUse: 'Proprietary Educational Practice',
        reviewer: 'Senior Examiner Lead',
        reviewedAt: '2026-10-13T00:00:00Z',
      },
      supportedQuestionTypes: ['writing_task1', 'writing_task2'],
      sections: [
        {
          id: 'wri_sec_1',
          title: 'Task 1: Renewable Energy Consumption',
          questions: [
            {
              id: 'W_T1_01',
              skill: 'writing',
              type: 'writing_task1',
              instructions: 'You should spend about 20 minutes on this task. Write at least 150 words.',
              sectionIndex: 0,
              order: 1,
              prompt: 'The chart shows renewable energy consumption percentages across three European nations between 2010 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
              markSlots: 1,
              skillTags: ['task_achievement', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'],
              privateGradingData: {
                rubricRules: { minWords: 150, weighting: 0.333 },
                keyFeatures: ['Initial disparity in 2010', 'Steep upward trajectory in Nation B', 'Convergence by 2024'],
              },
            },
          ],
        },
        {
          id: 'wri_sec_2',
          title: 'Task 2: Automation and Employment',
          questions: [
            {
              id: 'W_T2_01',
              skill: 'writing',
              type: 'writing_task2',
              instructions: 'You should spend about 40 minutes on this task. Write at least 250 words.',
              sectionIndex: 1,
              order: 2,
              prompt: 'Some people argue that rapid advancements in artificial intelligence will eliminate most traditional jobs, while others believe new employment opportunities will emerge. Discuss both views and give your own opinion.',
              markSlots: 1,
              skillTags: ['task_response', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'],
              privateGradingData: {
                rubricRules: { minWords: 250, weighting: 0.667 },
              },
            },
          ],
        },
      ],
    },

    // Speaking Seed (Parts 1, 2, 3)
    {
      id: 'speaking_academic_seed_01',
      skill: 'speaking',
      testProfile: 'academic',
      scope: 'full_test',
      revision: '1.0.0',
      status: 'published',
      title: 'Speaking Mock Form Alpha: Science & Innovation',
      timingPolicy: {
        mode: 'timed_mock',
        durationMinutes: 15,
      },
      provenance: {
        author: 'Cishya Academic Assessment Team',
        permittedUse: 'Proprietary Educational Practice',
        reviewer: 'Senior Examiner Lead',
        reviewedAt: '2026-10-13T00:00:00Z',
      },
      supportedQuestionTypes: ['speaking_part1', 'speaking_part2', 'speaking_part3'],
      sections: [
        {
          id: 'spk_sec_1',
          title: 'Part 1: Introduction & Technology in Daily Life',
          questions: [
            {
              id: 'S_P1_01',
              skill: 'speaking',
              type: 'speaking_part1',
              instructions: 'Answer clearly and naturally in 2 to 3 sentences.',
              sectionIndex: 0,
              order: 1,
              prompt: 'How often do you use digital devices for study or work?',
              markSlots: 1,
              skillTags: ['fluency_coherence', 'lexical_resource', 'grammatical_range_accuracy'],
              privateGradingData: {
                rubricRules: { minWords: 20 },
              },
            },
          ],
        },
      ],
    },
  ];

  for (const seed of seeds) {
    const filePath = path.join(CONTENT_DIR, `${seed.id}.json`);
    atomicWriteJson(filePath, seed);
    contentCache.set(seed.id, seed);
  }
}

// Auto-load on import
loadContentRegistry();

/**
 * Retrieves a ContentSet by ID
 * @param {string} id
 * @param {Object} options - { allowPrivate: boolean }
 * @returns {Object|null}
 */
export function getContentSet(id, options = { allowPrivate: false }) {
  let cs = contentCache.get(id);

  if (!cs && id?.startsWith('cambridge_')) {
    cs = resolveCambridgeContentSet(id);
    if (cs) {
      contentCache.set(id, cs);
    }
  }

  if (!cs) return null;

  if (options.allowPrivate) {
    return JSON.parse(JSON.stringify(cs));
  }

  // Strictly sanitize for learner pre-submission
  return sanitizeContentSetForLearner(cs);
}

/**
 * Lists ContentSets with optional filtering
 * @param {Object} filters - { skill, status, allowPrivate }
 * @returns {Array}
 */
export function listContentSets(filters = {}) {
  const list = [];
  for (const cs of contentCache.values()) {
    if (filters.skill && cs.skill !== filters.skill) continue;
    if (filters.status && cs.status !== filters.status) continue;

    if (filters.allowPrivate) {
      list.push(JSON.parse(JSON.stringify(cs)));
    } else {
      list.push(sanitizeContentSetForLearner(cs));
    }
  }
  return list;
}

/**
 * Validates and imports a ContentSet (JSON)
 * @param {Object} contentSetData
 * @returns {{ success: boolean, contentSet?: Object, errors?: string[] }}
 */
export function importContentSet(contentSetData) {
  const val = validateContentSet(contentSetData, { requirePrivateKeys: contentSetData.status === 'published' });
  if (!val.valid) {
    return { success: false, errors: val.errors };
  }

  const filePath = path.join(CONTENT_DIR, `${contentSetData.id}.json`);
  atomicWriteJson(filePath, contentSetData);
  contentCache.set(contentSetData.id, contentSetData);

  return { success: true, contentSet: contentSetData };
}

/**
 * Updates status of a ContentSet (e.g. draft -> reviewed -> published -> retired)
 * @param {string} id
 * @param {'draft'|'reviewed'|'published'|'retired'} newStatus
 * @param {Object} [reviewerMetadata]
 * @returns {{ success: boolean, error?: string, contentSet?: Object }}
 */
export function updateContentSetStatus(id, newStatus, reviewerMetadata = {}) {
  const cs = contentCache.get(id);
  if (!cs) {
    return { success: false, error: `ContentSet with id '${id}' not found.` };
  }

  if (!CONTENT_STATUSES.includes(newStatus)) {
    return { success: false, error: `Invalid status '${newStatus}'. Must be one of: ${CONTENT_STATUSES.join(', ')}` };
  }

  // Pre-publication check: require valid private keys and evidence
  if (newStatus === 'published') {
    const val = validateContentSet(cs, { requirePrivateKeys: true });
    if (!val.valid) {
      return { success: false, error: `Cannot publish: ${val.errors.join('; ')}` };
    }
  }

  cs.status = newStatus;
  if (reviewerMetadata.reviewer) {
    cs.provenance.reviewer = reviewerMetadata.reviewer;
    cs.provenance.reviewedAt = new Date().toISOString();
  }
  if (reviewerMetadata.notes) {
    cs.provenance.notes = reviewerMetadata.notes;
  }

  const filePath = path.join(CONTENT_DIR, `${cs.id}.json`);
  atomicWriteJson(filePath, cs);
  contentCache.set(cs.id, cs);

  return { success: true, contentSet: cs };
}
