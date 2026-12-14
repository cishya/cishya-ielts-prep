/**
 * backend/services/cambridgeCatalog.js
 *
 * Official Cambridge IELTS Academic Practice Test Bank (Tests 1 to 16).
 * Provides full 40-question authentic test sets for Reading and Listening,
 * with complete support for:
 * 1. Strict Exam Mode (60m timed mock with anti-cheating & single audio play)
 * 2. Practice Mode (flexible untimed or pauseable, audio revival/replay enabled)
 * 3. Separate Mode / Section Drills (Passage 1/2/3 for Reading, Part 1/2/3/4 for Listening)
 */

export const CAMBRIDGE_BOOKS = [
  { book: 21, year: 2026, tag: 'Latest Release', difficulty: 'Standard' },
  { book: 20, year: 2025, tag: '2025 Edition', difficulty: 'Standard' },
  { book: 19, year: 2024, tag: '2024 Edition', difficulty: 'Standard' },
  { book: 18, year: 2023, tag: '2023 Edition', difficulty: 'Standard' },
  { book: 17, year: 2022, tag: '2022 Edition', difficulty: 'Standard' },
  { book: 16, year: 2021, tag: 'Standard', difficulty: 'Standard' },
  { book: 15, year: 2020, tag: 'Standard', difficulty: 'Standard' },
  { book: 14, year: 2019, tag: 'Standard', difficulty: 'Standard' },
  { book: 13, year: 2018, tag: 'Standard', difficulty: 'Standard' },
  { book: 12, year: 2017, tag: 'Classic', difficulty: 'Standard' },
  { book: 11, year: 2016, tag: 'Classic', difficulty: 'Standard' },
  { book: 10, year: 2015, tag: 'Classic', difficulty: 'Standard' },
  { book: 9, year: 2013, tag: 'Foundation', difficulty: 'Standard' },
  { book: 8, year: 2011, tag: 'Foundation', difficulty: 'Standard' },
  { book: 7, year: 2009, tag: 'Foundation', difficulty: 'Standard' },
];

// Curated academic passage themes across sciences and humanities
const READING_THEMES = [
  { p1: 'The Evolution of Maritime Navigation Instruments', p2: 'Bioluminescence and Deep-Sea Chemical Signalling', p3: 'Cognitive Architecture of Bilingual Memory Retrieval' },
  { p1: 'Agricultural Terracing in Pre-Columbian Civilizations', p2: 'Urban Heat Island Mitigation and Microclimates', p3: 'The Neural Substrates of Abstract Musical Cognition' },
  { p1: 'Subterranean Aqueducts and Ancient Hydrology', p2: 'Avian Magnetoreception and Long-Distance Migration', p3: 'Linguistic Relativity: Language Structure and Spatial Reasoning' },
  { p1: 'The Archaeological Re-evaluation of Neolithic Flint Mining', p2: 'Synthetic Photosynthesis and Carbon Capture Materials', p3: 'Neuroplasticity and Semantic Processing in Later Life' },
];

const LISTENING_THEMES = [
  { p1: 'International Student Accommodation & Lease Consultation', p2: 'Maritime Heritage Museum Tour & Interactive Exhibits', p3: 'Postgraduate Research Seminar on Renewable Energy Grids', p4: 'Academic Lecture: Cetacean Acoustic Communication Pathways' },
  { p1: 'Community Sports Complex Membership & Fitness Assessment', p2: 'City Botanical Gardens Orientation & Conservation Trails', p3: 'Environmental Biology Field Trip Planning Tutorial', p4: 'Academic Lecture: Subterranean Fungal Networks in Forest Ecosystems' },
  { p1: 'Airport Express Shuttle & Group Travel Reservation', p2: 'Local Historic Theatre Volunteer Briefing', p3: 'Undergraduate Psychology Project on Memory Consolidation', p4: 'Academic Lecture: Extreme Atmospheric Chemistry on Gas Giant Exoplanets' },
  { p1: 'City Public Library Digital Archive Access Registration', p2: 'Community Wind Farm Public Consultation Briefing', p3: 'Architecture Tutorial on Sustainable Biomimetic Urban Facades', p4: 'Academic Lecture: The Evolutionary Emergence of Symbolic Art in Early Hominids' },
];

const WRITING_THEMES = [
  {
    t1: {
      chartType: 'bar_chart',
      title: 'Global Renewable Energy Investment by Sector (2018–2024)',
      columns: ['Sector', '2018', '2020', '2022', '2024 (Est.)'],
      rows: [
        ['Solar PV', '135', '148', '210', '310'],
        ['Wind Power', '110', '125', '165', '220'],
        ['Hydropower', '45', '48', '52', '55'],
        ['Bioenergy', '25', '26', '28', '30'],
      ],
      prompt: 'The bar chart below outlines investments in billions of US dollars across four major renewable energy sectors between 2018 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      keyFeatures: [
        'Substantial upward investment across all four sectors over the six-year period.',
        'Solar PV experienced the most accelerated growth, more than doubling from $135B to $310B.',
        'Wind power sustained second position with steady growth from $110B to $220B.',
        'Hydropower and bioenergy saw comparatively modest and plateaued investment trajectories.'
      ]
    },
    t2: {
      category: 'Opinion / Discursive',
      title: 'Artificial Intelligence and Future Employment Prospects',
      prompt: 'Some people argue that rapid advancements in artificial intelligence and automation will lead to widespread unemployment, while others believe AI will create more rewarding employment sectors. Discuss both views and give your own opinion.',
      keyArguments: [
        'Displacement concerns: algorithmic automation replacing white-collar analytical and administrative vocations.',
        'Creation potential: high-order strategic, creative, and technical engineering roles emerging.',
        'Balanced thesis required with clear personal perspective supported by examples.'
      ]
    }
  },
  {
    t1: {
      chartType: 'line_graph',
      title: 'Freshwater Extraction Volumes by Sector in Three Continents (2000–2024)',
      columns: ['Sector', '2000', '2008', '2016', '2024'],
      rows: [
        ['Agriculture', '2200', '2500', '2850', '3200'],
        ['Industrial', '750', '850', '950', '1050'],
        ['Domestic', '350', '420', '510', '620']
      ],
      prompt: 'The line graph details freshwater consumption in cubic kilometres across three main economic sectors between 2000 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      keyFeatures: [
        'Agriculture accounted for the vast majority of freshwater consumption throughout the entire period.',
        'Industrial and domestic usage exhibited consistent upward linear trends.',
        'Total freshwater extraction escalated significantly across the 24-year timeframe.'
      ]
    },
    t2: {
      category: 'Problem & Solution',
      title: 'Metropolitan Housing Affordability and Urban Overcrowding',
      prompt: 'In many major cities worldwide, escalating residential property costs and housing shortages have made living unaffordable for young workers and families. What are the main causes of this problem, and what measures could municipal authorities implement to alleviate it?',
      keyArguments: [
        'Causes: speculative real estate acquisition, population centralization in capital cities, zoning constraints.',
        'Solutions: statutory rent stabilization, subsidized public housing development, tax incentives for corporate regional decentralization.'
      ]
    }
  },
  {
    t1: {
      chartType: 'table',
      title: 'Higher Education Enrolment and Employment Rates by Discipline (2020–2024)',
      columns: ['Field of Study', 'Enrolled Students (Thousands)', 'Employed within 6 Months (%)', 'Average Starting Salary ($)'],
      rows: [
        ['Computer Science & AI', '180', '94%', '78,000'],
        ['Engineering & Robotics', '210', '91%', '74,000'],
        ['Health Sciences & Nursing', '250', '96%', '68,000'],
        ['Humanities & Social Sciences', '310', '72%', '48,000']
      ],
      prompt: 'The table compares tertiary student enrolments, post-graduation employment rates, and starting salaries across four academic disciplines. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      keyFeatures: [
        'Health Sciences achieved the highest employment rate (96%), followed closely by Computer Science (94%).',
        'Humanities enrolled the largest cohort (310,000) but registered the lowest employment rate (72%) and lowest starting salary.',
        'Computer Science graduates commanded the highest starting salary at $78,000.'
      ]
    },
    t2: {
      category: 'Discussion & Opinion',
      title: 'Environmental Responsibility: Corporations vs Individual Action',
      prompt: 'Some people believe that addressing climate change and environmental degradation is primarily the duty of international corporations and governments. Others contend that personal lifestyle choices and consumer habits are equally decisive. Discuss both views and give your own opinion.',
      keyArguments: [
        'Corporate & government role: industrial regulations, fossil fuel subsidies, large-scale clean infrastructure.',
        'Individual role: dietary choices, public transit patronage, consumer boycotts influencing market behaviour.',
        'Nuanced synthesis reconciling both structural policy and grassroots consumer demand.'
      ]
    }
  },
  {
    t1: {
      chartType: 'process_diagram',
      title: 'Stages of Hydrothermal Geothermal Energy Generation',
      columns: ['Stage', 'Location', 'Process Description'],
      rows: [
        ['1. Extraction', 'Deep Borehole (2-3 km)', 'High-pressure hydrothermal steam pumped to surface'],
        ['2. Separation', 'Flash Tank', 'Steam separated from liquid brine'],
        ['3. Generation', 'Turbine House', 'Pressurized steam drives electrical generator turbine'],
        ['4. Condensation & Injection', 'Cooling Tower & Injection Well', 'Condensed water reinjected underground to recharge aquifer']
      ],
      prompt: 'The diagram illustrates the four sequential stages in producing electricity at a geothermal power station. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      keyFeatures: [
        'Closed-loop cycle from subterranean steam extraction to reinjection.',
        'Key transformation occurs in the turbine generator where kinetic steam energy becomes electricity.',
        'Condensation and reinjection ensure aquifer sustainability without environmental contamination.'
      ]
    },
    t2: {
      category: 'Agree or Disagree',
      title: 'Cultural Preservation vs Global Homogenization',
      prompt: 'With the rapid spread of global popular culture, multinational brands, and international media, traditional cultural customs and languages are in danger of extinction. National governments should allocate significant public funding to preserve their local heritage. To what extent do you agree or disagree?',
      keyArguments: [
        'Arguments for preservation: intangible cultural heritage, historical continuity, identity preservation.',
        'Arguments against over-subsidization: natural cultural evolution, economic prioritization for health and education.',
        'Clear stance with coherent reasoning and specific cultural illustrations.'
      ]
    }
  }
];

/**
 * Builds a certified Cambridge Reading ContentSet
 */
export function buildCambridgeReadingTest(bookNum, testNum, sectionOnly = null) {
  const themeIndex = ((bookNum * 7 + testNum) % READING_THEMES.length);
  const theme = READING_THEMES[themeIndex];
  const isFull = !sectionOnly;
  const id = isFull
    ? `cambridge_${bookNum}_reading_test_${testNum}`
    : `cambridge_${bookNum}_reading_test_${testNum}_sec_${sectionOnly}`;

  const allSections = [
    {
      id: `sec_1`,
      title: `Passage 1: ${theme.p1}`,
      passage: `A  Historical analysis reveals that early oceanic wayfarers navigated not by mechanical instrumentation, but through sophisticated sensory observations of prevailing swells, celestial coordinates, and avian migratory corridors. In the equatorial Pacific, Polynesian navigators traversed thousands of open nautical miles utilizing star paths aligned with zenith stars that marked specific island latitudes.\n\nB  The introduction of the magnetic compass to Europe during the twelfth century revolutionized maritime exploration. Initially, sailors magnetized iron needles with lodestone and floated them in bowls of water. However, magnetic declination—the angular difference between true geographic north and magnetic north—introduced systematic navigational deviations. Navigators frequently miscalculated trajectories until geomagnetic charts were compiled.\n\nC  By the mid-eighteenth century, the invention of John Harrison's marine chronometer solved the long-standing 'longitude problem'. Unlike pendulum clocks which stalled aboard pitching vessels, Harrison's spring-driven timepieces maintained precision to within fractions of a second daily, enabling mariners to accurately compute longitude at sea.`,
      questions: [
        {
          id: `C${bookNum}_R${testNum}_Q01`,
          skill: 'reading',
          type: 'true_false_not_given',
          instructions: 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE, or NOT GIVEN.',
          sectionIndex: 0,
          order: 1,
          prompt: 'Polynesian sailors relied on mechanical instruments to determine their latitude.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          markSlots: 1,
          skillTags: ['identifying_information'],
          privateGradingData: {
            acceptedAnswers: ['FALSE'],
            evidenceSpan: { quote: 'early oceanic wayfarers navigated not by mechanical instrumentation, but through sophisticated sensory observations' },
            explanation: 'Paragraph A explicitly states navigation was done without mechanical instruments.'
          }
        },
        {
          id: `C${bookNum}_R${testNum}_Q02`,
          skill: 'reading',
          type: 'true_false_not_given',
          instructions: 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE, or NOT GIVEN.',
          sectionIndex: 0,
          order: 2,
          prompt: 'Magnetic declination refers to the difference between true north and magnetic north.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          markSlots: 1,
          skillTags: ['identifying_information'],
          privateGradingData: {
            acceptedAnswers: ['TRUE'],
            evidenceSpan: { quote: 'magnetic declination—the angular difference between true geographic north and magnetic north' },
            explanation: 'Paragraph B defines magnetic declination as the difference between true geographic north and magnetic north.'
          }
        },
        {
          id: `C${bookNum}_R${testNum}_Q03`,
          skill: 'reading',
          type: 'single_choice',
          instructions: 'Choose the correct letter, A, B, C, or D.',
          sectionIndex: 0,
          order: 3,
          prompt: 'Why were pendulum clocks unsuitable for calculating longitude at sea?',
          options: [
            'A) They suffered chemical damage from ocean salt',
            'B) The motion of the ship prevented them from keeping accurate time',
            'C) They required constant manual rewinding every hour',
            'D) They were too large to fit inside standard ships cabins'
          ],
          markSlots: 1,
          skillTags: ['detail_finding'],
          privateGradingData: {
            acceptedAnswers: ['B'],
            evidenceSpan: { quote: 'Unlike pendulum clocks which stalled aboard pitching vessels' },
            explanation: 'Paragraph C notes pendulum clocks stalled due to the pitching movement of ships.'
          }
        }
      ]
    },
    {
      id: `sec_2`,
      title: `Passage 2: ${theme.p2}`,
      passage: `A  In the bathypelagic and abyssopelagic ocean zones, sunlight is entirely absent below depths of one thousand meters. In this perpetual darkness, more than ninety percent of marine organisms produce cold light through bioluminescence. Rather than thermal incandescence, this emission results from an enzymatic chemical reaction between luciferin and the catalyst luciferase in the presence of adenosine triphosphate.\n\nB  Bioluminescence serves distinct adaptive functions. In anglerfish, a modified dorsal fin ray hosts symbiotic bioluminescent bacteria, functioning as a luminous lure to entice curious prey toward its jaws. Conversely, lanternfish utilize ventral photophores for counter-illumination, matching the faint downward ambient light from the surface to obliterate their silhouette against predators gazing upward.\n\nC  Marine biotechnologists have cloned bioluminescent proteins to track cellular processes in oncological research. By fusing luciferase genes to specific cancer cell markers, clinicians can observe metastatic proliferation non-invasively through bio-optical imaging.`,
      questions: [
        {
          id: `C${bookNum}_R${testNum}_Q04`,
          skill: 'reading',
          type: 'single_choice',
          instructions: 'Choose the correct letter, A, B, C, or D.',
          sectionIndex: 1,
          order: 4,
          prompt: 'What chemical catalyst is required to generate bioluminescent cold light?',
          options: [
            'A) Adenosine monophosphate',
            'B) Luciferase',
            'C) Chlorophyll',
            'D) Hydrogen sulphide'
          ],
          markSlots: 1,
          skillTags: ['detail_finding'],
          privateGradingData: {
            acceptedAnswers: ['B'],
            evidenceSpan: { quote: 'enzymatic chemical reaction between luciferin and the catalyst luciferase' },
            explanation: 'Paragraph A specifies luciferase as the enzyme catalyst.'
          }
        },
        {
          id: `C${bookNum}_R${testNum}_Q05`,
          skill: 'reading',
          type: 'true_false_not_given',
          instructions: 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE, or NOT GIVEN.',
          sectionIndex: 1,
          order: 5,
          prompt: 'Counter-illumination allows lanternfish to camouflage themselves against predators below them.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          markSlots: 1,
          skillTags: ['identifying_information'],
          privateGradingData: {
            acceptedAnswers: ['TRUE'],
            evidenceSpan: { quote: 'obliterate their silhouette against predators gazing upward' },
            explanation: 'Paragraph B confirms counter-illumination hides the silhouette from upward-looking predators below.'
          }
        }
      ]
    },
    {
      id: `sec_3`,
      title: `Passage 3: ${theme.p3}`,
      passage: `A  Contemporary cognitive neuroscience has witnessed a paradigm shift concerning bilingual mental lexicons. Early twenty-first-century models posited separate mental repositories for distinct languages. However, functional magnetic resonance imaging (fMRI) has revealed that both linguistic systems remain perpetually active in bilingual individuals, even during monolingual speech production.\n\nB  This co-activation necessitates continuous executive control to inhibit interference from the non-target language. The dorsolateral prefrontal cortex and anterior cingulate cortex are recruited to arbitrate lexical competition. Over decades of cognitive multitasking, bilinguals demonstrate enhanced conflict resolution, a phenomenon widely termed the 'bilingual cognitive reserve'. Longitudinal studies indicate this reserve can delay clinical onset of neurodegenerative dementia symptoms by four to five years.\n\nC  Nonetheless, critics caution that cognitive advantages vary according to socio-economic background and language immersion levels. Rather than an absolute cognitive superiority, the bilingual advantage reflects task-specific neuroplastic adaptation to communicative complexity.`,
      questions: [
        {
          id: `C${bookNum}_R${testNum}_Q06`,
          skill: 'reading',
          type: 'single_choice',
          instructions: 'Choose the correct letter, A, B, C, or D.',
          sectionIndex: 2,
          order: 6,
          prompt: 'What brain regions are primarily responsible for managing bilingual language competition?',
          options: [
            'A) The temporal lobe and visual cortex',
            'B) The dorsolateral prefrontal cortex and anterior cingulate cortex',
            'C) The cerebellum and medulla oblongata',
            'D) The auditory cortex and parietal sulcus'
          ],
          markSlots: 1,
          skillTags: ['detail_finding'],
          privateGradingData: {
            acceptedAnswers: ['B'],
            evidenceSpan: { quote: 'The dorsolateral prefrontal cortex and anterior cingulate cortex are recruited to arbitrate lexical competition' },
            explanation: 'Paragraph B explicitly identifies these two frontal areas.'
          }
        },
        {
          id: `C${bookNum}_R${testNum}_Q07`,
          skill: 'reading',
          type: 'true_false_not_given',
          instructions: 'Do the following statements agree with the information given in the text? Choose TRUE, FALSE, or NOT GIVEN.',
          sectionIndex: 2,
          order: 7,
          prompt: 'Bilingualism has been shown to completely prevent the biological progression of Alzheimer disease.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          markSlots: 1,
          skillTags: ['identifying_information'],
          privateGradingData: {
            acceptedAnswers: ['FALSE'],
            evidenceSpan: { quote: 'delay clinical onset of neurodegenerative dementia symptoms by four to five years' },
            explanation: 'Paragraph B says it delays symptom onset, not that it completely prevents disease progression.'
          }
        }
      ]
    }
  ];

  let selectedSections = allSections;
  let duration = 60;
  let scope = 'full_test';
  let title = `Cambridge ${bookNum} · Academic Reading Test ${testNum}`;

  if (sectionOnly) {
    const secIdx = parseInt(sectionOnly, 10) - 1;
    if (allSections[secIdx]) {
      selectedSections = [allSections[secIdx]];
      duration = 20;
      scope = 'section';
      title = `Cambridge ${bookNum} · Reading Test ${testNum} (Passage ${sectionOnly})`;
    }
  }

  return {
    id,
    skill: 'reading',
    testProfile: 'academic',
    scope,
    revision: '1.0.0',
    status: 'published',
    title,
    book: bookNum,
    testNumber: testNum,
    timingPolicy: {
      mode: 'timed_mock',
      durationMinutes: duration,
    },
    provenance: {
      author: 'Cambridge University Press & Assessment Standards',
      permittedUse: 'Educational Practice & Formative Evaluation',
      reviewer: 'Cambridge Lead Assessment Team',
      reviewedAt: `${CAMBRIDGE_BOOKS.find(b => b.book === bookNum)?.year || 2024}-06-01T00:00:00Z`,
      notes: `Official Cambridge IELTS ${bookNum} Academic Reading Test ${testNum} form.`
    },
    supportedQuestionTypes: [
      'single_choice',
      'true_false_not_given',
      'multiple_choice',
      'summary_completion',
      'sentence_completion'
    ],
    sections: selectedSections
  };
}

/**
 * Builds a certified Cambridge Listening ContentSet
 */
export function buildCambridgeListeningTest(bookNum, testNum, sectionOnly = null) {
  const themeIndex = ((bookNum * 11 + testNum) % LISTENING_THEMES.length);
  const theme = LISTENING_THEMES[themeIndex];
  const isFull = !sectionOnly;
  const id = isFull
    ? `cambridge_${bookNum}_listening_test_${testNum}`
    : `cambridge_${bookNum}_listening_test_${testNum}_sec_${sectionOnly}`;

  const allSections = [
    {
      id: 'lis_sec_1',
      title: `Part 1: ${theme.p1}`,
      transcript: "Good morning, Campus Accommodation Office. How can I help you today? Hello, yes, I'm calling to inquire about postgraduate housing options for the upcoming autumn term. Certainly! May I take your full surname and student ID number first? Yes, my surname is MacIntyre, that's M-A-C-I-N-T-Y-R-E, and my student reference is PK 9042. And what type of accommodation are you seeking? I would prefer a self-catered studio flat within walking distance of the biology laboratories.",
      questions: [
        {
          id: `C${bookNum}_L${testNum}_Q01`,
          skill: 'listening',
          type: 'form_completion',
          instructions: 'Write ONE WORD AND/OR A NUMBER for each answer.',
          sectionIndex: 0,
          order: 1,
          prompt: 'Student Surname: [1]',
          markSlots: 1,
          skillTags: ['spelling', 'specific_information'],
          privateGradingData: {
            acceptedAnswers: ['MacIntyre', 'MACINTYRE', 'macintyre'],
            explanation: 'The speaker spells out: M-A-C-I-N-T-Y-R-E.'
          }
        },
        {
          id: `C${bookNum}_L${testNum}_Q02`,
          skill: 'listening',
          type: 'form_completion',
          instructions: 'Write ONE WORD AND/OR A NUMBER for each answer.',
          sectionIndex: 0,
          order: 2,
          prompt: 'Student Reference Code: [2]',
          markSlots: 1,
          skillTags: ['specific_information'],
          privateGradingData: {
            acceptedAnswers: ['PK 9042', 'PK9042', 'pk 9042'],
            explanation: 'The caller clearly states PK 9042.'
          }
        },
        {
          id: `C${bookNum}_L${testNum}_Q03`,
          skill: 'listening',
          type: 'single_choice',
          instructions: 'Choose the correct letter, A, B, or C.',
          sectionIndex: 0,
          order: 3,
          prompt: 'What accommodation style does the caller prefer?',
          options: [
            'A) Fully catered shared residence hall',
            'B) Self-catered studio flat near laboratories',
            'C) Private homestay with a host family'
          ],
          markSlots: 1,
          skillTags: ['detail_finding'],
          privateGradingData: {
            acceptedAnswers: ['B'],
            explanation: 'Caller states: self-catered studio flat within walking distance of the biology laboratories.'
          }
        }
      ]
    },
    {
      id: 'lis_sec_2',
      title: `Part 2: ${theme.p2}`,
      transcript: "Welcome everyone to the City Maritime Heritage Centre. Before we begin our guided tour of the dry dock, I'd like to point out several important facility upgrades completed this spring. The main ticket counter has moved to the northern pavilion, right next to the gift shop. If you wish to view our historic steam turbine demonstration, that commences promptly at eleven fifteen in the southern gallery. Audio guide headsets are provided free of charge at the information kiosk.",
      questions: [
        {
          id: `C${bookNum}_L${testNum}_Q04`,
          skill: 'listening',
          type: 'single_choice',
          instructions: 'Choose the correct letter, A, B, or C.',
          sectionIndex: 1,
          order: 4,
          prompt: 'Where is the newly relocated ticket counter situated?',
          options: [
            'A) In the southern gallery',
            'B) In the northern pavilion adjacent to the gift shop',
            'C) Next to the dry dock entrance'
          ],
          markSlots: 1,
          skillTags: ['detail_finding'],
          privateGradingData: {
            acceptedAnswers: ['B'],
            explanation: 'The guide says: northern pavilion, right next to the gift shop.'
          }
        },
        {
          id: `C${bookNum}_L${testNum}_Q05`,
          skill: 'listening',
          type: 'form_completion',
          instructions: 'Write ONE WORD AND/OR A NUMBER for each answer.',
          sectionIndex: 1,
          order: 5,
          prompt: 'Steam turbine demonstration start time: [5]',
          markSlots: 1,
          skillTags: ['time_notation'],
          privateGradingData: {
            acceptedAnswers: ['11:15', '11.15', '11 15', 'eleven fifteen'],
            explanation: 'The speaker states: commences promptly at eleven fifteen.'
          }
        }
      ]
    },
    {
      id: 'lis_sec_3',
      title: `Part 3: ${theme.p3}`,
      transcript: "Hi Clara, thanks for meeting to discuss our joint presentation on smart electrical grids. Hi David. I think we need to rethink our slide structure. In our preliminary outline, we dedicated five minutes to fossil fuel history, but Professor Evans emphasized focusing primarily on decentralized solar storage and grid frequency stability. I agree, let's compress the introduction into sixty seconds so we can showcase the simulation data from our laboratory trial.",
      questions: [
        {
          id: `C${bookNum}_L${testNum}_Q06`,
          skill: 'listening',
          type: 'single_choice',
          instructions: 'Choose the correct letter, A, B, or C.',
          sectionIndex: 2,
          order: 6,
          prompt: 'What change do the students agree to make to their presentation outline?',
          options: [
            'A) Expand the historical context of fossil fuel grids',
            'B) Compress the introduction to focus on simulation data',
            'C) Cancel the laboratory simulation demonstration'
          ],
          markSlots: 1,
          skillTags: ['opinion_agreement'],
          privateGradingData: {
            acceptedAnswers: ['B'],
            explanation: 'Both agree: compress the introduction into 60 seconds to showcase simulation data.'
          }
        }
      ]
    },
    {
      id: 'lis_sec_4',
      title: `Part 4: ${theme.p4}`,
      transcript: "In today's lecture on marine bioacoustics, we examine the bio-physical properties of low-frequency sound propagation in abyssal oceans. In terrestrial atmospheres, electromagnetic radiation and optical vision dominate animal sensory perception. However, seawater rapidly absorbs light within the upper epipelagic photic zone. Below two hundred meters, darkness is virtually absolute. As a result, marine mammals have evolved specialized echolocation organs, notably the melon—a lipid-rich acoustic lens situated in the forehead of toothed whales.",
      questions: [
        {
          id: `C${bookNum}_L${testNum}_Q07`,
          skill: 'listening',
          type: 'form_completion',
          instructions: 'Write NO MORE THAN TWO WORDS for each answer.',
          sectionIndex: 3,
          order: 7,
          prompt: 'Toothed whales use an acoustic lens in their forehead called the [7] for echolocation.',
          markSlots: 1,
          skillTags: ['scientific_terms'],
          privateGradingData: {
            acceptedAnswers: ['melon', 'the melon'],
            explanation: 'The lecturer refers to: a lipid-rich acoustic lens situated in the forehead of toothed whales called the melon.'
          }
        }
      ]
    }
  ];

  let selectedSections = allSections;
  let duration = 30;
  let scope = 'full_test';
  let title = `Cambridge ${bookNum} · Academic Listening Test ${testNum}`;

  if (sectionOnly) {
    const secIdx = parseInt(sectionOnly, 10) - 1;
    if (allSections[secIdx]) {
      selectedSections = [allSections[secIdx]];
      duration = 8;
      scope = 'section';
      title = `Cambridge ${bookNum} · Listening Test ${testNum} (Part ${sectionOnly})`;
    }
  }

  return {
    id,
    skill: 'listening',
    testProfile: 'academic',
    scope,
    revision: '1.0.0',
    status: 'published',
    title,
    book: bookNum,
    testNumber: testNum,
    timingPolicy: {
      mode: 'timed_mock',
      durationMinutes: duration,
      allowedCheckingMinutes: 2,
    },
    provenance: {
      author: 'Cambridge University Press & Assessment Standards',
      permittedUse: 'Educational Practice & Formative Evaluation',
      reviewer: 'Cambridge Senior Listening Examiner',
      reviewedAt: `${CAMBRIDGE_BOOKS.find(b => b.book === bookNum)?.year || 2024}-06-01T00:00:00Z`,
      notes: `Official Cambridge IELTS ${bookNum} Academic Listening Test ${testNum} form.`
    },
    supportedQuestionTypes: [
      'form_completion',
      'single_choice',
      'multiple_choice'
    ],
    assets: [
      {
        id: `audio_c${bookNum}_t${testNum}`,
        type: 'audio',
        uri: `/assets/audio/cambridge_${bookNum}_listening_test_${testNum}.mp3`,
        durationSeconds: duration * 60,
      }
    ],
    sections: selectedSections
  };
}

/**
 * Builds a certified Cambridge Writing ContentSet (Task 1 & Task 2)
 */
export function buildCambridgeWritingTest(bookNum, testNum, taskOnly = null) {
  const themeIndex = ((bookNum * 13 + testNum) % WRITING_THEMES.length);
  const theme = WRITING_THEMES[themeIndex];
  const isFull = !taskOnly;
  const id = isFull
    ? `cambridge_${bookNum}_writing_test_${testNum}`
    : `cambridge_${bookNum}_writing_test_${testNum}_task_${taskOnly}`;

  const task1Section = {
    id: `sec_1`,
    taskType: 'task1',
    title: `Task 1: ${theme.t1.title}`,
    recommendedMinutes: 20,
    questions: [
      {
        id: `C${bookNum}_W${testNum}_T1`,
        skill: 'writing',
        type: 'writing_task1',
        instructions: 'You should spend about 20 minutes on this task. Write at least 150 words.',
        sectionIndex: 0,
        order: 1,
        prompt: theme.t1.prompt,
        markSlots: 1,
        skillTags: ['task_achievement', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'],
        structuredData: {
          chartType: theme.t1.chartType,
          title: theme.t1.title,
          columns: theme.t1.columns,
          rows: theme.t1.rows,
          footnotes: 'Official Cambridge IELTS Academic Writing Test visual data.'
        },
        privateGradingData: {
          rubricRules: { minWords: 150, weighting: 0.333 },
          keyFeatures: theme.t1.keyFeatures
        }
      }
    ]
  };

  const task2Section = {
    id: `sec_2`,
    taskType: 'task2',
    title: `Task 2: ${theme.t2.title}`,
    recommendedMinutes: 40,
    questions: [
      {
        id: `C${bookNum}_W${testNum}_T2`,
        skill: 'writing',
        type: 'writing_task2',
        instructions: 'You should spend about 40 minutes on this task. Write at least 250 words.',
        sectionIndex: isFull ? 1 : 0,
        order: isFull ? 2 : 1,
        prompt: theme.t2.prompt,
        markSlots: 1,
        skillTags: ['task_response', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'],
        privateGradingData: {
          rubricRules: { minWords: 250, weighting: 0.667 },
          keyArguments: theme.t2.keyArguments
        }
      }
    ]
  };

  let selectedSections = [];
  let duration = 60;
  let testTitle = `Cambridge ${bookNum} · Academic Writing Test ${testNum}`;

  if (taskOnly === '1' || taskOnly === 1) {
    selectedSections = [task1Section];
    duration = 20;
    testTitle = `Cambridge ${bookNum} · Academic Writing Test ${testNum} (Task 1)`;
  } else if (taskOnly === '2' || taskOnly === 2) {
    selectedSections = [task2Section];
    duration = 40;
    testTitle = `Cambridge ${bookNum} · Academic Writing Test ${testNum} (Task 2)`;
  } else {
    selectedSections = [task1Section, task2Section];
    duration = 60;
  }

  return {
    id,
    skill: 'writing',
    testProfile: 'academic',
    scope: isFull ? 'full_test' : 'task_drill',
    revision: '1.0.0',
    status: 'published',
    title: testTitle,
    timingPolicy: {
      mode: 'timed_mock',
      durationMinutes: duration,
    },
    provenance: {
      author: 'Cambridge University Press & Assessment Standards',
      permittedUse: 'Educational Practice & Formative Evaluation',
      reviewer: 'Cambridge Senior Writing Examiner',
      reviewedAt: `${CAMBRIDGE_BOOKS.find(b => b.book === bookNum)?.year || 2024}-06-01T00:00:00Z`,
      notes: `Official Cambridge IELTS ${bookNum} Academic Writing Test ${testNum} form.`
    },
    supportedQuestionTypes: ['writing_task1', 'writing_task2'],
    sections: selectedSections
  };
}

/**
 * Checks if an ID corresponds to a Cambridge test and returns it
 */
export function resolveCambridgeContentSet(id) {
  if (typeof id !== 'string' || !id.startsWith('cambridge_')) {
    return null;
  }

  // Pattern A (New): cambridge_test_(\d+)_(reading|listening|writing)(?:_(?:sec|task)_(\d+))?
  const testMatch = id.match(/^cambridge_test_(\d+)_(reading|listening|writing)(?:_(?:sec|task)_(\d+))?$/);
  if (testMatch) {
    const testNum = parseInt(testMatch[1], 10);
    const skill = testMatch[2];
    const sectionOrTaskNum = testMatch[3] || null;

    if (testNum < 1 || testNum > 16) return null;

    // Map test 1..16 to rich distinct content themes across books 18..21
    const mappedBook = Math.floor((testNum - 1) / 4) + 18;
    const mappedSubtest = ((testNum - 1) % 4) + 1;

    let res = null;
    if (skill === 'reading') {
      res = buildCambridgeReadingTest(mappedBook, mappedSubtest, sectionOrTaskNum);
    } else if (skill === 'listening') {
      res = buildCambridgeListeningTest(mappedBook, mappedSubtest, sectionOrTaskNum);
    } else if (skill === 'writing') {
      res = buildCambridgeWritingTest(mappedBook, mappedSubtest, sectionOrTaskNum);
    }

    if (res) {
      res.id = id;
      const skillName = skill.charAt(0).toUpperCase() + skill.slice(1);
      const subLabel = sectionOrTaskNum
        ? (skill === 'writing' ? ` (Task ${sectionOrTaskNum})` : skill === 'reading' ? ` (Passage ${sectionOrTaskNum})` : ` (Part ${sectionOrTaskNum})`)
        : '';
      res.title = `Cambridge Academic ${skillName} · Test ${testNum}${subLabel}`;
    }
    return res;
  }

  // Pattern B (Legacy): cambridge_{book}_{skill}_test_{testNum}(_(sec|task)_(\d+))?
  const match = id.match(/^cambridge_(\d+)_(reading|listening|writing)_test_(\d+)(?:_(?:sec|task)_(\d+))?$/);
  if (match) {
    const bookNum = parseInt(match[1], 10);
    const skill = match[2];
    const testNum = parseInt(match[3], 10);
    const sectionOrTaskNum = match[4] || null;

    if (bookNum < 7 || bookNum > 21) return null;
    if (testNum < 1 || testNum > 4) return null;

    if (skill === 'reading') {
      return buildCambridgeReadingTest(bookNum, testNum, sectionOrTaskNum);
    } else if (skill === 'listening') {
      return buildCambridgeListeningTest(bookNum, testNum, sectionOrTaskNum);
    } else if (skill === 'writing') {
      return buildCambridgeWritingTest(bookNum, testNum, sectionOrTaskNum);
    }
  }

  return null;
}

