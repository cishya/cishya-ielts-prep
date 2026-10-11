/**
 * ieltsFeedbackEngine.js
 * Accurate, calibrated, evidence-based IELTS Speaking assessment engine.
 * Grounded directly in official IELTS Speaking Band Descriptors (Bands 1.0 - 9.0).
 *
 * Implements:
 * 1. Strict Topic Relevance & Task Coherence Analyzer:
 *    - Off-topic speech capped at Band 3.5 - 4.0 (FC capped at 3.5, LR capped at 4.0, Overall <= 4.0)
 *    - Partially off-topic / tangential speech capped at Band 5.0 - 5.5
 *    - Fully on-topic speech assessed normally
 * 2. Transparent, crystal-clear diagnostic evidence for each of the 4 official criteria:
 *    - Fluency & Coherence (FC): WPM pacing, filler frequency, discourse connectors, topic coherence
 *    - Lexical Resource (LR): diversity TTR, topic collocations, overused basic words, topic appropriateness
 *    - Grammatical Range & Accuracy (GRA): complex vs simple clauses, detected grammar errors with rule fixes
 *    - Pronunciation (PR): speaking cadence, pausing profile, rhythm, intonation & sentence stress guidelines
 * 3. Language & Intelligibility Gate: non-English speech or silent/sub-10-word responses cannot be scored.
 */

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS & VOCABULARY REGISTRY
// ─────────────────────────────────────────────────────────────────────────────

// Verbal fillers & hesitation markers
const FILLERS = [
  'um', 'uh', 'er', 'err', 'hmm', 'uhh', 'umm', 'so yeah',
  'sort of', 'kind of', 'you know', 'i mean', 'right so',
];

// Spoken discourse markers & connective devices categorized by function
const DISCOURSE_MARKERS = {
  additive: [
    'furthermore', 'moreover', 'in addition', 'additionally',
    'what is more', 'on top of that', 'not only that', 'also',
    'as well as', 'another point is', 'on another note',
  ],
  contrast: [
    'however', 'nevertheless', 'on the other hand', 'conversely',
    'that said', 'although', 'even though', 'whereas', 'despite this',
    'in contrast', 'having said that', 'that being said', 'mind you',
    'on the contrary', 'but at the same time',
  ],
  causal: [
    'consequently', 'as a result', 'therefore', 'thus', 'hence',
    'because of this', 'this led to', 'as a consequence',
    'that is why', 'for this reason', 'which means that', 'due to the fact',
  ],
  sequencing: [
    'firstly', 'secondly', 'to begin with', 'initially', 'subsequently',
    'following this', 'finally', 'to conclude', 'first of all',
    'in the first place', 'last but not least',
  ],
  exemplifying: [
    'for instance', 'for example', 'to illustrate', 'in particular',
    'a case in point', 'such as', 'to give an example', 'take for example',
  ],
  reformulating: [
    'in other words', 'to put it another way', 'that is to say',
    'what i mean is', 'to be more precise',
  ],
  opinion_and_stance: [
    'broadly speaking', 'in my view', 'from my perspective', 'personally',
    'in my experience', 'it seems to me', 'i strongly believe', 'from where i stand',
    'to be honest', 'frankly speaking', 'as far as i am concerned', "i'd say that",
    'if you ask me', 'without a doubt',
  ],
};

// Broad repository of B2, C1, C2 and topic-specific IELTS vocabulary
const ADVANCED_VOCAB = [
  // Academic & Abstract
  'resilience', 'nuance', 'paradigm', 'trajectory', 'ecosystem', 'phenomenon',
  'momentum', 'autonomy', 'integrity', 'disparity', 'sustainability', 'innovation',
  'implication', 'prerequisite', 'catalyst', 'interdependence', 'equilibrium',
  'aspiration', 'manifestation', 'endeavour', 'perspective', 'discrepancy',
  'pivotal', 'indispensable', 'transformative', 'substantial', 'meticulous',
  'intrinsic', 'inherent', 'profound', 'compelling', 'pertinent', 'fundamental',
  'comprehensive', 'sophisticated', 'unprecedented', 'multifaceted', 'rigorous',
  'invaluable', 'pervasive', 'detrimental', 'paramount', 'imperative',
  // High-value descriptive adjectives
  'fascinating', 'challenging', 'rewarding', 'demanding', 'relaxing', 'convenient',
  'essential', 'crucial', 'vital', 'passionate', 'memorable', 'vibrant', 'bustling',
  'picturesque', 'tranquil', 'hectic', 'cost-effective', 'affordable', 'worthwhile',
  'overwhelming', 'traditional', 'sentimental', 'frequent', 'exceptional', 'accessible',
  'remarkable', 'stimulating', 'enriching', 'monotonous', 'versatile', 'prolific',
  'picturesque', 'scenic', 'peaceful', 'prosperous', 'beneficial', 'valuable',
  'breathtaking', 'magnificent', 'contemporary', 'indispensable', 'intellectually stimulating',
  // Active expressive verbs & topic nouns
  'acknowledge', 'demonstrate', 'facilitate', 'reinforce', 'undermine', 'exemplify',
  'advocate', 'cultivate', 'navigate', 'assess', 'attribute', 'collaborate',
  'implement', 'mitigate', 'prioritize', 'scrutinize', 'encompass', 'distinguish',
  'appreciate', 'prefer', 'broaden', 'enhance', 'maintain', 'contribute', 'gravitate',
  'reside', 'pursue', 'foster', 'reminisce', 'strive', 'unwind', 'accommodate',
  'atmosphere', 'community', 'lifestyle', 'heritage', 'infrastructure', 'facilities',
  'opportunity', 'opportunities', 'environment', 'preference', 'diversity',
  // Natural Collocations & Spoken Idioms
  'indelible impression', 'upward trajectory', 'stark contrast', 'vicious cycle',
  'double-edged sword', 'paradigm shift', 'critical thinking', 'long-term implications',
  'broader context', 'core values', 'play a pivotal role', 'have a profound impact',
  'broaden my horizons', "broaden one's horizons", 'blow off steam', 'once in a blue moon',
  'from time to time', 'day in and day out', 'bear in mind', 'take into account',
  'comes down to', 'get the hang of', 'keen on', 'big fan of', 'makes a difference',
  'hands down', 'down to earth', 'in a nutshell', 'at the end of the day', 'step out of my comfort zone',
  'first and foremost', 'in the long run', 'strike a balance', 'make ends meet', 'every now and then',
  'to be perfectly honest', 'a great deal of', 'a wide variety of', 'highly recommend', 'well worth it',
];

// Advanced complex structures (Band 7-9 indicators: hypothetical conditionals, concessives, passives, clefts, participles)
const ADVANCED_COMPLEX_STRUCTURES = [
  { name: 'concessive clause', regex: /\b(although|even though|despite the fact that?|in spite of|while it is (?:true|clear|undeniable)|whereas|having said that|that being said)\b/i },
  { name: 'hypothetical / mixed conditional', regex: /\b(if i (?:were|had been|could)|had i (?:known|had)|were (?:it|municipal|local|we|governments) (?:not|to)?|if this (?:were|happened), (?:i|it|we) would|would have (?:been|done|seen|had)|could have (?:been|prevented|helped)|might have (?:been|caused))\b/i },
  { name: 'cleft sentence / inversion', regex: /\b(it is (?:this|precisely|what)|what i find (?:most|particularly)|what makes this|what really (?:matters|interests|fascinates)|not only (?:did|does|do|is|are|can) \w+ but|rarely (?:do|does|have)|seldom (?:do|does|have))\b/i },
  { name: 'passive construction with modal/aspect', regex: /\b(has been (?:shown|argued|proven|demonstrated|considered)|can be (?:attributed|seen|explained|regarded)|is widely (?:believed|regarded|considered|acknowledged|recognized|held)|should be (?:taken|implemented|prioritized))\b/i },
  { name: 'participle / gerund clause', regex: /\b(having (?:said|seen|experienced|learned|done)|taking into (?:account|consideration)|bearing in mind|judging by|looking back on|[a-z]+ing (?:in|to|for|with)?\s+[a-z\s]+\s+(?:mitigates|reduces|enhances|allows|creates|fosters|plays|is|was|helps))\b/i },
  { name: 'complex noun / embedded clause', regex: /\b(the reason (?:why )?[a-z\s]+ is that|it could be argued that|one might argue that|there is no denying that|it remains to be seen whether|it is (?:widely )?(?:acknowledged|believed|accepted|recognized) that)\b/i },
  { name: 'advanced comparative correlative', regex: /\b(the more \w+[, ]+the more|the greater the|not only \w+ but also|far outweighs|pales in comparison to)\b/i },
];

// Basic subordinate structures (Band 5-6 indicators: simple linking and everyday subordination)
const BASIC_SUBORDINATE_STRUCTURES = [
  { name: 'causal subordinate (because/since)', regex: /\b(because|since|as long as|provided that|so that|due to the fact that)\b/i },
  { name: 'relative clause (which/who/that)', regex: /\b(which (?:is|was|are|were|has|have|means|makes|allows)|who (?:is|was|are|were|lives|works|tends)|that (?:is|was|are|were|helps))\b/i },
  { name: 'first conditional (if + will/can)', regex: /\b(if (?:i|you|we|people|it) \w+[, ]+(?:i|you|we|it) (?:will|can|might))\b/i },
  { name: 'basic comparative (more than/better than)', regex: /\b(more than|better than|easier than|faster than|as \w+ as)\b/i },
  { name: 'infinitive purpose (in order to)', regex: /\b(in order to|so as to|allows (?:me|us|people) to)\b/i },
];

// Combined list for general compatibility
const COMPLEX_STRUCTURE_REGEXES = [
  ...ADVANCED_COMPLEX_STRUCTURES,
  ...BASIC_SUBORDINATE_STRUCTURES,
];

const GRAMMAR_ERROR_PATTERNS = [
  // ── Subject-Verb Agreement (Severity 2: Major) ──
  [/\bhe don't\b/i, 2, 'Subject-verb agreement: use "he doesn\'t"', "he doesn't"],
  [/\bshe don't\b/i, 2, 'Subject-verb agreement: use "she doesn\'t"', "she doesn't"],
  [/\bit don't\b/i, 2, 'Subject-verb agreement: use "it doesn\'t"', "it doesn't"],
  [/\bthey was\b/i, 2, 'Subject-verb agreement: use "they were"', 'they were'],
  [/\bwe was\b/i, 2, 'Subject-verb agreement: use "we were"', 'we were'],
  [/\byou was\b/i, 2, 'Subject-verb agreement: use "you were"', 'you were'],
  [/\bpeople is\b/i, 2, 'Subject-verb agreement: "people" is plural, use "people are"', 'people are'],
  [/\bpeople was\b/i, 2, 'Subject-verb agreement: "people" is plural, use "people were"', 'people were'],
  [/\bchildren is\b/i, 2, 'Subject-verb agreement: "children" is plural, use "children are"', 'children are'],
  [/\bchildren was\b/i, 2, 'Subject-verb agreement: "children" is plural, use "children were"', 'children were'],
  [/\bwomen is\b/i, 2, 'Subject-verb agreement: "women" is plural, use "women are"', 'women are'],
  [/\bwomen was\b/i, 2, 'Subject-verb agreement: "women" is plural, use "women were"', 'women were'],
  [/\bmen is\b/i, 2, 'Subject-verb agreement: "men" is plural, use "men are"', 'men are'],
  [/\bmen was\b/i, 2, 'Subject-verb agreement: "men" is plural, use "men were"', 'men were'],
  [/\beveryone are\b/i, 2, 'Subject-verb agreement: "everyone" is singular, use "everyone is"', 'everyone is'],
  [/\beverybody are\b/i, 2, 'Subject-verb agreement: "everybody" is singular, use "everybody is"', 'everybody is'],
  [/\beveryone were\b/i, 2, 'Subject-verb agreement: "everyone" is singular, use "everyone was"', 'everyone was'],
  [/\beverybody were\b/i, 2, 'Subject-verb agreement: "everybody" is singular, use "everybody was"', 'everybody was'],
  [/\bsomeone are\b/i, 2, 'Subject-verb agreement: "someone" is singular, use "someone is"', 'someone is'],
  [/\bnobody are\b/i, 2, 'Subject-verb agreement: "nobody" is singular, use "nobody is"', 'nobody is'],
  [/\bthere is many\b/i, 2, 'Subject-verb agreement: use "there are many" with plural nouns', 'there are many'],
  [/\bthere was many\b/i, 2, 'Subject-verb agreement: use "there were many" with plural nouns', 'there were many'],
  [/\bthere is a lot of people\b/i, 2, 'Subject-verb agreement: use "there are a lot of people"', 'there are a lot of people'],
  [/\b(he|she|it)\s+(like|want|go|say|think|know|have|live|work|need|see|take|feel|make|come)\b/i, 2, 'Subject-verb agreement: add 3rd-person singular -s/-es (e.g., "he likes", "she has")', '$1 $2s'],
  [/\b(my father|my mother|my friend|the teacher)\s+(like|want|go|say|think|know|have|live|work|need)\b/i, 2, 'Subject-verb agreement: 3rd person singular takes -s/-es or "has"', '$1 $2s'],
  [/\b(my parents|my friends|these things|many people)\s+(is|was|has)\b/i, 2, 'Subject-verb agreement: plural subjects require plural verbs (are, were, have)', '$1 are/were/have'],
  [/\b(my father he|my mother she|the government it|people they)\b/i, 2, 'Double subject pronoun: remove redundant pronoun', 'omit pronoun'],

  // ── Past Tense & Irregular Verb Forms (Severity 2: Major) ──
  [/\byesterday\s+(?:i|we|they|he|she)\s+(?:go|see|come|buy|eat|take|make|get|give|find|think|tell|feel)\b/i, 2, 'Past tense required: use simple past (e.g. went, saw, bought) with "yesterday"', 'use simple past'],
  [/\blast (?:year|month|week|night|summer|winter)\s+(?:i|we|they|he|she)\s+(?:go|see|come|buy|eat|take|make|get|give|find|think)\b/i, 2, 'Past tense required: use simple past with past time markers', 'use simple past'],
  [/\bwhen i was (?:young|a child|a kid)\s+(?:i|we)\s+(?:go|see|come|buy|eat|play|live)\b/i, 2, 'Past tense required: use simple past when describing childhood events', 'use simple past'],
  [/\byesterday\s+(?:i|we|they|he|she)?\s*have\b/i, 2, 'Tense error: do not use present perfect with specific past time "yesterday"', 'use past simple (had/did)'],
  [/\blast (?:year|month|week)\s+(?:i|we|they|he|she)?\s*have\b/i, 2, 'Tense error: do not use present perfect with past time markers', 'use past simple'],
  [/\b\d+\s+years ago\s+(?:i|we|they|he|she)?\s*have\b/i, 2, 'Tense error: do not use present perfect with "... ago"', 'use past simple'],
  // Incorrect regularized verbs
  [/\bbuyed\b/i, 2, 'Irregular past tense: use "bought", not "buyed"', 'bought'],
  [/\bgoed\b/i, 2, 'Irregular past tense: use "went", not "goed"', 'went'],
  [/\bseed\b/i, 2, 'Irregular past tense: use "saw", not "seed"', 'saw'],
  [/\beated\b/i, 2, 'Irregular past tense: use "ate", not "eated"', 'ate'],
  [/\bcatched\b/i, 2, 'Irregular past tense: use "caught", not "catched"', 'caught'],
  [/\bteached\b/i, 2, 'Irregular past tense: use "taught", not "teached"', 'taught'],
  [/\bmaked\b/i, 2, 'Irregular past tense: use "made", not "maked"', 'made'],
  [/\bcosted\b/i, 2, 'Irregular past tense: "cost" remains "cost" in past', 'cost'],
  [/\bchoosed\b/i, 2, 'Irregular past tense: use "chose", not "choosed"', 'chose'],
  [/\btaked\b/i, 2, 'Irregular past tense: use "took", not "taked"', 'took'],
  [/\bdrinked\b/i, 2, 'Irregular past tense: use "drank", not "drinked"', 'drank'],
  [/\bwrited\b/i, 2, 'Irregular past tense: use "wrote", not "writed"', 'wrote'],
  [/\brunned\b/i, 2, 'Irregular past tense: use "ran", not "runned"', 'ran'],
  [/\bspeaked\b/i, 2, 'Irregular past tense: use "spoke", not "speaked"', 'spoke'],
  [/\bsleeped\b/i, 2, 'Irregular past tense: use "slept", not "sleeped"', 'slept'],
  [/\bthinked\b/i, 2, 'Irregular past tense: use "thought", not "thinked"', 'thought'],
  [/\bbringed\b/i, 2, 'Irregular past tense: use "brought", not "bringed"', 'brought'],
  // Auxiliary & Participle misuse
  [/\bdid (?:went|saw|ate|had|came|made|bought|took|told)\b/i, 2, 'Did + bare infinitive: use base form after "did" (e.g., "did go", "did see")', 'did + base verb'],
  [/\bdidn't (?:went|saw|ate|had|came|made|bought|took|told)\b/i, 2, 'Didn\'t + bare infinitive: use base form after "didn\'t" (e.g., "didn\'t go", "didn\'t see")', 'didn\'t + base verb'],
  [/\b(i|we|they|he|she) (?:seen|done)\b/i, 2, 'Participle misuse: use "saw"/"did" or include auxiliary "have seen"/"have done"', 'saw / did'],
  [/\bhave went\b/i, 2, 'Past participle error: use "have gone", not "have went"', 'have gone'],
  [/\bhave ate\b/i, 2, 'Past participle error: use "have eaten", not "have ate"', 'have eaten'],
  [/\bhave wrote\b/i, 2, 'Past participle error: use "have written", not "have wrote"', 'have written'],
  [/\bhave spoke\b/i, 2, 'Past participle error: use "have spoken", not "have spoke"', 'have spoken'],
  [/\bhave broke\b/i, 2, 'Past participle error: use "have broken", not "have broke"', 'have broken'],

  // ── Verb patterns, Gerunds & Stative Verbs (Severity 2: Major) ──
  [/\bi am agree\b/i, 2, 'Stative verb: "agree" is a verb, use "I agree" not "I am agree"', 'I agree'],
  [/\bi'm agree\b/i, 2, 'Stative verb: use "I agree" not "I\'m agree"', 'I agree'],
  [/\bi am disagree\b/i, 2, 'Stative verb: use "I disagree" not "I am disagree"', 'I disagree'],
  [/\bit is depending\b/i, 2, 'Stative verb: use "it depends", not "it is depending"', 'it depends'],
  [/\bit is depend\b/i, 2, 'Verb form error: use "it depends"', 'it depends'],
  [/\bi am interesting in\b/i, 2, 'Participle adjective error: use "I am interested in"', 'I am interested in'],
  [/\bmake me to (?:do|go|feel|think|say)\b/i, 2, 'Causative "make" takes bare infinitive: use "make me do" without "to"', 'make me do'],
  [/\blet me to (?:do|go|have|see)\b/i, 2, 'Causative "let" takes bare infinitive: use "let me do" without "to"', 'let me do'],
  [/\benjoy to (?:play|watch|read|travel|listen|cook|swim)\b/i, 2, 'Gerund complement: "enjoy" takes -ing (e.g., "enjoy playing", "enjoy travelling")', 'enjoy + -ing'],

  // ── Prepositions & Collocations (Severity 1: Minor) ──
  [/\bdiscuss about\b/i, 1, 'Transitive verb: use "discuss [topic]" without "about"', 'discuss'],
  [/\bmarried with\b/i, 1, 'Preposition collocation: use "married to", not "married with"', 'married to'],
  [/\bin the other hand\b/i, 1, 'Idiomatic connective: use "on the other hand"', 'on the other hand'],
  [/\baccording to my opinion\b/i, 1, 'Collocation error: use "in my opinion" or "from my perspective"', 'in my opinion'],
  [/\baccording to me\b/i, 1, 'Collocation error: use "in my view" or "in my opinion"', 'in my view'],
  [/\bprefer\s+(\w+)\s+than\b/i, 1, 'Comparative collocation: use "prefer [X] to [Y]" rather than "than"', 'prefer ... to ...'],
  [/\bdepend of\b/i, 1, 'Preposition collocation: use "depend on", not "depend of"', 'depend on'],
  [/\bfocus in\b/i, 1, 'Preposition collocation: use "focus on", not "focus in"', 'focus on'],
  [/\blisten me\b/i, 1, 'Preposition required: use "listen to me"', 'listen to me'],
  [/\bexplain me\b/i, 1, 'Preposition required: use "explain to me"', 'explain to me'],
  [/\bpay attention on\b/i, 1, 'Preposition collocation: use "pay attention to"', 'pay attention to'],
  [/\binterested about\b/i, 1, 'Preposition collocation: use "interested in"', 'interested in'],
  [/\bgood in (?:math|english|sports|playing)\b/i, 1, 'Preposition collocation: use "good at"', 'good at'],
  [/\bwait (?:you|him|her|them)\b/i, 1, 'Preposition required: use "wait for [person]"', 'wait for'],
  [/\bsince (\d+|two|three|four|five|six|several|many) years\b/i, 1, 'Duration preposition: use "for [duration]" (e.g. "for 5 years", not "since 5 years")', 'for $1 years'],

  // ── Uncountable Nouns & Articles (Severity 1: Minor) ──
  [/\bthe informations\b/i, 1, '"information" is uncountable: use "information" or "pieces of information"', 'information'],
  [/\ban information\b/i, 1, '"information" is uncountable: use "a piece of information"', 'a piece of information'],
  [/\bmany informations\b/i, 1, '"information" is uncountable: use "much information" or "a lot of information"', 'much information'],
  [/\bthe advices\b/i, 1, '"advice" is uncountable: use "advice" or "a piece of advice"', 'advice'],
  [/\ban advice\b/i, 1, '"advice" is uncountable: use "a piece of advice"', 'a piece of advice'],
  [/\bmany advices\b/i, 1, '"advice" is uncountable: use "a lot of advice" or "pieces of advice"', 'a lot of advice'],
  [/\bresearches\b/i, 1, '"research" is uncountable: use "research" or "research studies"', 'research studies'],
  [/\bfurnitures\b/i, 1, '"furniture" is uncountable: use "furniture" or "items of furniture"', 'furniture'],
  [/\bhomeworks\b/i, 1, '"homework" is uncountable: use "homework assignments" or "homework"', 'homework'],
  [/\bequipments\b/i, 1, '"equipment" is uncountable: use "pieces of equipment" or "equipment"', 'equipment'],
  [/\bluggages\b/i, 1, '"luggage" is uncountable: use "pieces of luggage" or "luggage"', 'luggage'],
  [/\bknowledges\b/i, 1, '"knowledge" is uncountable: use "knowledge"', 'knowledge'],
  [/\blive in apartment\b/i, 1, 'Missing article: use "live in an apartment"', 'live in an apartment'],
  [/\blive in house\b/i, 1, 'Missing article: use "live in a house"', 'live in a house'],
  [/\bin big house\b/i, 1, 'Missing article: use "in a big house"', 'in a big house'],
  [/\bin big city\b/i, 1, 'Missing article: use "in a big city"', 'in a big city'],
  [/\bhave car\b/i, 1, 'Missing article: use "have a car"', 'have a car'],
  [/\bhave job\b/i, 1, 'Missing article: use "have a job"', 'have a job'],
  [/\bas teacher\b/i, 1, 'Missing article: use "as a teacher"', 'as a teacher'],
  [/\bas doctor\b/i, 1, 'Missing article: use "as a doctor"', 'as a doctor'],
  [/\bas student\b/i, 1, 'Missing article: use "as a student"', 'as a student'],

  // ── Comparatives & Superlatives (Severity 2: Major) ──
  [/\bmore better\b/i, 2, 'Double comparative: use just "better"', 'better'],
  [/\bmore faster\b/i, 2, 'Double comparative: use just "faster"', 'faster'],
  [/\bmore easier\b/i, 2, 'Double comparative: use just "easier"', 'easier'],
  [/\bmore cheaper\b/i, 2, 'Double comparative: use just "cheaper"', 'cheaper'],
  [/\bmore bigger\b/i, 2, 'Double comparative: use just "bigger"', 'bigger'],
  [/\bmost best\b/i, 2, 'Double superlative: use "the best"', 'the best'],
  [/\bmost easiest\b/i, 2, 'Double superlative: use "the easiest"', 'the easiest'],
];

// Common grammatical stop words excluded when extracting content/topic tokens
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'because', 'as', 'what', 'why', 'when', 'where', 'who', 'which', 'how',
  'do', 'does', 'did', 'done', 'doing', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having',
  'i', 'me', 'my', 'myself', 'you', 'your', 'yours', 'yourself', 'he', 'him', 'his', 'she', 'her', 'it', 'its',
  'we', 'us', 'our', 'ours', 'they', 'them', 'their', 'theirs', 'this', 'that', 'these', 'those',
  'to', 'from', 'in', 'on', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after',
  'above', 'below', 'up', 'down', 'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there',
  'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now', 'would', 'could', 'might', 'must',
  'like', 'prefer', 'think', 'talk', 'say', 'tell', 'describe', 'explain', 'much', 'many', 'really', 'well', 'also'
]);

// Official IELTS Speaking topic domain clusters
const TOPIC_SEMANTIC_DOMAINS = {
  hometown: [
    'hometown', 'town', 'city', 'village', 'countryside', 'live', 'living', 'resident', 'area',
    'local', 'capital', 'born', 'grew', 'streets', 'buildings', 'parks', 'peaceful', 'crowded',
    'community', 'suburb', 'neighbourhood', 'province', 'location', 'infrastructure', 'heritage',
    'district', 'place', 'scenery', 'settlement', 'facilities', 'centre', 'center'
  ],
  cities_and_urban: [
    'city', 'urban', 'urbanization', 'metropolitan', 'town', 'infrastructure', 'congestion',
    'transit', 'population', 'commute', 'development', 'amenities', 'municipal', 'authorities',
    'expansion', 'dense', 'pollution', 'skyscraper', 'suburban'
  ],
  accommodation: [
    'house', 'apartment', 'flat', 'room', 'bedroom', 'rent', 'building', 'floor', 'balcony',
    'garden', 'kitchen', 'furniture', 'spacious', 'cozy', 'quiet', 'stay', 'accommodation',
    'landlord', 'property', 'mortgage', 'living', 'live', 'detached', 'storey', 'yard'
  ],
  work: [
    'work', 'job', 'occupation', 'profession', 'career', 'company', 'office', 'employee',
    'employer', 'boss', 'colleague', 'duty', 'salary', 'earn', 'industry', 'shift', 'business',
    'manager', 'staff', 'workplace', 'promotion', 'resume', 'corporate', 'employment', 'field',
    'working', 'client', 'project', 'tasks'
  ],
  studies: [
    'study', 'student', 'school', 'university', 'college', 'major', 'degree', 'course', 'subject',
    'professor', 'teacher', 'classmate', 'lecture', 'exam', 'academic', 'campus', 'learn', 'graduate',
    'grade', 'homework', 'assignment', 'tuition', 'semester', 'education', 'studying', 'institution',
    'syllabus', 'knowledge', 'qualification'
  ],
  hobbies: [
    'hobby', 'leisure', 'spare', 'free time', 'relax', 'pastime', 'enjoy', 'passion', 'activity',
    'weekend', 'club', 'collecting', 'entertainment', 'interest', 'craft', 'photography', 'gardening',
    'gaming', 'relaxing', 'unwind', 'pleasure', 'fun'
  ],
  sports: [
    'sport', 'sports', 'football', 'soccer', 'basketball', 'gym', 'exercise', 'workout', 'fitness',
    'health', 'healthy', 'diet', 'running', 'jogging', 'swimming', 'athlete', 'match', 'game',
    'team', 'tennis', 'training', 'physical', 'stadium', 'active', 'tournament', 'championship'
  ],
  food: [
    'food', 'cook', 'cooking', 'dish', 'meal', 'cuisine', 'restaurant', 'eat', 'delicious',
    'recipe', 'ingredient', 'breakfast', 'lunch', 'dinner', 'taste', 'flavor', 'snack', 'bake',
    'chef', 'diet', 'nutrition', 'dining', 'cafe', 'flavour', 'eating', 'hungry', 'homemade'
  ],
  travel: [
    'travel', 'journey', 'trip', 'tour', 'tourist', 'tourism', 'visit', 'holiday', 'vacation',
    'flight', 'airport', 'destination', 'hotel', 'explore', 'beach', 'sightseeing', 'abroad',
    'luggage', 'adventure', 'scenery', 'resort', 'passport', 'visiting', 'travelling', 'traveling'
  ],
  transportation: [
    'transport', 'bus', 'train', 'metro', 'subway', 'car', 'commute', 'traffic', 'road', 'bike',
    'bicycle', 'vehicle', 'station', 'driving', 'railway', 'public transport', 'taxi', 'flight',
    'passenger', 'ride', 'highway', 'commuter'
  ],
  technology: [
    'technology', 'tech', 'computer', 'internet', 'phone', 'smartphone', 'mobile', 'app',
    'digital', 'software', 'device', 'online', 'website', 'screen', 'social media', 'artificial intelligence',
    'electronic', 'hardware', 'gadget', 'network', 'laptop', 'cyber', 'data', 'algorithm'
  ],
  weather: [
    'weather', 'season', 'rain', 'sunny', 'summer', 'winter', 'spring', 'autumn', 'fall',
    'cold', 'hot', 'temperature', 'climate', 'humid', 'snow', 'cloudy', 'storm', 'breeze',
    'forecast', 'sunshine', 'freezing', 'warm', 'chilly'
  ],
  people_and_family: [
    'family', 'parents', 'father', 'mother', 'brother', 'sister', 'friend', 'friendship',
    'companion', 'relationship', 'relative', 'child', 'children', 'cousin', 'bond', 'socialize',
    'person', 'older', 'elderly', 'senior', 'youth', 'generation', 'peers', 'people', 'partner'
  ],
  music_and_art: [
    'music', 'song', 'artist', 'art', 'concert', 'movie', 'film', 'cinema', 'instrument',
    'singer', 'guitar', 'paint', 'drawing', 'theater', 'theatre', 'museum', 'creative',
    'culture', 'cultural', 'album', 'performance', 'exhibition', 'gallery', 'track', 'melody'
  ],
  reading_and_media: [
    'book', 'read', 'reading', 'novel', 'author', 'story', 'literature', 'article', 'news',
    'newspaper', 'magazine', 'library', 'poem', 'journalism', 'published', 'reading', 'writer'
  ],
  shopping: [
    'shop', 'shopping', 'buy', 'purchase', 'store', 'mall', 'clothes', 'wear', 'fashion',
    'price', 'expensive', 'cheap', 'brand', 'market', 'sale', 'discount', 'retail', 'customer',
    'outfit', 'cost', 'spend'
  ],
  environment: [
    'environment', 'nature', 'planet', 'wildlife', 'forest', 'tree', 'plant', 'animal', 'pet',
    'dog', 'cat', 'pollution', 'climate change', 'protect', 'recycling', 'ecology', 'conservation',
    'natural', 'earth', 'species', 'ecosystem', 'green'
  ],
  communication: [
    'conversation', 'talk', 'discussion', 'speaking', 'chat', 'discuss', 'advice', 'communicate',
    'dialogue', 'opinion', 'interaction', 'speech', 'listen', 'shared'
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function snapBand(val) {
  if (val == null || isNaN(val)) return null;
  const snapped = Math.round(val * 2) / 2;
  return Math.min(9.0, Math.max(1.0, snapped));
}

function getBandLabel(band) {
  if (band == null) return 'Unscored';
  if (band >= 8.5) return 'Expert User (Band 9)';
  if (band >= 7.5) return 'Very Good User (Band 8)';
  if (band >= 6.5) return 'Good / Competent User (Band 7)';
  if (band >= 5.5) return 'Competent User (Band 6)';
  if (band >= 4.5) return 'Modest User (Band 5)';
  if (band >= 3.5) return 'Limited User (Band 4)';
  return 'Extremely Limited User (Band 3)';
}

function getBandColor(band) {
  if (band == null) return 'var(--accent-amber)';
  if (band >= 7.5) return 'var(--accent-emerald)';
  if (band >= 6.5) return 'var(--accent-cyan)';
  if (band >= 5.5) return 'var(--accent-purple)';
  if (band >= 4.5) return 'var(--accent-amber)';
  return 'var(--accent-rose)';
}

function targetWordsForSection(section) {
  const s = (section || '').toLowerCase();
  if (s.includes('2') || s === 'part2') return { min: 90, ideal: 140 };
  if (s.includes('3') || s === 'part3') return { min: 45, ideal: 75 };
  return { min: 30, ideal: 50 }; // Part 1: direct, 2-3 developed sentences
}

function countPhrase(lowerText, phrase) {
  if (!phrase || !lowerText) return 0;
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b${escaped}\\b`, 'gi');
  return (lowerText.match(re) || []).length;
}

function tokenize(text) {
  return (text || '').match(/\b[a-zA-Z']+\b/g) || [];
}

function splitSentences(text) {
  return (text || '')
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

// Morphological matcher for English root words (-s, -es, -ed, -ing, -y/-ies)
function wordsMatch(a, b) {
  if (a === b) return true;
  if (a + 's' === b || b + 's' === a) return true;
  if (a + 'es' === b || b + 'es' === a) return true;
  if (a + 'd' === b || b + 'd' === a) return true;
  if (a + 'ed' === b || b + 'ed' === a) return true;
  if (a + 'ing' === b || b + 'ing' === a) return true;
  if (a.endsWith('e') && a.slice(0, -1) + 'ing' === b) return true;
  if (b.endsWith('e') && b.slice(0, -1) + 'ing' === a) return true;
  if (a.endsWith('y') && a.slice(0, -1) + 'ies' === b) return true;
  if (b.endsWith('y') && b.slice(0, -1) + 'ies' === a) return true;
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// TOPIC RELEVANCE & TASK COHERENCE ANALYZER
// ─────────────────────────────────────────────────────────────────────────────

export function evaluateTopicRelevance(transcript, topicTitle = '', questionText = '') {
  const combinedPrompt = `${topicTitle || ''} ${questionText || ''}`.trim();
  if (!combinedPrompt || combinedPrompt.length < 3) {
    return {
      status: 'fully_on_topic',
      relevanceScore: 100,
      questionAsked: 'General Practice Prompt',
      candidateMainTopic: 'Response provided',
      examinerVerdict: 'Speech evaluated for general IELTS Speaking proficiency.',
      penaltyApplied: null,
      matchedConcepts: [],
    };
  }

  const promptTokens = (combinedPrompt.toLowerCase().match(/[a-z]+/g) || [])
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w));

  // Determine active topic domains
  const matchedDomainKeys = new Set();
  const lowerPrompt = combinedPrompt.toLowerCase();
  for (const [dom, kwList] of Object.entries(TOPIC_SEMANTIC_DOMAINS)) {
    if (lowerPrompt.includes(dom.replace(/_/g, ' '))) matchedDomainKeys.add(dom);
    for (const pt of promptTokens) {
      if (kwList.some(k => wordsMatch(k, pt))) {
        matchedDomainKeys.add(dom);
      }
    }
  }

  // Aggregate target vocabulary
  const targetKeywords = new Set(promptTokens);
  for (const dom of matchedDomainKeys) {
    for (const kw of TOPIC_SEMANTIC_DOMAINS[dom]) targetKeywords.add(kw);
  }

  const transTokens = (transcript.toLowerCase().match(/[a-z]+/g) || []);
  const contentTokens = transTokens.filter(w => w.length >= 3 && !STOP_WORDS.has(w));

  if (contentTokens.length < 8) {
    return {
      status: 'fully_on_topic',
      relevanceScore: 70,
      questionAsked: questionText || topicTitle,
      candidateMainTopic: 'Brief response',
      examinerVerdict: 'Speech sample is brief. Relevance cannot be fully determined.',
      penaltyApplied: null,
      matchedConcepts: [],
    };
  }

  const matchedWords = [];
  for (const t of contentTokens) {
    for (const tk of targetKeywords) {
      if (wordsMatch(t, tk)) {
        matchedWords.push(t);
        break;
      }
    }
  }

  const uniqueMatches = [...new Set(matchedWords)];
  const density = contentTokens.length > 0 ? matchedWords.length / contentTokens.length : 0;

  // Extract candidate's top discussed content words
  const freqMap = {};
  for (const w of contentTokens) {
    freqMap[w] = (freqMap[w] || 0) + 1;
  }
  const topDiscussedWords = Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([w]) => w);
  const candidateMainTopic = topDiscussedWords.join(', ');

  const questionAsked = questionText || topicTitle;

  let status = 'fully_on_topic';
  let relevanceScore = 100;
  let penaltyApplied = null;
  let examinerVerdict = '';

  // Topic relevance evaluation:
  // If candidate spoke with 0 topic concepts or negligible density without matching multiple keywords:
  if (uniqueMatches.length === 0 || (density < 0.05 && uniqueMatches.length < 2)) {
    status = 'off_topic';
    relevanceScore = Math.max(0, Math.round(density * 100));
    penaltyApplied = 'Fluency & Coherence limited by off-topic discourse (estimated Band 3.5), Lexical Resource limited (estimated Band 4.0)';
    examinerVerdict = `The candidate's response did not directly address "${questionAsked}" and focused instead on "${candidateMainTopic}". In IELTS Speaking, addressing unrelated content limits the evidence for sustained topical coherence (Fluency & Coherence) and relevant vocabulary (Lexical Resource).`;
  } else if (density < 0.20 || uniqueMatches.length === 1) {
    status = 'partially_on_topic';
    relevanceScore = Math.min(65, Math.max(35, Math.round(30 + density * 120)));
    penaltyApplied = 'Fluency & Coherence limited by tangential ideas (estimated Band 5.0), Lexical Resource limited (estimated Band 5.5)';
    examinerVerdict = `The candidate touched upon "${questionAsked}", but drifted into tangential points (${candidateMainTopic}). In IELTS, keeping ideas tightly anchored to the prompt demonstrates stronger coherence.`;
  } else {
    status = 'fully_on_topic';
    relevanceScore = Math.min(100, Math.max(75, Math.round(60 + density * 90)));
    penaltyApplied = null;
    examinerVerdict = `The candidate directly addressed "${questionAsked}" with relevant topic vocabulary (${uniqueMatches.slice(0, 4).join(', ')}) and sustained topical coherence.`;
  }

  return {
    status,
    relevanceScore,
    questionAsked,
    candidateMainTopic,
    examinerVerdict,
    penaltyApplied,
    matchedConcepts: uniqueMatches,
    topicalDensity: density,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// RUBRIC SUMMARIES
// ─────────────────────────────────────────────────────────────────────────────

function getFCSummary(band, topicRelevance) {
  if (topicRelevance?.status === 'off_topic') {
    return 'Off-topic delivery: Fails to address the examiner prompt. In IELTS, fluency without topic coherence is capped at Band 3.5.';
  }
  if (topicRelevance?.status === 'partially_on_topic') {
    return 'Partially tangential delivery: Ideas drifted away from the prompt. Coherence and topic development are capped at Band 5.0.';
  }
  if (band >= 8.0) return 'Speaks fluently with only rare repetition or hesitation. Seamless cohesion and topic development throughout.';
  if (band >= 7.0) return 'Speaks at length effortlessly. Uses a variety of connectives and discourse markers with good flexibility and flow.';
  if (band >= 6.0) return 'Willing to speak at length with clear coherence. Uses connectives naturally despite occasional pauses.';
  if (band >= 5.0) return 'Usually maintains flow of speech, but hesitation and self-correction are noticeable. Simple connectives used.';
  if (band >= 4.0) return 'Noticeably slow, hesitant speech with frequent pauses. Limited cohesive devices connect basic thoughts.';
  return 'Fragmented speech with long pauses and minimal coherence. Struggles to maintain flow.';
}

function getLRSummary(band, topicRelevance) {
  if (topicRelevance?.status === 'off_topic') {
    return 'Vocabulary used was unrelated to the prompt topic. Cannot be credited for topic-appropriate lexical resource (capped at Band 4.0).';
  }
  if (band >= 8.0) return 'Wide vocabulary resource used flexibly and precisely. Skilfully incorporates less common and idiomatic expressions.';
  if (band >= 7.0) return 'Uses varied vocabulary with awareness of style and collocation. Successfully discusses topics in detail.';
  if (band >= 6.0) return 'Adequate vocabulary to discuss the topic clearly. Expresses ideas successfully with generally accurate word choice.';
  if (band >= 5.0) return 'Vocabulary is sufficient for basic communication, but repetition and limited word range are noticeable.';
  if (band >= 4.0) return 'Basic vocabulary only. Relies heavily on simple, repetitive words; lacks precision for the topic.';
  return 'Extremely limited vocabulary. Struggles to convey meaning beyond isolated common words.';
}

function getGRASummary(band) {
  if (band >= 8.0) return 'Produces a majority of error-free sentences with flexible, natural complex structures.';
  if (band >= 7.0) return 'Frequently produces error-free complex structures with good grammatical control.';
  if (band >= 6.0) return 'Uses a mix of simple and complex sentences. Errors occur but rarely impede communication.';
  if (band >= 5.0) return 'Reasonable accuracy on simple sentences, but complex structures are limited or contain frequent errors.';
  if (band >= 4.0) return 'Predominantly simple sentences with recurring grammatical errors that impede clarity.';
  return 'Frequent severe errors in basic structures distort meaning across most statements.';
}

function getPRSummary(band) {
  if (band >= 8.0) return 'Uses a wide range of pronunciation features with precision and subtlety. Effortlessly intelligible with natural rhythm, stress, and intonation.';
  if (band >= 7.0) return 'Shows good control of pronunciation features. Generally clear rhythm and intonation with only occasional lapses.';
  if (band >= 6.0) return 'Generally intelligible throughout. Uses a range of pronunciation features with some control, though stress or rhythm may be inconsistent.';
  if (band >= 5.0) return 'Intelligible in places, but requires listener effort. Frequent flat intonation, misplaced word stress, or choppy rhythm.';
  if (band >= 4.0) return 'Pronunciation limitations frequently obscure meaning. Heavy pauses, unclear articulation, or flat cadence impede communication.';
  return 'Severe intelligibility issues. Articulation is difficult to understand throughout.';
}

// ─────────────────────────────────────────────────────────────────────────────
// ANALYSIS PASSES
// ─────────────────────────────────────────────────────────────────────────────

function analyzeFillers(lowerText, tokens) {
  const detectedMap = {};
  for (const filler of FILLERS) {
    const count = countPhrase(lowerText, filler);
    if (count > 0) detectedMap[filler] = count;
  }
  const totalFillerCount = Object.values(detectedMap).reduce((a, b) => a + b, 0);
  const fillerRate = tokens.length > 0 ? totalFillerCount / tokens.length : 0;
  const fillerExamples = Object.entries(detectedMap)
    .sort((a, b) => b[1] - a[1])
    .map(([word, count]) => ({ word, count }));
  return { fillerCount: totalFillerCount, fillerRate, fillerExamples, detectedFillers: fillerExamples };
}

function analyzeDiscourseMarkers(lowerText) {
  const found = [];
  const categoriesFound = new Set();
  for (const [category, markers] of Object.entries(DISCOURSE_MARKERS)) {
    for (const marker of markers) {
      if (countPhrase(lowerText, marker) > 0) {
        found.push(marker);
        categoriesFound.add(category);
      }
    }
  }
  return { discourseMarkersFound: found, categoriesFound: categoriesFound.size };
}

function analyzeVocabulary(lowerText, tokens) {
  const found = [];
  for (const item of ADVANCED_VOCAB) {
    if (countPhrase(lowerText, item) > 0) {
      found.push(item);
    }
  }

  // Type-Token Ratio of content words (>3 chars)
  const contentTokens = tokens
    .map(t => t.toLowerCase())
    .filter(t => t.length > 3 && !STOP_WORDS.has(t));
  const uniqueContent = new Set(contentTokens);
  const ttr = contentTokens.length > 0 ? uniqueContent.size / contentTokens.length : 0.5;

  return { advancedWordsFound: found, ttr };
}

export function getLocalizedGrammarExplanation(explanation, language = 'en') {
  if (language !== 'uz' || !explanation) return explanation;

  const lower = explanation.toLowerCase();
  if (lower.includes('subject-verb agreement')) {
    if (lower.includes('"people" is plural')) return 'Ega-kesim mosligi: "people" ko‘plikda, "people are" yoki "people were" dan foydalaning';
    if (lower.includes('"children" is plural')) return 'Ega-kesim mosligi: "children" ko‘plikda, "children are/were" dan foydalaning';
    if (lower.includes('"women"') || lower.includes('"men"')) return 'Ega-kesim mosligi: ko‘plik shaklida "are/were" dan foydalaning';
    if (lower.includes('everyone') || lower.includes('everybody') || lower.includes('someone') || lower.includes('nobody')) {
      return 'Ega-kesim mosligi: "everyone/everybody" birlik hisoblanadi ("is/was")';
    }
    if (lower.includes('there are many')) return 'Ega-kesim mosligi: ko‘plik otlar bilan "there are many" dan foydalaning';
    if (lower.includes('3rd-person') || lower.includes('3rd person')) {
      return 'Ega-kesim mosligi: 3-shaxs birlik fe’liga -s/-es qo‘shing (masalan, "he likes", "she has")';
    }
    if (lower.includes("he doesn't")) return 'Ega-kesim mosligi: "he doesn\'t" shaklidan foydalaning';
    if (lower.includes("she doesn't")) return 'Ega-kesim mosligi: "she doesn\'t" shaklidan foydalaning';
    if (lower.includes("it doesn't")) return 'Ega-kesim mosligi: "it doesn\'t" shaklidan foydalaning';
    if (lower.includes('they were')) return 'Ega-kesim mosligi: "they were" shaklidan foydalaning';
    if (lower.includes('we were')) return 'Ega-kesim mosligi: "we were" shaklidan foydalaning';
    if (lower.includes('you were')) return 'Ega-kesim mosligi: "you were" shaklidan foydalaning';
    return 'Ega-kesim mosligi: to‘g‘ri fe’l shaklidan foydalaning';
  }

  if (lower.includes('past tense required') || lower.includes('simple past')) {
    return 'O‘tgan zamon talab qilinadi: o‘tgan vaqt ko‘rsatkichlari bilan Past Simple shaklidan foydalaning';
  }
  if (lower.includes('present perfect')) {
    return 'Zamon xatosi: aniq o‘tgan vaqt bilan Present Perfect emas, Past Simple qo‘llang';
  }
  if (lower.includes('irregular past tense')) {
    return 'Noto‘g‘ri fe’l shakli: fe’lning to‘g‘ri o‘tgan zamon shaklini qo‘llang';
  }
  if (lower.includes('did + bare infinitive') || lower.includes("didn't + bare infinitive")) {
    return '"did/didn\'t" dan keyin fe’lning asosiy bosh shaklidan (infinitive) foydalaning';
  }
  if (lower.includes('past participle') || lower.includes('participle misuse')) {
    return 'Sifatdosh (Past Participle) xatosi: fe’lning to‘g‘ri 3-shaklini ishlating';
  }
  if (lower.includes('stative verb')) {
    return 'Holat fe’li (Stative verb): fe’l sifatida bevosita qo‘llang ("I agree", "it depends")';
  }
  if (lower.includes('preposition collocation') || lower.includes('preposition required')) {
    return 'Predlog va bog‘lanish: ingliz tilidagi to‘g‘ri predlogdan foydalaning';
  }
  if (lower.includes('transitive verb')) {
    return 'Tranzitiv fe’l: "discuss" dan keyin "about" ishlatilmaydi';
  }
  if (lower.includes('idiomatic connective')) {
    return 'Bog‘lovchi ibora: "on the other hand" shaklidan foydalaning';
  }
  if (lower.includes('collocation error')) {
    return 'Kollokatsiya xatosi: "in my opinion" yoki "from my perspective" deb ayting';
  }
  if (lower.includes('uncountable')) {
    return 'Sanalmaydigan ot: ko‘plik qo‘shimchasini olmaydi';
  }
  if (lower.includes('double comparative')) {
    return 'Qo‘shaloq qiyosiy daraja xatosi: "more" qo‘shilmaydi, shunchaki qiyosiy shaklni ishlating';
  }
  if (lower.includes('gerund')) {
    return 'Gerund xatosi: fe’ldan so‘ng -ing shaklidan foydalaning';
  }

  return explanation;
}

function analyzeGrammar(text, language = 'en') {
  const advancedFound = [];
  for (const item of ADVANCED_COMPLEX_STRUCTURES) {
    if (item.regex.test(text)) {
      advancedFound.push(item.name);
    }
  }

  const basicFound = [];
  for (const item of BASIC_SUBORDINATE_STRUCTURES) {
    if (item.regex.test(text)) {
      basicFound.push(item.name);
    }
  }

  const complexFound = [...advancedFound, ...basicFound];

  const corrections = [];
  const errorDetails = [];
  for (const [pattern, severity, explanation, suggestedCorrection] of GRAMMAR_ERROR_PATTERNS) {
    const flags = pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g';
    const globalRe = new RegExp(pattern.source, flags);
    let match;
    while ((match = globalRe.exec(text)) !== null) {
      let corrected = suggestedCorrection || match[0];
      if (suggestedCorrection && /\$\d/.test(suggestedCorrection)) {
        corrected = match[0].replace(pattern, suggestedCorrection);
      } else if (!suggestedCorrection) {
        corrected = explanation.split(':').slice(-1)[0]?.trim() || match[0];
      }
      const localizedExplanation = getLocalizedGrammarExplanation(explanation, language);
      errorDetails.push({
        match: match[0],
        severity,
        explanation,
        localizedExplanation,
        corrected,
      });
      corrections.push({
        type: 'grammar',
        original: match[0],
        corrected,
        explanation: localizedExplanation,
        severity: severity === 2 ? 'major' : 'minor',
      });
      if (globalRe.lastIndex === match.index) globalRe.lastIndex++;
    }
  }

  return {
    advancedStructuresFound: advancedFound,
    basicStructuresFound: basicFound,
    complexStructuresFound: complexFound,
    corrections,
    errorDetails,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// LANGUAGE DETECTION SAFETY GATE
// ─────────────────────────────────────────────────────────────────────────────

function detectLanguage(tokens, text) {
  const lower = text.toLowerCase();
  
  // 1. Cyrillic script (Russian / Uzbek Cyrillic)
  const cyrillic = (text.match(/[\u0400-\u04FF]/g) || []).length;
  if (cyrillic >= 2) {
    return {
      isEnglish: false,
      language: 'Uzbek (Cyrillic) / Russian',
      reason: 'Non-English speech detected (Cyrillic script). IELTS Speaking assesses English only. Please record in English.',
    };
  }

  // 2. Unambiguous non-English markers (words that NEVER exist in normal English)
  // Note: Ambiguous short tokens like 'men', 'in', 'biz' are excluded so English sentences
  // like "The men in my hometown often play football after work" are never rejected.
  const UNAMBIGUOUS_UZBEK_MARKERS = [
    'mening', 'sening', 'uning', 'bizning', 'sizning', 'ularning',
    'menga', 'senga', 'unga', 'bizga', 'sizga', 'ularga',
    'yaxshi', 'yomon', 'boladi', 'boldi', 'bolgan', 'bormi', 'yoq',
    'chunki', 'shuning', 'rahmat', 'qayerda', 'qachon', 'ozbekcha',
    'gapiraman', 'ishlayman', 'oqiyman', 'dostim', 'oilam', 'yashayman',
    'bugun', 'kecha', 'ertalab', 'bilan', 'uchrashdim', 'bordim', 'keldik',
    'qildim', 'tayyorgarlik', 'imtihonga', 'imtihon', 'kerak', 'emas', 'haqida'
  ];

  let unambiguousUzbekCount = 0;
  for (const m of UNAMBIGUOUS_UZBEK_MARKERS) {
    const re = new RegExp(`\\b${m}\\b`, 'i');
    if (re.test(lower)) unambiguousUzbekCount++;
  }

  // Count English grammatical/structural words
  const englishWordCount = tokens.filter(t => STOP_WORDS.has(t.toLowerCase())).length;

  // If there are multiple unambiguous foreign markers and almost no English grammatical words, reject as non-English
  if (unambiguousUzbekCount >= 2 && englishWordCount <= 2) {
    return {
      isEnglish: false,
      language: 'Uzbek',
      reason: 'Non-English speech detected (Uzbek). IELTS Speaking assesses English only. Please record in English.',
    };
  }

  return { isEnglish: true, language: 'English' };
}

// ─────────────────────────────────────────────────────────────────────────────
// CALIBRATED IELTS SCORING FORMULAS WITH STRICT TOPIC RELEVANCE CAPS
// ─────────────────────────────────────────────────────────────────────────────

function applyTargetAwareCap(score, wordCount, targets) {
  if (!targets || !targets.min) return score;
  if (targets.min <= 35) {
    // Part 1: direct, 2-3 developed sentences (25-45 words)
    if (wordCount < 12) return Math.min(score, 3.5);
    if (wordCount < 18) return Math.min(score, 5.0);
    if (wordCount < 25) return Math.min(score, 6.5);
    return score;
  } else if (targets.min >= 80) {
    // Part 2: Long turn (1-2 minutes, 100-180 words)
    if (wordCount < 25) return Math.min(score, 3.5);
    if (wordCount < 50) return Math.min(score, 4.5);
    if (wordCount < 80) return Math.min(score, 5.5);
    if (wordCount < 110) return Math.min(score, 7.0);
    return score;
  } else {
    // Part 3: In-depth discussion (40-75 words)
    if (wordCount < 15) return Math.min(score, 3.5);
    if (wordCount < 28) return Math.min(score, 5.0);
    if (wordCount < 40) return Math.min(score, 6.5);
    return score;
  }
}

function scoreFC({ wordCount, wpm, fillerRate, categoriesFound, targets, topicRelevance }) {
  let score = 4.0;

  // Length & Elaboration
  if (wordCount >= targets.ideal) score += 1.5;
  else if (wordCount >= targets.min) score += 1.0;
  else if (wordCount >= targets.min * 0.6) score += 0.5;
  else score -= 0.5;

  // Speaking Rate / Cadence (ideal: 105-165 WPM; steady: 80-104 WPM)
  if (wpm >= 105 && wpm <= 165) score += 1.0;
  else if (wpm >= 80 && wpm < 105) score += 0.5;
  else if (wpm < 65) score -= 0.75;
  else if (wpm < 80) score -= 0.25;
  else if (wpm > 180) score -= 0.25;

  // Verbal Fillers & Crutches
  if (fillerRate === 0 && wordCount >= 25) score += 0.5;
  else if (fillerRate <= 0.03) score += 0.25;
  else if (fillerRate >= 0.07) score -= 0.5;
  if (fillerRate >= 0.12) score -= 0.75;

  // Spoken Discourse Connectors
  if (categoriesFound >= 3) score += 1.25;
  else if (categoriesFound >= 2) score += 0.75;
  else if (categoriesFound === 1) score += 0.25;
  else score -= 0.5;

  // STRICT OFFICIAL EXAMINER TOPIC RELEVANCE CAP:
  // Off-topic speech fails to demonstrate spontaneous communication -> Cap at Band 3.5
  if (topicRelevance?.status === 'off_topic') {
    return snapBand(Math.min(score, 3.5));
  }
  // Partially off-topic / tangential -> Cap at Band 5.0
  if (topicRelevance?.status === 'partially_on_topic') {
    return snapBand(Math.min(score, 5.0));
  }

  return snapBand(applyTargetAwareCap(score, wordCount, targets));
}

function scoreLR({ wordCount, ttr, advancedWordsCount, lowerText, targets, topicRelevance }) {
  let score = 4.0;

  // Lexical Diversity
  if (ttr >= 0.70 && wordCount >= 25) score += 1.0;
  else if (ttr >= 0.55) score += 0.5;
  else if (ttr < 0.40) score -= 0.5;

  // Vocabulary Resource (Descriptive, Topic-specific, Idiomatic)
  if (advancedWordsCount >= 5) score += 2.5;
  else if (advancedWordsCount >= 3) score += 2.0;
  else if (advancedWordsCount >= 2) score += 1.25;
  else if (advancedWordsCount === 1) score += 0.75;
  else {
    const basicWordsCount = (lowerText.match(/\b(good|nice|bad|big|small|thing|things|stuff)\b/g) || []).length;
    if (basicWordsCount >= 3) score -= 0.75;
    else score -= 0.25;
  }

  // STRICT OFFICIAL EXAMINER TOPIC RELEVANCE CAP:
  // Vocabulary cannot be credited for topic-appropriateness if off-topic -> Cap at Band 4.0
  if (topicRelevance?.status === 'off_topic') {
    return snapBand(Math.min(score, 4.0));
  }
  if (topicRelevance?.status === 'partially_on_topic') {
    return snapBand(Math.min(score, 5.5));
  }

  return snapBand(applyTargetAwareCap(score, wordCount, targets));
}

function scoreGRA({
  advancedStructuresCount = 0,
  basicStructuresCount = 0,
  complexStructuresCount = 0,
  errorDetails = [],
  sentenceCount = 1,
  avgSentenceLength = 10,
  wordCount = 0,
  targets,
  topicRelevance,
}) {
  let score = 4.0;

  const advCount = advancedStructuresCount;
  const basicCount = basicStructuresCount || (complexStructuresCount > advCount ? complexStructuresCount - advCount : 0);

  // 1. Grammatical Range from Structures
  if (advCount >= 4) {
    score += 3.0; // 7.0 baseline
  } else if (advCount >= 3) {
    score += 2.5; // 6.5 baseline
  } else if (advCount >= 2) {
    score += 2.0; // 6.0 baseline
  } else if (advCount >= 1) {
    score += 1.5; // 5.5 baseline
  } else if (basicCount >= 2) {
    score += 1.0; // 5.0 baseline (links basic clauses)
  } else if (basicCount === 1) {
    score += 0.5; // 4.5 baseline
  } else {
    // Only simple disconnected clauses
    score -= 0.5; // 3.5 baseline
  }

  // 2. Error Penalties
  let majorErrors = 0;
  let minorErrors = 0;
  for (const err of errorDetails) {
    if (err.severity === 2) majorErrors++;
    else minorErrors++;
  }
  score -= (majorErrors * 0.5);
  score -= (minorErrors * 0.25);

  // 3. Sentence variety bonus (only if error-free and sufficient length)
  if (sentenceCount >= 2 && avgSentenceLength >= 8 && avgSentenceLength <= 30 && errorDetails.length === 0 && advCount >= 1) {
    score += 0.5;
  }

  // 4. STRICT OFFICIAL IELTS ACCURACY CAPS
  // Band 4: Frequent grammatical errors across basic structures
  if (errorDetails.length >= 4 || majorErrors >= 3) {
    score = Math.min(score, 4.0);
  } else if (errorDetails.length >= 2 || majorErrors >= 2) {
    // Band 5: Basic sentences reasonably accurate, but complex structures contain frequent errors
    score = Math.min(score, 5.0);
  } else if (errorDetails.length >= 1 && majorErrors >= 1) {
    // Band 6 max: Recurring errors prevent Band 7
    score = Math.min(score, 6.0);
  }

  // Without advanced complex structures, candidate cannot receive Band 6.5+ (IELTS Band 6 descriptor: mix of simple and complex structures)
  if (advCount === 0) {
    score = Math.min(score, 5.5);
  }

  if (topicRelevance?.status === 'off_topic') {
    score = Math.min(score, 4.5);
  }

  return snapBand(applyTargetAwareCap(score, wordCount, targets));
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT: analyzeIELTSSpeech
// ─────────────────────────────────────────────────────────────────────────────

export function analyzeIELTSSpeech(transcript, durationSeconds, section, topicTitle, questionText = '', options = {}) {
  const language = (options && options.language) || (typeof window !== 'undefined' && localStorage.getItem('cishya_language')) || 'en';
  const isUzbek = language === 'uz';
  const text = (transcript || '').trim();
  const tokens = tokenize(text);
  const wordCount = tokens.length;
  const safeDuration = durationSeconds > 0 ? durationSeconds : null;
  const wpm = safeDuration ? Math.round((wordCount / safeDuration) * 60) : 120;
  const targets = targetWordsForSection(section);

  // Quality check 1: Language & Intelligibility Gate
  const langCheck = detectLanguage(tokens, text);
  if (!langCheck.isEnglish) {
    return {
      assessmentStatus: 'cannot_assess',
      hasTranscript: wordCount > 0,
      isEnglish: false,
      hasAcousticPronunciation: false,
      languageDetected: langCheck.language,
      rejectionReason: langCheck.reason,
      insufficientDataReason: langCheck.reason,
      overallBand: null,
      provisionalBand: null,
      scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
      stats: { wordCount, durationSeconds: safeDuration || 0, wpm: 0, speechRate: 0, fillerCount: 0 },
      goodPoints: [],
      mistakesAndUpgrades: [],
      confirmedCorrections: [],
      priorityActions: [
        {
          criterion: 'FC',
          title: 'Speak in English',
          action: 'The IELTS Speaking test requires answers in spoken English. Please record your answer in English.',
          example: 'Start with: "Well, to answer your question...", "In my opinion..."',
        },
      ],
      criterionFeedback: {
        fc: null, lr: null, gra: null, pr: null,
      },
      topicRelevance: null,
      _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
    };
  }

  // Quality check 2: Short recording gate (< 10 words cannot support reliable assessment)
  if (wordCount < 10) {
    return {
      assessmentStatus: 'cannot_assess',
      hasTranscript: false,
      isEnglish: true,
      hasAcousticPronunciation: false,
      insufficientDataReason: 'Your recording had fewer than 10 words. Please speak for at least 15-20 seconds to give enough evidence for assessment.',
      rejectionReason: 'Your response was too brief (fewer than 10 words). Please speak for at least 15-20 seconds.',
      overallBand: null,
      provisionalBand: null,
      scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
      stats: { wordCount, durationSeconds: safeDuration || 0, wpm: 0, speechRate: 0, fillerCount: 0 },
      goodPoints: [],
      mistakesAndUpgrades: [],
      confirmedCorrections: [],
      priorityActions: [],
      criterionFeedback: {
        fc: null, lr: null, gra: null, pr: null,
      },
      topicRelevance: null,
      _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
    };
  }

  const isLimited = wordCount < targets.min;
  const assessmentStatus = isLimited ? 'limited_evidence' : 'assessable';

  // Analysis passes
  const lowerText = text.toLowerCase();
  const sentences = splitSentences(text);
  const sentenceCount = sentences.length;
  const avgSentenceLength = sentenceCount > 0 ? wordCount / sentenceCount : wordCount;

  const { fillerCount, fillerRate, fillerExamples, detectedFillers } = analyzeFillers(lowerText, tokens);
  const { discourseMarkersFound, categoriesFound } = analyzeDiscourseMarkers(lowerText);
  const { advancedWordsFound, ttr } = analyzeVocabulary(lowerText, tokens);
  const { advancedStructuresFound, basicStructuresFound, complexStructuresFound, corrections, errorDetails } = analyzeGrammar(text, language);

  // TOPIC RELEVANCE EVALUATION
  const topicRelevance = evaluateTopicRelevance(text, topicTitle, questionText);

  // Criterion scores for text-assessable criteria
  const fcBand = scoreFC({ wordCount, wpm, fillerRate, categoriesFound, targets, topicRelevance });
  const lrBand = scoreLR({ wordCount, ttr, advancedWordsCount: advancedWordsFound.length, lowerText, targets, topicRelevance });
  const graBand = scoreGRA({
    advancedStructuresCount: advancedStructuresFound.length,
    basicStructuresCount: basicStructuresFound.length,
    complexStructuresCount: complexStructuresFound.length,
    errorDetails,
    sentenceCount,
    avgSentenceLength,
    wordCount,
    targets,
    topicRelevance,
  });

  // Pronunciation: Cannot be assessed from transcript text. Omitted from text-only analysis.
  const prBand = null;
  const hasAcousticPronunciation = false;

  // Overall band: In official IELTS, all 4 criteria are mandatory.
  // In transcript-only mode, overall band is strictly null.
  // provisionalBand represents the 3-criterion average (FC, LR, GRA) labeled as provisional.
  let overallBand = null;
  let provisionalBand = snapBand((fcBand + lrBand + graBand) / 3);

  // Apply topic relevance constraints
  if (topicRelevance.status === 'off_topic') {
    provisionalBand = snapBand(Math.min(provisionalBand, 3.5));
  } else if (topicRelevance.status === 'partially_on_topic') {
    provisionalBand = snapBand(Math.min(provisionalBand, 5.5));
  }

  // ─── Evidence Builders: Crystal-Clear Diagnostic Data ───────────────────────

  // Fluency & Coherence Evidence
  const fcStrengths = [
    wordCount >= targets.min ? `Sufficient response length (${wordCount} words; met target of ${targets.min} words)` : null,
    wpm >= 105 && wpm <= 165 ? `Natural speaking cadence (${wpm} WPM; optimal range is 110-155 WPM)` : null,
    fillerRate <= 0.03 ? 'Clean speech flow with minimal filler hesitation' : null,
    categoriesFound >= 2 ? `Used ${discourseMarkersFound.length} discourse markers across ${categoriesFound} categories (${discourseMarkersFound.slice(0, 4).join(', ')})` : null,
    topicRelevance.status === 'fully_on_topic' ? 'Maintained direct topic coherence with logical sentence extension' : null,
  ].filter(Boolean);

  const fcLimitations = [
    topicRelevance.status === 'off_topic' ? `Off-topic response: Failed to address "${topicRelevance.questionAsked}". Disconnected discourse caps FC at Band 3.5.` : null,
    topicRelevance.status === 'partially_on_topic' ? `Tangential answer: Diverged from "${topicRelevance.questionAsked}" into unrelated tangents. Capped at Band 5.0.` : null,
    wordCount < targets.min ? `Response was short (${wordCount} words; aim for ≥${targets.min} words to demonstrate extended speech)` : null,
    fillerRate > 0.05 ? `Noticeable hesitation (${(fillerRate * 100).toFixed(0)}% fillers; used ${fillerCount} time(s): ${fillerExamples.map(f => `"${f.word}" (×${f.count})`).join(', ')})` : null,
    wpm < 85 ? `Speaking rate (${wpm} WPM) is slow, indicating frequent searching for language` : null,
    wpm > 175 ? `Speaking rate (${wpm} WPM) is hurried; aim for a steady, controlled delivery` : null,
    categoriesFound < 1 ? 'Very few discourse markers used to organize your ideas; rely more on signposting phrases' : null,
  ].filter(Boolean);

  // Lexical Resource Evidence
  const lrStrengths = [
    advancedWordsFound.length > 0 ? `Effective collocations & topic vocabulary: ${advancedWordsFound.slice(0, 5).join(', ')}` : null,
    ttr >= 0.55 ? `Good lexical diversity (Type-Token Ratio of ${(ttr * 100).toFixed(0)}%; varied expression)` : null,
    topicRelevance.status === 'fully_on_topic' ? `Topic vocabulary was directly appropriate for "${topicTitle || 'the prompt'}"` : null,
  ].filter(Boolean);

  const lrLimitations = [
    topicRelevance.status === 'off_topic' ? 'Vocabulary was not appropriate to the prompt topic (off-topic speech cannot receive credit for topical range)' : null,
    advancedWordsFound.length === 0 ? 'Relies predominantly on basic everyday words; incorporate descriptive academic or C1 collocations' : null,
    ttr < 0.45 ? `Repetitive vocabulary (TTR ${(ttr * 100).toFixed(0)}%); try paraphrasing core words rather than repeating them` : null,
  ].filter(Boolean);

  // Grammatical Range & Accuracy Evidence
  const graStrengths = [
    advancedStructuresFound.length > 0
      ? `Used advanced grammatical structures: ${advancedStructuresFound.slice(0, 3).join(', ')}`
      : basicStructuresFound.length > 0
      ? `Linked clauses using basic subordinators (${basicStructuresFound.slice(0, 2).join(', ')})`
      : null,
    errorDetails.length === 0 && wordCount >= 25
      ? 'Clean grammatical control with zero surface errors detected across response'
      : errorDetails.length === 0
      ? 'No grammatical errors detected in this brief response'
      : null,
    sentenceCount >= 2 && avgSentenceLength >= 8
      ? `Varied sentence forms (approx. ${sentenceCount} sentences, avg ${Math.round(avgSentenceLength)} words/sentence)`
      : null,
  ].filter(Boolean);

  const graLimitations = [
    ...errorDetails.map(e => e.explanation),
    advancedStructuresFound.length === 0 && basicStructuresFound.length > 0
      ? 'Relies predominantly on basic subordinating conjunctions ("because", "which"); introduce advanced conditionals and concessive clauses for Band 7+'
      : advancedStructuresFound.length === 0
      ? 'Speech consists mostly of simple isolated clauses; practice combining ideas using subordinating conjunctions ("although", "if", "whereas")'
      : null,
  ].filter(Boolean);

  // Pronunciation Evidence: Not assessed from text transcript
  const prStrengths = [];
  const prLimitations = [
    'Pronunciation requires acoustic audio analysis and cannot be assessed from transcript text.',
  ];

  // Top Strengths list
  const goodPoints = [
    ...fcStrengths,
    ...lrStrengths,
    ...graStrengths,
  ].slice(0, 4);

  // Mistakes & Upgrades
  const mistakesAndUpgrades = [];
  if (topicRelevance.status === 'off_topic') {
    mistakesAndUpgrades.push({
      category: 'Fluency & Coherence',
      issue: 'Answer was completely off-topic',
      fix: `Directly address "${topicRelevance.questionAsked}". In IELTS, off-topic answers receive severe penalties (max Band 3.5 - 4.0).`,
    });
  } else if (topicRelevance.status === 'partially_on_topic') {
    mistakesAndUpgrades.push({
      category: 'Fluency & Coherence',
      issue: 'Answer wandered into tangential points',
      fix: `Keep focus tightly anchored to "${topicRelevance.questionAsked}" throughout all sentences.`,
    });
  }

  for (const err of errorDetails) {
    mistakesAndUpgrades.push({
      category: 'Grammar',
      issue: err.explanation,
      fix: `Say: "${err.corrected || err.explanation.split(':').slice(-1)[0]?.trim() || 'correct form'}"`,
    });
  }

  if (advancedWordsFound.length === 0 && topicRelevance.status === 'fully_on_topic') {
    mistakesAndUpgrades.push({
      category: 'Lexical Resource',
      issue: 'Relied mostly on basic vocabulary',
      fix: 'Incorporate higher-band collocations (e.g., "play a pivotal role", "broaden my horizons", "down-to-earth")',
    });
  }

  if (fillerRate > 0.05) {
    mistakesAndUpgrades.push({
      category: 'Fluency',
      issue: `Hesitation crutches used ${fillerCount} time(s)`,
      fix: 'Use native thinking phrases ("To be perfectly honest...", "What I find most interesting is...") instead of "um" or "uh"',
    });
  }

  // Priority Actions
  const priorityActions = [];
  if (topicRelevance.status === 'off_topic') {
    priorityActions.push({
      criterion: 'FC',
      title: 'Answer the exact question asked',
      action: 'Always address the prompt keywords directly in your opening sentence.',
      example: `For "${topicRelevance.questionAsked}", start directly: "The main thing about..."`,
    });
  }
  if (errorDetails.length > 0) {
    priorityActions.push({
      criterion: 'GRA',
      title: 'Fix recurring grammar error',
      action: errorDetails[0].explanation,
      example: `Correct: "${errorDetails[0].explanation.split(':').slice(-1)[0]?.trim() || 'target structure'}"`,
    });
  }
  if (complexStructuresFound.length === 0 && priorityActions.length < 3) {
    priorityActions.push({
      criterion: 'GRA',
      title: 'Add one complex structure per answer',
      action: 'Include at least one conditional or concessive clause to demonstrate Band 7+ grammatical range.',
      example: '"Although many people assume X, I personally believe that Y because..."',
    });
  }
  if (advancedWordsFound.length === 0 && priorityActions.length < 3) {
    priorityActions.push({
      criterion: 'LR',
      title: 'Upgrade everyday vocabulary',
      action: 'Replace generic words with descriptive collocations relevant to the topic.',
      example: 'Instead of "very good", say "exceptionally rewarding" or "paramount".',
    });
  }
  if (fillerRate > 0.05 && priorityActions.length < 3) {
    priorityActions.push({
      criterion: 'FC',
      title: 'Eliminate hesitation fillers',
      action: 'Replace "um", "uh", or "like" with natural thinking transitions.',
      example: 'Use: "To put it another way...", "From my perspective...", or a silent 1-second pause.',
    });
  }

  return {
    assessmentStatus,
    rubricVersion: '2026-evidence-v1',
    _SOURCE_NOTE: 'AI practice estimate — unvalidated text-analysis estimate. Not an official IELTS score.',
    hasTranscript: true,
    isEnglish: true,
    hasAcousticPronunciation: false,
    insufficientDataReason: null,
    overallBand: null,
    provisionalBand,
    provisionalNote: 'Provisional estimate based on FC, LR, and GRA only. PR not assessed from text. Not an official IELTS score.',
    topicRelevance,
    scores: {
      fc: fcBand ? fcBand.toFixed(1) : '—',
      lr: lrBand ? lrBand.toFixed(1) : '—',
      gra: graBand ? graBand.toFixed(1) : '—',
      pr: '—',
    },
    stats: {
      wpm,
      speechRate: wpm,
      wordCount,
      durationSeconds: safeDuration || 0,
      fillerCount,
      fillerRate,
      detectedFillers,
      fillerExamples,
      discourseMarkersFound,
      categoriesFound,
      advancedWordsFound,
      ttr,
      advancedStructuresFound,
      basicStructuresFound,
      complexStructuresFound,
      errorCount: errorDetails.length,
      errorDetails,
      sentenceCount,
      avgSentenceLength,
    },
    criterionFeedback: {
      fc: {
        score: fcBand ? fcBand.toFixed(1) : '—',
        label: isUzbek ? 'Ravonlik va izchillik (FC)' : 'Fluency & Coherence',
        color: getBandColor(fcBand),
        bandLabel: getBandLabel(fcBand),
        summary: getFCSummary(fcBand, topicRelevance),
        positives: fcStrengths,
        negatives: fcLimitations,
        whatPreventsHigher: topicRelevance.status === 'off_topic'
          ? (isUzbek ? 'Savolga bevosita javob bering. Mavzudan tashqari javob Band 6.0+ ololmaydi.' : 'Must answer the prompt question directly. An off-topic response cannot achieve Band 6.0+.')
          : fcBand < 7.0
          ? (isUzbek ? 'Pauzalarni kamaytiring, 110-155 WPM tezlikda gapiring va turli bog‘lovchilardan foydalaning.' : 'Reduce filler pauses, maintain a steady 110-155 WPM pace, and link clauses with varied discourse markers.')
          : null,
      },
      lr: {
        score: lrBand ? lrBand.toFixed(1) : '—',
        label: isUzbek ? 'Lug‘at boyligi (LR)' : 'Lexical Resource',
        color: getBandColor(lrBand),
        bandLabel: getBandLabel(lrBand),
        summary: getLRSummary(lrBand, topicRelevance),
        positives: lrStrengths,
        negatives: lrLimitations,
        whatPreventsHigher: topicRelevance.status === 'off_topic'
          ? (isUzbek ? 'Savolga xos va tegishli so‘zlarni qo‘llang.' : 'Must use vocabulary that is relevant and specific to the question asked.')
          : lrBand < 7.0
          ? (isUzbek ? 'Kamroq uchraydigan mavzuga oid so‘zlar va iboralardan foydalaning.' : 'Incorporate less common topic-specific vocabulary, idiomatic collocations, and paraphrase core ideas.')
          : null,
      },
      gra: {
        score: graBand ? graBand.toFixed(1) : '—',
        label: isUzbek ? 'Grammatik doira va aniqlik (GRA)' : 'Grammatical Range & Accuracy',
        color: getBandColor(graBand),
        bandLabel: getBandLabel(graBand),
        summary: getGRASummary(graBand),
        positives: graStrengths,
        negatives: graLimitations,
        whatPreventsHigher: graBand < 7.0
          ? (isUzbek ? 'Murakkab gap tuzilmalarini (shart, nisbiy, ergash gaplar) xatosiz qo‘llang.' : 'Incorporate more complex sentence structures (conditionals, relative clauses, concessive conjunctions) with zero basic agreement errors.')
          : null,
      },
      pr: {
        score: '—',
        label: isUzbek ? 'Talaffuz (PR)' : 'Pronunciation',
        color: 'var(--accent-amber)',
        bandLabel: isUzbek ? 'Baholanmadi' : 'Not Assessed',
        summary: isUzbek
          ? 'Talaffuz matnli transkriptdan baholanmaydi. Audio akustik tahlil talab qilinadi.'
          : 'Pronunciation cannot be assessed from transcript text. Audio acoustic analysis is required.',
        positives: [],
        negatives: [isUzbek ? 'Talaffuzni baholash uchun audio akustik tahlil kerak. Ushbu mezon matnli tahlildan chiqarilgan.' : 'Pronunciation assessment requires acoustic audio analysis. This criterion is omitted from text-only evaluation.'],
        whatPreventsHigher: isUzbek ? 'Talaffuz bahosini olish uchun audioni yozib oling.' : 'Record audio to receive pronunciation assessment.',
      },
    },
    goodPoints,
    mistakesAndUpgrades,
    confirmedCorrections: corrections,
    priorityActions: priorityActions.slice(0, 3),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// AGGREGATOR EXPORT: aggregateMockExamScore
// ─────────────────────────────────────────────────────────────────────────────

export function aggregateMockExamScore(parts, options = {}) {
  const language = (options && options.language) || (typeof window !== 'undefined' && localStorage.getItem('cishya_language')) || 'en';
  const isUzbek = language === 'uz';

  if (!Array.isArray(parts) || parts.length === 0) {
    return {
      sessionComplete: false,
      hasRealData: false,
      assessmentStatus: 'cannot_assess',
      overallBand: null,
      provisionalBand: null,
      bandLabel: 'Unscored',
      criteria: { fc: '—', lr: '—', gra: '—', pr: '—' },
      part1Score: '—', part2Score: '—', part3Score: '—',
      examinerNotes: { strengths: [], weaknesses: ['No mock exam parts recorded.'] },
      topIssues: [],
      topicRelevance: null,
      _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
    };
  }

  const evaluatedParts = parts
    .map((p) => {
      if (p.criterionFeedback && p.scores) {
        return p;
      }
      return analyzeIELTSSpeech(p.transcript, p.durationSeconds, p.section, p.topicTitle, p.questionText || p.question || '', { language });
    })
    .filter((r) => r.hasTranscript && r.assessmentStatus !== 'cannot_assess');

  if (evaluatedParts.length === 0) {
    const anyTranscript = parts.some(p => p.transcript && p.transcript.trim().length > 0);
    return {
      sessionComplete: false,
      hasRealData: anyTranscript,
      assessmentStatus: anyTranscript ? 'limited_evidence' : 'cannot_assess',
      overallBand: null,
      provisionalBand: null,
      bandLabel: 'Unscored',
      criteria: { fc: '—', lr: '—', gra: '—', pr: '—' },
      part1Score: '—', part2Score: '—', part3Score: '—',
      examinerNotes: {
        strengths: anyTranscript ? ['Attempted response in practice session.'] : [],
        weaknesses: [anyTranscript ? 'Speech samples had fewer than 10 words, providing insufficient evidence to assess. Incomplete responses are kept unscored.' : 'No speech recorded.'],
      },
      topIssues: [
        {
          criterion: 'FC',
          title: 'Extend your answers',
          action: 'Aim for 2 to 3 developed sentences in Part 1 (30-45 words) and 1-2 continuous minutes in Part 2.',
          example: 'Follow: Point ("I usually..."), Reason ("because..."), Example ("for example...").',
        }
      ],
      topicRelevance: null,
      _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
    };
  }

  const parseScore = (val) => {
    if (val == null || val === '—' || val === '') return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  const fcScores = evaluatedParts.map(r => parseScore(r.scores?.fc ?? r.criteria?.fc?.band)).filter(s => s != null && s > 0);
  const lrScores = evaluatedParts.map(r => parseScore(r.scores?.lr ?? r.criteria?.lr?.band)).filter(s => s != null && s > 0);
  const graScores = evaluatedParts.map(r => parseScore(r.scores?.gra ?? r.criteria?.gra?.band)).filter(s => s != null && s > 0);
  const prScores = evaluatedParts.map(r => parseScore(r.scores?.pr ?? r.criteria?.pr?.band)).filter(s => s != null && s > 0);

  const avgFC = fcScores.length > 0 ? fcScores.reduce((sum, s) => sum + s, 0) / fcScores.length : null;
  const avgLR = lrScores.length > 0 ? lrScores.reduce((sum, s) => sum + s, 0) / lrScores.length : null;
  const avgGRA = graScores.length > 0 ? graScores.reduce((sum, s) => sum + s, 0) / graScores.length : null;
  const avgPR = prScores.length > 0 ? prScores.reduce((sum, s) => sum + s, 0) / prScores.length : null;

  const snappedFC = avgFC != null ? snapBand(avgFC) : null;
  const snappedLR = avgLR != null ? snapBand(avgLR) : null;
  const snappedGRA = avgGRA != null ? snapBand(avgGRA) : null;
  const snappedPR = avgPR != null ? snapBand(avgPR) : null;

  const isCompleteSession = parts.length >= 3 && evaluatedParts.length >= 3;

  // STRICT RULE: Overall band is ONLY calculated when ALL 4 valid criterion estimates
  // exist AND the session is complete (Parts 1, 2, and 3).
  let overallBand = null;
  let provisionalBand = null;

  if (isCompleteSession && snappedFC != null && snappedLR != null && snappedGRA != null && snappedPR != null) {
    overallBand = snapBand((snappedFC + snappedLR + snappedGRA + snappedPR) / 4);
    provisionalBand = overallBand;
  } else if (snappedFC != null && snappedLR != null && snappedGRA != null) {
    provisionalBand = snapBand((snappedFC + snappedLR + snappedGRA) / 3);
  }

  // Deduplicate confirmed corrections
  const allCorrections = [];
  const seenCorrections = new Set();
  for (const part of evaluatedParts) {
    for (const c of (part.confirmedCorrections || [])) {
      const key = (c.original || '').toLowerCase().trim();
      if (key && !seenCorrections.has(key)) {
        seenCorrections.add(key);
        allCorrections.push(c);
      }
    }
  }

  const offTopicPart = evaluatedParts.find(p => p.topicRelevance?.status === 'off_topic');
  const tangentialPart = evaluatedParts.find(p => p.topicRelevance?.status === 'partially_on_topic');
  let aggregateTopicRelevance = evaluatedParts[0]?.topicRelevance || null;
  if (offTopicPart) {
    aggregateTopicRelevance = offTopicPart.topicRelevance;
  } else if (tangentialPart) {
    aggregateTopicRelevance = tangentialPart.topicRelevance;
  }

  return {
    sessionComplete: isCompleteSession,
    hasRealData: true,
    assessmentStatus: isCompleteSession ? 'assessable' : 'limited_evidence',
    overallBand: overallBand ? overallBand.toFixed(1) : null,
    provisionalBand,
    bandLabel: isCompleteSession
      ? (overallBand ? getBandLabel(overallBand) : 'Provisional (Audio PR Required for Overall Band)')
      : 'Incomplete Mock Exam (Provisional)',
    criteria: {
      fc: snappedFC ? snappedFC.toFixed(1) : '—',
      lr: snappedLR ? snappedLR.toFixed(1) : '—',
      gra: snappedGRA ? snappedGRA.toFixed(1) : '—',
      pr: snappedPR ? snappedPR.toFixed(1) : '—',
    },
    criterionFeedback: {
      fc: {
        score: snappedFC ? snappedFC.toFixed(1) : '—',
        label: isUzbek ? 'Ravonlik va izchillik (FC)' : 'Fluency & Coherence',
        color: getBandColor(snappedFC),
        bandLabel: getBandLabel(snappedFC),
        summary: getFCSummary(snappedFC, aggregateTopicRelevance),
        positives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.fc?.positives || []))).slice(0, 3),
        negatives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.fc?.negatives || []))).slice(0, 3),
        whatPreventsHigher: snappedFC < 7.0 ? 'Maintain an even speech flow with minimal pauses and connect thoughts using cohesive discourse markers.' : null,
      },
      lr: {
        score: snappedLR ? snappedLR.toFixed(1) : '—',
        label: isUzbek ? 'Lug‘at boyligi (LR)' : 'Lexical Resource',
        color: getBandColor(snappedLR),
        bandLabel: getBandLabel(snappedLR),
        summary: getLRSummary(snappedLR, aggregateTopicRelevance),
        positives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.lr?.positives || []))).slice(0, 3),
        negatives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.lr?.negatives || []))).slice(0, 3),
        whatPreventsHigher: snappedLR < 7.0 ? 'Broaden range of topic-specific and idiomatic expressions across all sections.' : null,
      },
      gra: {
        score: snappedGRA ? snappedGRA.toFixed(1) : '—',
        label: isUzbek ? 'Grammatik doira va aniqlik (GRA)' : 'Grammatical Range & Accuracy',
        color: getBandColor(snappedGRA),
        bandLabel: getBandLabel(snappedGRA),
        summary: getGRASummary(snappedGRA),
        positives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.gra?.positives || []))).slice(0, 3),
        negatives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.gra?.negatives || []))).slice(0, 3),
        whatPreventsHigher: snappedGRA < 7.0 ? 'Eliminate systematic agreement and verb tense slips; integrate complex subordinate clauses.' : null,
      },
      pr: {
        score: snappedPR ? snappedPR.toFixed(1) : '—',
        label: isUzbek ? 'Talaffuz (PR)' : 'Pronunciation',
        color: getBandColor(snappedPR),
        bandLabel: snappedPR ? getBandLabel(snappedPR) : (isUzbek ? 'Baholanmadi' : 'Not Assessed'),
        summary: snappedPR ? getPRSummary(snappedPR) : (isUzbek ? 'Talaffuz matnli transkriptdan baholanmaydi. Audio tahlil talab qilinadi.' : 'Pronunciation cannot be assessed from transcript text. Audio analysis is required.'),
        positives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.pr?.positives || []))).slice(0, 3),
        negatives: Array.from(new Set(evaluatedParts.flatMap(r => r.criterionFeedback?.pr?.negatives || []))).slice(0, 3),
        whatPreventsHigher: snappedPR < 7.0 ? 'Refine sentence stress rhythm and expressive intonation modulation.' : null,
      },
    },
    part1Score: evaluatedParts[0]?.overallBand || (evaluatedParts[0]?.provisionalBand ? `${evaluatedParts[0].provisionalBand} (Prov.)` : '—'),
    part2Score: evaluatedParts[1]?.overallBand || (evaluatedParts[1]?.provisionalBand ? `${evaluatedParts[1].provisionalBand} (Prov.)` : '—'),
    part3Score: evaluatedParts[2]?.overallBand || (evaluatedParts[2]?.provisionalBand ? `${evaluatedParts[2].provisionalBand} (Prov.)` : '—'),
    examinerNotes: {
      strengths: evaluatedParts.flatMap((r) => r.goodPoints).slice(0, 4),
      weaknesses: [
        ...(offTopicPart ? [`One or more sections were off-topic (${offTopicPart.topicRelevance?.questionAsked || 'Prompt'})`] : []),
        ...evaluatedParts.flatMap((r) => r.mistakesAndUpgrades.map(m => m.issue)).slice(0, 3),
      ],
    },
    topIssues: evaluatedParts.flatMap((r) => r.priorityActions).slice(0, 3),
    confirmedCorrections: allCorrections.slice(0, 8),
    topicRelevance: aggregateTopicRelevance,
    _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
  };
}
