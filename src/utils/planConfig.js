/**
 * utils/planConfig.js
 * Single source of truth for IELTS Prep bundles, entitlements, quotas, and content gates.
 * Shared configuration schema for client application.
 */

export const STARTER_CONTENT = {
  part1Topics: ['work-and-studies', 'hometown-and-area', 'home-and-accommodation'],
  part2Stories: ['person-mentor', 'place-ecotown'],
  part3Topics: ['leadership-society', 'tech-ai-future'],
  shadowingLessons: ['huberman-focus', 'jobs-stanford'],
  defaultExaminer: 'evelyn',
};

export const FEATURE_AVAILABILITY = {
  // Adaptive conversation is defaulted to false until genuinely contextual multi-turn AI conversation is verified
  adaptiveConversation: false,
};

export const PLANS = {
  free: {
    id: 'free',
    name: 'Free — Starter',
    price: 0,
    priceDisplay: '$0',
    period: 'forever',
    description: 'Try the practice. Understand your next step.',
    allowances: {
      answersPerMonth: 5,
      mocksLifetime: 1,
      mocksPerMonth: 0,
      storiesPerMonth: 0,
      conversationMinutesLifetime: 3,
      conversationMinutesPerMonth: 0,
      maxConcurrency: 1,
    },
    features: [
      'Curated starter topics covering Speaking Parts 1, 2, and 3',
      'Unlimited local recording and playback',
      '5 AI-assessed individual answers per month',
      '1 introductory full mock assessment per account',
      'Starter shadowing lessons',
      'Part 2 scratchpad and selected story examples',
      'Default examiner',
      'Basic activity and result history',
      'Local personal notes',
      'Feedback viewed inside the app',
    ],
    limitations: [
      'Full topic bank locked',
      'Examiner persona gauntlet locked',
      'PDF score report export locked',
      'AI custom story generation locked',
    ],
    buttonText: 'Continue with Free',
    isPopular: false,
  },
  plus: {
    id: 'plus',
    name: 'Plus — Daily Practice',
    price: 4.99,
    priceDisplay: '$4.99',
    period: 'month',
    subPrice: '$4.99 / month',
    description: 'Build a consistent speaking routine with feedback you can use.',
    allowances: {
      answersPerMonth: 60,
      mocksLifetime: 0,
      mocksPerMonth: 2,
      storiesPerMonth: 5,
      conversationMinutesLifetime: 0,
      conversationMinutesPerMonth: 30,
      maxConcurrency: 2,
    },
    features: [
      'Full available Speaking topic bank',
      'Unlimited local recording and playback',
      '60 AI-assessed individual answers per billing month',
      '2 full mock assessments per billing month',
      'Full available shadowing/pronunciation practice library',
      'All available examiner personalities',
      'Full Part 2 story frameworks and preparation tools',
      '5 AI story generations per billing month',
      'Personalised practice suggestions based on supported feedback',
      'Criterion trends and recurring weaknesses',
      'Cross-device notes',
      'Downloadable individual feedback reports',
    ],
    limitations: [],
    buttonText: 'Select Plus ($4.99/mo)',
    isPopular: true,
  },
  pro: {
    id: 'pro',
    name: 'Pro — Exam Intensive',
    price: 9.99,
    priceDisplay: '$9.99',
    period: 'month',
    subPrice: '$9.99 / month',
    description: 'Practise more often and track your progress towards test day.',
    allowances: {
      answersPerMonth: 150,
      mocksLifetime: 0,
      mocksPerMonth: 6,
      storiesPerMonth: 15,
      conversationMinutesLifetime: 0,
      conversationMinutesPerMonth: 90,
      maxConcurrency: 3,
    },
    features: [
      'Everything in Plus Tier',
      '150 AI-assessed individual answers per billing month',
      '6 full mock assessments per billing month',
      '15 AI story generations per billing month',
      'Comparisons across assessed attempts',
      'Study planning informed by exam date and recent results',
      'Progress summaries for sharing with a teacher',
    ],
    limitations: [],
    buttonText: 'Select Pro ($9.99/mo)',
    isPopular: false,
  },
};

/**
 * Checks if a specific content item or feature is accessible under a given plan.
 */
export function isContentUnlocked(contentType, contentId, planId = 'free') {
  const plan = planId?.toLowerCase();
  if (plan === 'plus' || plan === 'pro') {
    return true;
  }

  // Free plan checks against starter content
  switch (contentType) {
    case 'part1':
      return STARTER_CONTENT.part1Topics.includes(contentId);
    case 'part2':
    case 'story':
      return STARTER_CONTENT.part2Stories.includes(contentId);
    case 'part3':
      return STARTER_CONTENT.part3Topics.includes(contentId);
    case 'shadowing':
      return STARTER_CONTENT.shadowingLessons.includes(contentId);
    case 'examiner':
      return contentId === STARTER_CONTENT.defaultExaminer;
    case 'pdfReport':
      return false; // Free cannot download PDF reports
    case 'storyGeneration':
      return false; // Free cannot generate custom AI stories
    default:
      return true;
  }
}

/**
 * Calculates the next reset date for a user's quota.
 * - Free tier resets at the start of next calendar month (00:00:00 UTC).
 * - Paid tiers reset at their next monthly billing cycle anchor.
 */
export function calculateNextResetDate(planId = 'free', billingCycleAnchor = null) {
  const now = new Date();
  if (planId === 'plus' || planId === 'pro') {
    if (billingCycleAnchor) {
      const anchor = new Date(billingCycleAnchor);
      if (!isNaN(anchor.getTime())) {
        const nextAnchor = new Date(anchor);
        while (nextAnchor <= now) {
          nextAnchor.setMonth(nextAnchor.getMonth() + 1);
        }
        return nextAnchor.toISOString();
      }
    }
    // Fallback: 30 days from now
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return nextMonth.toISOString();
  }

  // Free tier: 1st of next calendar month at 00:00:00 UTC
  const nextMonthUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0, 0));
  return nextMonthUtc.toISOString();
}

export const LOCKED_FEATURE_DETAILS = {
  'shadowing-library': {
    id: 'shadowing-library',
    name: 'Full Shadowing Library',
    benefit: 'Practise with the complete collection of available lessons and native speaker video breakdowns.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'lessons',
  },
  'examiner-personalities': {
    id: 'examiner-personalities',
    name: 'All Examiner Personalities',
    benefit: 'Practise with diverse examiner styles: strict Dr. Evelyn Reed, stoic Marcus Vance, deceptive Chloe Jenkins, and fast-paced Alistair Campbell.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'examiners',
  },
  'speaking-topic-bank': {
    id: 'speaking-topic-bank',
    name: 'Full Speaking Topic Bank',
    benefit: 'Access all 40+ forecast topics and in-depth discussion themes across Speaking Parts 1, 2, and 3.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'topics',
  },
  'part2-story-frameworks': {
    id: 'part2-story-frameworks',
    name: 'Full Part 2 Story Frameworks',
    benefit: 'Master all versatile story archetypes that adapt to any unexpected IELTS Part 2 cue card.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'story frameworks',
  },
  'story-generator': {
    id: 'story-generator',
    name: 'AI Custom Story Generator',
    benefit: 'Generate tailored Band 8+ story drafts incorporating your personal experiences, turning points, and vocabulary.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'story generations',
  },
  'pdf-reports': {
    id: 'pdf-reports',
    name: 'Downloadable Feedback Reports',
    benefit: 'Download formatted PDF practice diagnostic reports with complete criterion breakdowns and examiner corrections.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'reports',
  },
  'criterion-trends': {
    id: 'criterion-trends',
    name: 'Criterion Trends & Recurring Weaknesses',
    benefit: 'Identify recurring grammar slips, pacing patterns, and lexical trends across consecutive speaking sessions.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus and Pro',
    allowanceUnit: 'trend analysis',
  },
  'attempt-comparisons': {
    id: 'attempt-comparisons',
    name: 'Comparisons Across Assessed Attempts',
    benefit: 'Inspect side-by-side attempt comparisons on identical or similar topics to measure fluency and accuracy progress.',
    minPlan: 'pro',
    minPlanLabel: 'Included in Pro',
    allowanceUnit: 'comparisons',
  },
  'study-planning': {
    id: 'study-planning',
    name: 'Exam-Date Informed Study Planning',
    benefit: 'Receive dynamic weekly practice pacing and focus areas calibrated directly to your upcoming exam date.',
    minPlan: 'pro',
    minPlanLabel: 'Included in Pro',
    allowanceUnit: 'study plan',
  },
  'teacher-summaries': {
    id: 'teacher-summaries',
    name: 'Progress Summaries for Teacher',
    benefit: 'Generate structured candidate progress reports formatted for sharing with an IELTS tutor or teacher.',
    minPlan: 'pro',
    minPlanLabel: 'Included in Pro',
    allowanceUnit: 'summaries',
  },
  'adaptive-conversation': {
    id: 'adaptive-conversation',
    name: 'Adaptive AI Conversation',
    benefit: 'Real-time multi-turn conversational IELTS speaking practice with adaptive examiner follow-up questions.',
    minPlan: null,
    minPlanLabel: 'Coming Soon to All Tiers',
    comingSoon: true,
    comingSoonNote: 'Adaptive AI conversation is currently in active development. It is coming soon and will be made available to all tiers when ready; it is not yet available on any plan and upgrading will not unlock it.',
    allowanceUnit: 'conversation minutes',
  },
  'answers-quota': {
    id: 'answers-quota',
    name: 'AI Individual Answer Assessments',
    benefit: 'Receive instant AI scoring across Fluency, Lexical Resource, Grammar, and Pronunciation with actionable corrections.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus (60/mo) and Pro (150/mo)',
    allowanceUnit: 'assessments',
  },
  'mock-quota': {
    id: 'mock-quota',
    name: 'Full IELTS Mock Exam Assessments',
    benefit: 'Complete timed 11–14 minute full mock exams with 3D avatar examiner and comprehensive TRF-style diagnostic report.',
    minPlan: 'plus',
    minPlanLabel: 'Included in Plus (2/mo) and Pro (6/mo)',
    allowanceUnit: 'mock exams',
  },
};

export default {
  STARTER_CONTENT,
  FEATURE_AVAILABILITY,
  PLANS,
  LOCKED_FEATURE_DETAILS,
  isContentUnlocked,
  calculateNextResetDate,
};
